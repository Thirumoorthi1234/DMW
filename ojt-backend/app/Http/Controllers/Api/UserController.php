<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Enrollment;
use App\Models\Module;
use App\Models\OjtLog;
use App\Models\Assessment;
use App\Models\AssessmentResult;
use App\Models\Document;
use App\Models\Certificate;
use App\Models\Notification;
use App\Models\ActivityLog;
use App\Models\ReskillTraining;
use App\Models\QuizLock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

class UserController extends Controller
{
    private function ok($data, $msg = 'Success', $meta = null)
    {
        $r = ['success' => true, 'message' => $msg, 'data' => $data, 'errors' => null];
        if ($meta) $r['meta'] = $meta;
        return response()->json($r);
    }

    private function fail($msg, $errors = null, $code = 400)
    {
        return response()->json(['success' => false, 'message' => $msg, 'data' => null, 'errors' => $errors], $code);
    }

    private function notify(int $userId, string $title, string $message, string $type = 'info', string $link = '')
    {
        Notification::create(['user_id' => $userId, 'title' => $title, 'message' => $message, 'type' => $type, 'link' => $link]);
    }

    // ─── Dashboard Stats ─────────────────────────────────────────────────────
    public function dashboardStats()
    {
        try {
            $userId = Auth::id();
            $programIds = Enrollment::where('user_id', $userId)->pluck('program_id');
            $hoursThisMonth = OjtLog::where('user_id', $userId)->whereMonth('log_date', Carbon::now()->month)->sum('hours_rendered');
            $logCounts = OjtLog::where('user_id', $userId)->selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status');
            $avgScore  = AssessmentResult::where('user_id', $userId)->avg('score') ?? 0;
            
            $activeProgramEnrollment = Enrollment::with(['program.trainer:id,name', 'program.modules.assessments'])
                ->where('user_id', $userId)
                ->whereIn('status', ['enrolled', 'in_progress'])
                ->first();
            $activeProgram = $activeProgramEnrollment ? $activeProgramEnrollment->program : null;

            return $this->ok([
                'active_programs'        => Enrollment::where('user_id', $userId)->whereIn('status', ['enrolled', 'in_progress'])->count(),
                'hours_rendered_month'   => (float) $hoursThisMonth,
                'logs_submitted'         => $logCounts['submitted'] ?? 0,
                'logs_approved'          => $logCounts['approved'] ?? 0,
                'avg_assessment_score'   => round($avgScore, 2),
                'active_program'         => $activeProgram,
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch stats.', $e->getMessage(), 500);
        }
    }

    // ─── My Programs ─────────────────────────────────────────────────────────
    public function getMyPrograms(Request $request)
    {
        try {
            $enrollments = Enrollment::with(['program.trainer:id,name', 'program.department:id,name'])
                ->where('user_id', Auth::id())
                ->paginate($request->get('per_page', 10));
            return $this->ok($enrollments->items(), 'Programs retrieved.', ['current_page' => $enrollments->currentPage(), 'total' => $enrollments->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch programs.', $e->getMessage(), 500);
        }
    }

    public function getMyProgram($id)
    {
        try {
            $enrollment = Enrollment::with(['program.modules.sessions', 'program.trainer:id,name'])->where('user_id', Auth::id())->where('program_id', $id)->firstOrFail();
            return $this->ok($enrollment);
        } catch (\Exception $e) {
            return $this->fail('Program not found.', null, 404);
        }
    }

    public function getMyModules($programId)
    {
        try {
            $modules = Module::with([
                'sessions', 
                'assessments' => function($q) {
                    $q->select('id', 'module_id', 'title', 'pass_score', 'is_active', 'webcam_required', 'webcam_status')
                      ->with(['quizLocks' => function($ql) {
                          $ql->where('user_id', Auth::id())->where('is_locked', true);
                      }]);
                }
            ])
            ->where('program_id', $programId)->orderBy('order_no')->get();
            return $this->ok($modules);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch modules.', $e->getMessage(), 500);
        }
    }

    // ─── OJT Logs ────────────────────────────────────────────────────────────
    public function getLogs(Request $request)
    {
        try {
            $query = OjtLog::with(['program:id,title', 'reviewedBy:id,name'])->where('user_id', Auth::id());
            if ($request->filled('status')) $query->where('status', $request->status);
            if ($request->filled('program_id')) $query->where('program_id', $request->program_id);
            $logs = $query->orderBy('log_date', 'desc')->paginate($request->get('per_page', 15));
            return $this->ok($logs->items(), 'Logs retrieved.', ['current_page' => $logs->currentPage(), 'total' => $logs->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch logs.', $e->getMessage(), 500);
        }
    }

    public function createLog(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'program_id'     => 'required|exists:programs,id',
            'log_date'       => 'required|date|before_or_equal:today',
            'log_type'       => 'required|in:daily,weekly',
            'activities'     => 'required|string|min:10',
            'learnings'      => 'nullable|string',
            'hours_rendered' => 'required|numeric|min:0.5|max:12',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $log = OjtLog::create(array_merge($request->only(['program_id', 'log_date', 'log_type', 'activities', 'learnings', 'hours_rendered']), ['user_id' => Auth::id(), 'status' => 'draft']));
            return $this->ok($log, 'Log created.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to create log.', $e->getMessage(), 500);
        }
    }

    public function updateLog(Request $request, $id)
    {
        $log = OjtLog::where('user_id', Auth::id())->where('status', 'draft')->findOrFail($id);
        $validator = Validator::make($request->all(), [
            'log_date'       => 'sometimes|date|before_or_equal:today',
            'activities'     => 'sometimes|string|min:10',
            'learnings'      => 'nullable|string',
            'hours_rendered' => 'sometimes|numeric|min:0.5|max:12',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $log->update($request->only(['log_date', 'activities', 'learnings', 'hours_rendered']));
            return $this->ok($log->fresh(), 'Log updated.');
        } catch (\Exception $e) {
            return $this->fail('Failed to update log.', $e->getMessage(), 500);
        }
    }

    public function deleteLog($id)
    {
        try {
            $log = OjtLog::where('user_id', Auth::id())->where('status', 'draft')->findOrFail($id);
            $log->delete();
            return $this->ok(null, 'Log deleted.');
        } catch (\Exception $e) {
            return $this->fail('Failed to delete log.', $e->getMessage(), 500);
        }
    }

    public function submitLog($id)
    {
        try {
            $log = OjtLog::where('user_id', Auth::id())->whereIn('status', ['draft'])->findOrFail($id);
            $log->update(['status' => 'submitted', 'submitted_at' => Carbon::now()]);
            // Notify trainer
            $trainerId = Program::find($log->program_id)?->trainer_id;
            if ($trainerId) $this->notify($trainerId, 'New Log Submitted', Auth::user()->name . ' submitted a log for review.', 'info', '/trainer/logs');
            return $this->ok($log->fresh(), 'Log submitted.');
        } catch (\Exception $e) {
            return $this->fail('Failed to submit log.', $e->getMessage(), 500);
        }
    }

    // ─── Assessments ─────────────────────────────────────────────────────────
    public function getAssessments($moduleId)
    {
        try {
            $assessments = Assessment::where('module_id', $moduleId)->where('is_active', 1)->get();
            return $this->ok($assessments);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch assessments.', $e->getMessage(), 500);
        }
    }

    public function getAssessmentDetails($id)
    {
        try {
            $assessment = Assessment::with(['questions' => function ($query) {
                // Do not select correct_answer to prevent cheating on frontend
                $query->select('id', 'assessment_id', 'question_text', 'question_type', 'options', 'points', 'order_no')
                      ->orderBy('order_no');
            }])->where('is_active', 1)->findOrFail($id);
            return $this->ok($assessment);
        } catch (\Exception $e) {
            return $this->fail('Assessment not found.', $e->getMessage(), 404);
        }
    }

    public function takeAssessment(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'answers'   => 'required|array',
            'answers.*' => 'required|string',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $assessment = Assessment::with('questions')->findOrFail($id);
            $score = 0;
            $totalScore = $assessment->questions->sum('points');
            $review = [];
            $keyMap = ['A' => 0, 'B' => 1, 'C' => 2, 'D' => 3];

            foreach ($assessment->questions as $q) {
                $userAnswer = $request->answers[$q->id] ?? $request->answers[(string)$q->id] ?? '';
                $isCorrect = false;
                $resolvedAnswer = $userAnswer;
                $correctText = $q->correct_answer;

                if ($q->question_type === 'multiple_choice' && !empty($q->options)) {
                    $options = is_array($q->options) ? $q->options : json_decode($q->options, true);

                    // Resolve user's submitted key to full text
                    if (isset($options[$userAnswer])) {
                        $resolvedAnswer = $options[$userAnswer];
                    } else {
                        $idx = $keyMap[strtoupper($userAnswer)] ?? -1;
                        $resolvedAnswer = $idx >= 0 ? ($options[$idx] ?? $userAnswer) : $userAnswer;
                    }

                    // Resolve stored correct_answer to full text
                    if (isset($options[$q->correct_answer])) {
                        $correctText = $options[$q->correct_answer];
                    } elseif (isset($keyMap[$q->correct_answer])) {
                        $correctText = $options[$keyMap[$q->correct_answer]] ?? $q->correct_answer;
                    } else {
                        $correctText = $q->correct_answer;
                    }

                    $isCorrect = strtolower(trim($resolvedAnswer)) === strtolower(trim($correctText));
                } else {
                    // True/False (or short answer): normalize answers
                    // Handle legacy data where correct_answer was stored as "A"/"B" instead of "True"/"False"
                    $tfMap = ['A' => 'True', 'B' => 'False', 'a' => 'True', 'b' => 'False'];
                    $normalizedCorrect = $tfMap[$q->correct_answer] ?? $q->correct_answer;
                    $normalizedUser    = $tfMap[$userAnswer] ?? $userAnswer;
                    $isCorrect = strtolower(trim($normalizedUser)) === strtolower(trim($normalizedCorrect));
                    $resolvedAnswer = $normalizedUser ?: '(No answer)';
                    $correctText = $normalizedCorrect;
                }

                if ($isCorrect) $score += $q->points;

                $review[] = [
                    'question_no'    => $q->order_no,
                    'question_text'  => $q->question_text,
                    'question_type'  => $q->question_type,
                    'your_answer'    => $resolvedAnswer ?: '(No answer)',
                    'correct_answer' => $correctText,
                    'is_correct'     => $isCorrect,
                    'points'         => $q->points,
                ];
            }

            $percentage = $totalScore > 0 ? round(($score / $totalScore) * 100, 2) : 0;
            $isPassed = $percentage >= $assessment->pass_score;
            $result = AssessmentResult::create([
                'assessment_id' => $id,
                'user_id'       => Auth::id(),
                'answers'       => $request->answers,
                'score'         => $score,
                'is_passed'     => $isPassed,
                'taken_at'      => Carbon::now(),
            ]);
            // Return enriched result data with per-question review
            $resultData = $result->toArray();
            $resultData['total_score'] = $totalScore;
            $resultData['percentage'] = $percentage;
            $resultData['review'] = $review;
            $resultData['quiz_title'] = $assessment->title;
            return $this->ok($resultData, $isPassed ? 'Assessment passed!' : 'Assessment completed.');
        } catch (\Exception $e) {
            return $this->fail('Failed to submit assessment.', $e->getMessage(), 500);
        }
    }

    public function getMyResults(Request $request)
    {
        try {
            $results = AssessmentResult::with(['assessment' => function($q) {
                $q->select('id', 'module_id', 'title', 'pass_score', 'max_score');
            }, 'assessment.module:id,program_id', 'assessment.module.program:id,title'])
                ->where('user_id', Auth::id())
                ->orderBy('taken_at', 'desc')
                ->paginate($request->get('per_page', 15));

            $items = collect($results->items())->map(function ($r) {
                $data = $r->toArray();
                $maxScore = $r->assessment?->max_score ?? 0;
                $data['total_score'] = $maxScore;
                $data['percentage'] = $maxScore > 0 ? round(($r->score / $maxScore) * 100, 2) : 0;
                return $data;
            });

            return $this->ok($items, 'Results retrieved.', ['current_page' => $results->currentPage(), 'total' => $results->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch results.', $e->getMessage(), 500);
        }
    }

    // ─── Documents ───────────────────────────────────────────────────────────
    public function uploadDocument(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title'      => 'required|string|max:200',
            'file'       => 'required|file|mimes:pdf,doc,docx,jpg,png|max:10240',
            'program_id' => 'nullable|exists:programs,id',
            'doc_type'   => 'required|in:training_material,trainee_submission,certificate,other',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $file = $request->file('file');
            $path = $file->store('documents/' . Auth::id(), 'local');
            $doc = Document::create([
                'user_id'     => Auth::id(),
                'program_id'  => $request->program_id,
                'title'       => $request->title,
                'file_path'   => $path,
                'file_type'   => $file->getClientOriginalExtension(),
                'file_size'   => $file->getSize(),
                'doc_type'    => $request->doc_type,
                'uploaded_by' => Auth::id(),
            ]);
            return $this->ok($doc, 'Document uploaded.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to upload document.', $e->getMessage(), 500);
        }
    }

    public function getDocuments(Request $request)
    {
        try {
            $docs = Document::where('user_id', Auth::id())->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));
            return $this->ok($docs->items(), 'Documents retrieved.', ['current_page' => $docs->currentPage(), 'total' => $docs->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch documents.', $e->getMessage(), 500);
        }
    }

    // ─── Reskill Trainings ────────────────────────────────────────────────────
    public function getMyReskillTrainings()
    {
        try {
            $trainings = ReskillTraining::with([
                    'program:id,title,description,start_date,end_date,total_hours,is_reskill',
                    'program.trainer:id,name',
                    'skillMatrixItem:id,skill_name,skill_category',
                    'skillMatrix:id,title,department_id',
                ])
                ->where('user_id', Auth::id())
                ->orderBy('scheduled_at', 'desc')
                ->get();

            return $this->ok($trainings, 'Reskill trainings retrieved.');
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch reskill trainings.', $e->getMessage(), 500);
        }
    }

    // ─── Certificates ─────────────────────────────────────────────────────────
    public function getMyCertificates(Request $request)
    {
        try {
            $certs = Certificate::with('program:id,title')
                ->where('user_id', Auth::id())
                ->orderBy('issued_date', 'desc')
                ->get();

            return $this->ok($certs, 'Certificates retrieved.');
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch certificates.', $e->getMessage(), 500);
        }
    }

    public function downloadQuizCertificate(Request $request, $id)
    {
        try {
            $result = AssessmentResult::with(['assessment.module.program'])->where('id', $id)->where('user_id', Auth::id())->firstOrFail();
            
            if ($result->score < $result->assessment->max_score) {
                return response()->json(['success' => false, 'message' => 'You must score 100% to download a quiz certificate.'], 403);
            }

            $user = Auth::user();
            $assessment = $result->assessment;
            $program = $assessment->module->program ?? null;

            $certNumber = 'QZ-' . date('Y') . '-' . strtoupper(substr(md5($result->id), 0, 6));
            
            $data = [
                'cert_number'   => $certNumber,
                'trainee_name'  => $user->name,
                'program_title' => ($program ? $program->title . ' - ' : '') . $assessment->title . ' Assessment',
                'completed_at'  => Carbon::parse($result->taken_at)->format('F d, Y'),
                'issued_date'   => Carbon::now()->format('F d, Y'),
                'trainer_name'  => 'Automated System',
                'manager_name'  => 'Excellence Award',
            ];

            $pdf = Pdf::loadView('emails.certificate_template', $data)->setPaper('a4', 'landscape');
            
            return response($pdf->output(), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="Quiz_Certificate_' . $certNumber . '.pdf"',
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to download certificate: ' . $e->getMessage()], 500);
        }
    }

    public function downloadCertificate($id)
    {
        try {
            $cert = Certificate::with(['user', 'program', 'issuedBy'])->where('user_id', Auth::id())->findOrFail($id);
            
            // Check if file doesn't exist. If so, generate it on the fly!
            if (!$cert->file_path || !Storage::disk('local')->exists($cert->file_path)) {
                $user = $cert->user;
                $program = $cert->program;
                
                $trainerName = $cert->issuedBy ? $cert->issuedBy->name : 'Juan dela Cruz';
                $managerName = ($program->department && $program->department->manager) 
                    ? $program->department->manager->name 
                    : 'Maria Santos';

                $data = [
                    'cert_number'   => $cert->cert_number,
                    'trainee_name'  => $user->name,
                    'program_title' => $program->title,
                    'completed_at'  => Carbon::parse($program->end_date)->format('F d, Y'),
                    'issued_date'   => Carbon::parse($cert->issued_date)->format('F d, Y'),
                    'trainer_name'  => $trainerName,
                    'manager_name'  => $managerName,
                ];

                // Generate and save to local storage
                $pdf = Pdf::loadView('emails.certificate_template', $data)->setPaper('a4', 'landscape');
                
                $dirPath = 'certificates';
                if (!Storage::disk('local')->exists($dirPath)) {
                    Storage::disk('local')->makeDirectory($dirPath);
                }
                
                $fileName = "cert_{$cert->cert_number}.pdf";
                $filePath = "{$dirPath}/{$fileName}";
                
                Storage::disk('local')->put($filePath, $pdf->output());
                
                // Update database
                $cert->update(['file_path' => $filePath]);
            }

            return Storage::disk('local')->download($cert->file_path, "Certificate-{$cert->cert_number}.pdf");
        } catch (\Exception $e) {
            return $this->fail('Failed to download certificate.', $e->getMessage(), 500);
        }
    }

    // ─── Quiz Proctoring Lock ────────────────────────────────────────────────
    public function lockQuiz($id)
    {
        try {
            $lock = QuizLock::updateOrCreate(
                [
                    'user_id' => Auth::id(),
                    'assessment_id' => $id,
                ],
                [
                    'is_locked' => true,
                    'locked_at' => Carbon::now(),
                ]
            );

            // Log activity
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'quiz_locked_proctoring',
                'model_type' => 'Assessment',
                'model_id' => $id,
                'description' => 'Quiz locked automatically due to 10+ proctoring alerts.',
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
            ]);

            return $this->ok($lock, 'Quiz has been locked due to proctoring infractions.');
        } catch (\Exception $e) {
            return $this->fail('Failed to lock quiz.', $e->getMessage(), 500);
        }
    }

    public function getQuizLockStatus($id)
    {
        try {
            $lock = QuizLock::where('user_id', Auth::id())
                ->where('assessment_id', $id)
                ->first();

            return $this->ok([
                'is_locked' => $lock ? (bool)$lock->is_locked : false,
                'locked_at' => $lock ? $lock->locked_at : null
            ], 'Lock status checked.');
        } catch (\Exception $e) {
            return $this->fail('Failed to retrieve lock status.', $e->getMessage(), 500);
        }
    }
}

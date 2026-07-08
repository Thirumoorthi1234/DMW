<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Module;
use App\Models\TrainingSession;
use App\Models\Enrollment;
use App\Models\Attendance;
use App\Models\OjtLog;
use App\Models\Assessment;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentResult;
use App\Models\Certificate;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class TrainerController extends Controller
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
            $trainerId = Auth::id();
            $programIds = Program::where('trainer_id', $trainerId)->pluck('id');
            return $this->ok([
                'active_programs'   => Program::where('trainer_id', $trainerId)->where('status', 'active')->count(),
                'total_trainees'    => Enrollment::whereIn('program_id', $programIds)->where('status', '!=', 'dropped')->distinct('user_id')->count('user_id'),
                'pending_log_reviews' => OjtLog::whereIn('program_id', $programIds)->where('status', 'submitted')->count(),
                'avg_assessment_score' => AssessmentResult::whereHas('assessment.module.program', fn($q) => $q->where('trainer_id', $trainerId))->avg('score') ?? 0,
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch stats.', $e->getMessage(), 500);
        }
    }

    // ─── Programs ─────────────────────────────────────────────────────────────
    public function getPrograms(Request $request)
    {
        try {
            $programs = Program::with(['department:id,name'])->withCount('enrollments')
                ->where('trainer_id', Auth::id())->orderBy('created_at', 'desc')
                ->paginate($request->get('per_page', 15));
            return $this->ok($programs->items(), 'Programs retrieved.', ['current_page' => $programs->currentPage(), 'total' => $programs->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch programs.', $e->getMessage(), 500);
        }
    }

    public function createProgram(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title'         => 'required|string|max:200',
            'description'   => 'nullable|string',
            'department_id' => 'required|exists:departments,id',
            'start_date'    => 'required|date|after_or_equal:today',
            'end_date'      => 'required|date|after:start_date',
            'total_hours'   => 'required|numeric|min:1',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $program = Program::create(array_merge($request->only(['title', 'description', 'department_id', 'start_date', 'end_date', 'total_hours']), ['trainer_id' => Auth::id(), 'created_by' => Auth::id(), 'status' => 'draft']));
            ActivityLog::log('created', Auth::id(), "Created program: {$program->title}", 'Program', $program->id);
            return $this->ok($program->load('department:id,name'), 'Program created.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to create program.', $e->getMessage(), 500);
        }
    }

    public function updateProgram(Request $request, $id)
    {
        $program = Program::where('trainer_id', Auth::id())->findOrFail($id);
        $validator = Validator::make($request->all(), [
            'title'       => 'sometimes|string|max:200',
            'description' => 'nullable|string',
            'start_date'  => 'sometimes|date',
            'end_date'    => 'sometimes|date|after:start_date',
            'total_hours' => 'sometimes|numeric|min:1',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $program->update($request->only(['title', 'description', 'start_date', 'end_date', 'total_hours']));
            ActivityLog::log('updated', Auth::id(), "Updated program: {$program->title}", 'Program', $program->id);
            return $this->ok($program->fresh(), 'Program updated.');
        } catch (\Exception $e) {
            return $this->fail('Failed to update program.', $e->getMessage(), 500);
        }
    }

    public function submitForApproval($id)
    {
        try {
            $program = Program::where('trainer_id', Auth::id())->findOrFail($id);
            if (!in_array($program->status, ['draft'])) return $this->fail('Only draft programs can be submitted.', null, 422);
            $program->update(['status' => 'pending_approval']);
            // Notify manager
            $managerIds = \App\Models\Department::where('id', $program->department_id)->whereNotNull('manager_id')->pluck('manager_id');
            foreach ($managerIds as $mgr) {
                $this->notify($mgr, 'Program Pending Approval', "Program '{$program->title}' has been submitted for your approval.", 'info', '/manager/approvals');
            }
            ActivityLog::log('submitted', Auth::id(), "Submitted program for approval: {$program->title}", 'Program', $program->id);
            return $this->ok(null, 'Program submitted for approval.');
        } catch (\Exception $e) {
            return $this->fail('Failed to submit program.', $e->getMessage(), 500);
        }
    }

    public function getProgramTrainees($id)
    {
        try {
            $enrollments = Enrollment::with('user:id,name,email,phone')->where('program_id', $id)->get();
            return $this->ok($enrollments);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch trainees.', $e->getMessage(), 500);
        }
    }

    // ─── Modules ─────────────────────────────────────────────────────────────
    public function getModules(Request $request)
    {
        try {
            $query = Module::with('program:id,title')->whereHas('program', fn($q) => $q->where('trainer_id', Auth::id()));
            if ($request->filled('program_id')) $query->where('program_id', $request->program_id);
            return $this->ok($query->orderBy('order_no')->get());
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch modules.', $e->getMessage(), 500);
        }
    }

    public function createModule(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'program_id'   => 'required|exists:programs,id',
            'title'        => 'required|string|max:200',
            'description'  => 'nullable|string',
            'objectives'   => 'nullable|string',
            'duration_hrs' => 'required|numeric|min:0',
            'order_no'     => 'required|integer|min:1',
            'material_url' => 'nullable|url',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $module = Module::create($request->only(['program_id', 'title', 'description', 'objectives', 'duration_hrs', 'order_no', 'material_url']));
            ActivityLog::log('created', Auth::id(), "Created module: {$module->title}", 'Module', $module->id);
            return $this->ok($module, 'Module created.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to create module.', $e->getMessage(), 500);
        }
    }

    public function updateModule(Request $request, $id)
    {
        $module = Module::findOrFail($id);
        $validator = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:200',
            'description'  => 'nullable|string',
            'objectives'   => 'nullable|string',
            'duration_hrs' => 'sometimes|numeric|min:0',
            'order_no'     => 'sometimes|integer|min:1',
            'material_url' => 'nullable|url',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $module->update($request->only(['title', 'description', 'objectives', 'duration_hrs', 'order_no', 'material_url']));
            return $this->ok($module->fresh(), 'Module updated.');
        } catch (\Exception $e) {
            return $this->fail('Failed to update module.', $e->getMessage(), 500);
        }
    }

    public function deleteModule($id)
    {
        try {
            $module = Module::findOrFail($id);
            $module->delete();
            ActivityLog::log('deleted', Auth::id(), "Deleted module: {$module->title}", 'Module', $id);
            return $this->ok(null, 'Module deleted.');
        } catch (\Exception $e) {
            return $this->fail('Failed to delete module.', $e->getMessage(), 500);
        }
    }

    // ─── Sessions ────────────────────────────────────────────────────────────
    public function createSession(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'module_id'    => 'required|exists:modules,id',
            'title'        => 'required|string|max:200',
            'session_date' => 'required|date',
            'start_time'   => 'required|date_format:H:i',
            'end_time'     => 'required|date_format:H:i|after:start_time',
            'venue'        => 'nullable|string|max:200',
            'meeting_url'  => 'nullable|url',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $session = TrainingSession::create($request->only(['module_id', 'title', 'session_date', 'start_time', 'end_time', 'venue', 'meeting_url']));
            return $this->ok($session, 'Session created.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to create session.', $e->getMessage(), 500);
        }
    }

    public function updateSession(Request $request, $id)
    {
        $session = TrainingSession::findOrFail($id);
        $validator = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:200',
            'session_date' => 'sometimes|date',
            'start_time'   => 'sometimes|date_format:H:i',
            'end_time'     => 'sometimes|date_format:H:i',
            'venue'        => 'nullable|string|max:200',
            'meeting_url'  => 'nullable|url',
            'status'       => 'sometimes|in:scheduled,ongoing,completed,cancelled',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $session->update($request->only(['title', 'session_date', 'start_time', 'end_time', 'venue', 'meeting_url', 'status']));
            return $this->ok($session->fresh(), 'Session updated.');
        } catch (\Exception $e) {
            return $this->fail('Failed to update session.', $e->getMessage(), 500);
        }
    }

    public function markAttendance(Request $request, $sessionId)
    {
        $validator = Validator::make($request->all(), [
            'attendance'                => 'required|array',
            'attendance.*.user_id'      => 'required|exists:users,id',
            'attendance.*.status'       => 'required|in:present,absent,late,excused',
            'attendance.*.remarks'      => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            foreach ($request->attendance as $record) {
                Attendance::updateOrCreate(
                    ['session_id' => $sessionId, 'user_id' => $record['user_id']],
                    ['status' => $record['status'], 'marked_by' => Auth::id(), 'remarks' => $record['remarks'] ?? null]
                );
            }
            return $this->ok(null, 'Attendance marked.');
        } catch (\Exception $e) {
            return $this->fail('Failed to mark attendance.', $e->getMessage(), 500);
        }
    }

    // ─── Log Review ───────────────────────────────────────────────────────────
    public function getLogs(Request $request)
    {
        try {
            $programIds = Program::where('trainer_id', Auth::id())->pluck('id');
            $query = OjtLog::with(['user:id,name,email', 'program:id,title'])->whereIn('program_id', $programIds);
            if ($request->filled('status'))  $query->where('status', $request->status);
            if ($request->filled('user_id')) $query->where('user_id', $request->user_id);
            if ($request->filled('from_date')) $query->where('log_date', '>=', $request->from_date);
            if ($request->filled('to_date'))   $query->where('log_date', '<=', $request->to_date);
            $logs = $query->orderBy('log_date', 'desc')->paginate($request->get('per_page', 20));
            return $this->ok($logs->items(), 'Logs retrieved.', ['current_page' => $logs->currentPage(), 'total' => $logs->total()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch logs.', $e->getMessage(), 500);
        }
    }

    public function approveLog(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['remarks' => 'nullable|string|max:500']);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $log = OjtLog::findOrFail($id);
            $log->update(['status' => 'approved', 'reviewed_by' => Auth::id(), 'reviewed_at' => Carbon::now(), 'review_remarks' => $request->remarks]);
            $this->notify($log->user_id, 'Log Approved', "Your {$log->log_type} log for {$log->log_date->format('M d, Y')} has been approved.", 'success', '/user/logs');
            ActivityLog::log('approved', Auth::id(), "Approved log #{$log->id}", 'OjtLog', $log->id);
            return $this->ok($log->fresh(), 'Log approved.');
        } catch (\Exception $e) {
            return $this->fail('Failed to approve log.', $e->getMessage(), 500);
        }
    }

    public function rejectLog(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['remarks' => 'required|string|max:500']);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $log = OjtLog::findOrFail($id);
            $log->update(['status' => 'rejected', 'reviewed_by' => Auth::id(), 'reviewed_at' => Carbon::now(), 'review_remarks' => $request->remarks]);
            $this->notify($log->user_id, 'Log Rejected', "Your {$log->log_type} log for {$log->log_date->format('M d, Y')} was rejected. Reason: {$request->remarks}", 'error', '/user/logs');
            return $this->ok($log->fresh(), 'Log rejected.');
        } catch (\Exception $e) {
            return $this->fail('Failed to reject log.', $e->getMessage(), 500);
        }
    }

    // ─── Assessments ─────────────────────────────────────────────────────────
    public function createAssessment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'module_id'    => 'required|exists:modules,id',
            'title'        => 'required|string|max:200',
            'instructions' => 'nullable|string',
            'max_score'    => 'required|integer|min:1',
            'pass_score'   => 'required|integer|min:1|lte:max_score',
            'time_limit'   => 'nullable|integer|min:1',
            'questions'    => 'required|array|min:1',
            'questions.*.question_text'  => 'required|string',
            'questions.*.question_type'  => 'required|in:multiple_choice,true_false,short_answer',
            'questions.*.options'        => 'nullable|array',
            'questions.*.correct_answer' => 'required|string',
            'questions.*.points'         => 'required|integer|min:1',
            'questions.*.order_no'       => 'required|integer|min:1',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $assessment = Assessment::create(array_merge($request->only(['module_id', 'title', 'instructions', 'max_score', 'pass_score', 'time_limit']), ['created_by' => Auth::id(), 'is_active' => 1]));
            foreach ($request->questions as $q) {
                $assessment->questions()->create([
                    'question_text'  => $q['question_text'],
                    'question_type'  => $q['question_type'],
                    'options'        => $q['options'] ?? null,
                    'correct_answer' => $q['correct_answer'],
                    'points'         => $q['points'],
                    'order_no'       => $q['order_no'],
                ]);
            }
            ActivityLog::log('created', Auth::id(), "Created assessment: {$assessment->title}", 'Assessment', $assessment->id);
            return $this->ok($assessment->load('questions'), 'Assessment created.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to create assessment.', $e->getMessage(), 500);
        }
    }

    public function updateAssessment(Request $request, $id)
    {
        $assessment = Assessment::findOrFail($id);
        try {
            $assessment->update($request->only(['title', 'instructions', 'max_score', 'pass_score', 'time_limit', 'is_active']));
            return $this->ok($assessment->fresh(['questions']), 'Assessment updated.');
        } catch (\Exception $e) {
            return $this->fail('Failed to update assessment.', $e->getMessage(), 500);
        }
    }

    public function getAssessmentResults($id)
    {
        try {
            $results = AssessmentResult::with('user:id,name,email')->where('assessment_id', $id)->orderBy('taken_at', 'desc')->get();
            return $this->ok($results);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch results.', $e->getMessage(), 500);
        }
    }

    public function gradeResult(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['score' => 'required|integer|min:0', 'feedback' => 'nullable|string']);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $result = AssessmentResult::with('assessment')->findOrFail($id);
            $isPassed = $request->score >= $result->assessment->pass_score;
            $result->update(['score' => $request->score, 'is_passed' => $isPassed, 'graded_by' => Auth::id(), 'feedback' => $request->feedback]);
            $this->notify($result->user_id, 'Assessment Graded', "Your assessment has been graded. Score: {$request->score}/{$result->assessment->max_score}.", $isPassed ? 'success' : 'warning', '/user/results');
            return $this->ok($result->fresh(), 'Result graded.');
        } catch (\Exception $e) {
            return $this->fail('Failed to grade result.', $e->getMessage(), 500);
        }
    }

    // ─── Issue Certificate ────────────────────────────────────────────────────
    public function issueCertificate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id'    => 'required|exists:users,id',
            'program_id' => 'required|exists:programs,id',
        ]);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $certNumber = 'OJT-' . date('Y') . '-' . strtoupper(substr(uniqid(), -6));
            $cert = Certificate::create([
                'user_id'     => $request->user_id,
                'program_id'  => $request->program_id,
                'issued_date' => Carbon::now()->toDateString(),
                'cert_number' => $certNumber,
                'issued_by'   => Auth::id(),
                'status'      => 'issued',
            ]);
            $this->notify($request->user_id, 'Certificate Issued', "Congratulations! Your certificate #{$certNumber} has been issued.", 'success', '/user/certificates');
            ActivityLog::log('issued', Auth::id(), "Issued certificate #{$certNumber}", 'Certificate', $cert->id);
            return $this->ok($cert->load(['user:id,name', 'program:id,title', 'issuedBy:id,name']), 'Certificate issued.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to issue certificate.', $e->getMessage(), 500);
        }
    }

    // ─── Get All Active Trainees ──────────────────────────────────────────────
    public function getTrainees(Request $request)
    {
        try {
            $query = \App\Models\User::where('role', 'user')->where('is_active', 1);
            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('employee_id', 'like', "%{$search}%");
                });
            }
            $trainees = $query->with('department:id,name')->get(['id', 'name', 'email', 'employee_id', 'department_id']);
            return $this->ok($trainees);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch trainees.', $e->getMessage(), 500);
        }
    }

    public function getTraineeProgress($userId)
    {
        try {
            return $this->ok([
                'enrollments' => Enrollment::with(['program.modules', 'program.department'])->where('user_id', $userId)->get(),
                'recent_logs' => \App\Models\OjtLog::where('user_id', $userId)->orderBy('log_date', 'desc')->take(10)->get(),
                'logs_count' => \App\Models\OjtLog::where('user_id', $userId)->count(),
                'passed_assessments' => \App\Models\AssessmentResult::where('user_id', $userId)->where('is_passed', 1)->count(),
                'attendance_count' => \App\Models\Attendance::where('user_id', $userId)->where('status', 'present')->count(),
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch trainee progress.', $e->getMessage(), 500);
        }
    }
}

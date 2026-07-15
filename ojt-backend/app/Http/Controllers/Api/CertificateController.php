<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Program;
use App\Models\User;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class CertificateController extends Controller
{
    private function jsonResponse($success, $message, $data = null, $errors = null, $meta = null, $code = 200)
    {
        return response()->json([
            'success' => $success,
            'message' => $message,
            'data'    => $data,
            'errors'  => $errors,
            'meta'    => $meta,
        ], $code);
    }

    private function logActivity($action, $modelType = null, $modelId = null, $description = null)
    {
        ActivityLog::create([
            'user_id'     => Auth::id(),
            'action'      => $action,
            'model_type'  => $modelType,
            'model_id'    => $modelId,
            'description' => $description,
            'ip_address'  => request()->ip(),
            'user_agent'  => request()->userAgent(),
        ]);
    }

    // GET /api/trainer/certificates/issued
    public function getIssuedCertificates()
    {
        try {
            $certs = Certificate::with(['user:id,name,email,employee_id', 'program:id,title', 'issuedBy:id,name'])
                ->orderBy('created_at', 'desc')
                ->get();

            return $this->jsonResponse(true, 'Issued certificates retrieved', $certs);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to fetch issued certificates', null, $e->getMessage(), null, 500);
        }
    }

    // GET /api/trainer/certificates/eligibles
    // Returns trainees enrolled in trainer's programs who have passed all assessments
    // and don't yet have a certificate
    public function eligibles()
    {
        try {
            $trainerId = Auth::id();

            // Get all programs belonging to this trainer
            $programs = Program::where('trainer_id', $trainerId)->pluck('id');

            // Get enrollments for those programs (completed or in_progress)
            $enrollments = \App\Models\Enrollment::with(['user:id,name,email,employee_id', 'program:id,title'])
                ->whereIn('program_id', $programs)
                ->whereIn('status', ['in_progress', 'completed', 'enrolled'])
                ->get();

            $eligibles = [];

            foreach ($enrollments as $enrollment) {
                $userId = $enrollment->user_id;
                $programId = $enrollment->program_id;

                // Check if certificate already issued
                $hasCert = Certificate::where('user_id', $userId)
                    ->where('program_id', $programId)
                    ->exists();

                if ($hasCert) continue;

                // Check if trainee has passed at least one assessment in this program
                $programModuleIds = \App\Models\Module::where('program_id', $programId)->pluck('id');
                $assessmentIds = \App\Models\Assessment::whereIn('module_id', $programModuleIds)->pluck('id');

                if ($assessmentIds->isEmpty()) continue; // no assessments yet

                $passedCount = \App\Models\AssessmentResult::where('user_id', $userId)
                    ->whereIn('assessment_id', $assessmentIds)
                    ->where('is_passed', true)
                    ->distinct('assessment_id')
                    ->count('assessment_id');

                // Eligible if they passed ALL assessments in the program
                if ($passedCount >= $assessmentIds->count()) {
                    $eligibles[] = [
                        'id'          => $userId,
                        'name'        => $enrollment->user->name,
                        'email'       => $enrollment->user->email,
                        'employee_id' => $enrollment->user->employee_id ?? null,
                        'program_id'  => $programId,
                        'program'     => ['title' => $enrollment->program->title],
                        'passed_assessments' => $passedCount,
                        'total_assessments'  => $assessmentIds->count(),
                    ];
                }
            }

            return $this->jsonResponse(true, 'Eligible trainees retrieved', $eligibles);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to fetch eligibles', null, $e->getMessage(), null, 500);
        }
    }

    // POST /api/trainer/certificates/issue
    public function issue(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id'    => 'required|exists:users,id',
            'program_id' => 'required|exists:programs,id',
        ]);

        if ($validator->fails()) {
            return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        }

        try {
            $userId = $request->user_id;
            $programId = $request->program_id;

            // Check if already issued
            $existing = Certificate::where('user_id', $userId)
                ->where('program_id', $programId)
                ->first();

            if ($existing) {
                return $this->jsonResponse(false, 'Certificate already issued for this trainee and program', $existing, null, null, 400);
            }

            $user = User::findOrFail($userId);
            $program = Program::findOrFail($programId);

            // Generate unique cert number: OJT-YYYY-XXXXXX
            $year = Carbon::now()->year;
            $random = strtoupper(bin2hex(random_bytes(3))); // 6 chars
            $certNumber = "OJT-{$year}-{$random}";

            // Create folder path
            $dirPath = 'certificates';
            if (!Storage::disk('local')->exists($dirPath)) {
                Storage::disk('local')->makeDirectory($dirPath);
            }

            $fileName = "cert_{$certNumber}.pdf";
            $filePath = "{$dirPath}/{$fileName}";

            // Generate certificate PDF using DomPDF template
            $data = [
                'cert_number'   => $certNumber,
                'trainee_name'  => $user->name,
                'program_title' => $program->title,
                'completed_at'  => Carbon::parse($program->end_date)->format('F d, Y'),
                'issued_date'   => Carbon::now()->format('F d, Y'),
                'trainer_name'  => Auth::user()->name,
                'manager_name'  => $program->department && $program->department->manager ? $program->department->manager->name : 'N/A',
            ];

            // Render view to PDF (we'll create a nice decorative certificate view)
            $pdf = Pdf::loadView('emails.certificate_template', $data)
                ->setPaper('a4', 'landscape');

            Storage::disk('local')->put($filePath, $pdf->output());

            $certificate = Certificate::create([
                'user_id'     => $userId,
                'program_id'  => $programId,
                'issued_date' => Carbon::now()->toDateString(),
                'cert_number' => $certNumber,
                'file_path'   => $filePath,
                'issued_by'   => Auth::id(),
                'status'      => 'issued',
            ]);

            // Notify user
            Notification::create([
                'user_id' => $userId,
                'title'   => 'Certificate Issued!',
                'message' => 'Congratulations! A certificate has been issued for the program: ' . $program->title,
                'type'    => 'success',
                'link'    => '/user/certificates',
            ]);

            $this->logActivity('issue_certificate', 'Certificate', $certificate->id, 'Issued certificate ' . $certNumber . ' to ' . $user->name);

            return $this->jsonResponse(true, 'Certificate issued successfully', $certificate, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to issue certificate', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/manager/certificates/{id}/signoff
    public function signOff($id)
    {
        try {
            $certificate = Certificate::with(['program.department', 'user'])->findOrFail($id);

            // Verify if the active user is the manager of the department
            $dept = $certificate->program->department;
            if (!$dept || $dept->manager_id !== Auth::id()) {
                return $this->jsonResponse(false, 'Only the department manager can sign off this certificate', null, null, null, 403);
            }

            $certificate->update([
                'signed_by' => Auth::id(),
            ]);

            // Re-generate PDF with manager's signature mark
            $year = Carbon::now()->year;
            $fileName = "cert_{$certificate->cert_number}.pdf";
            $filePath = "certificates/{$fileName}";

            $data = [
                'cert_number'   => $certificate->cert_number,
                'trainee_name'  => $certificate->user->name,
                'program_title' => $certificate->program->title,
                'completed_at'  => Carbon::parse($certificate->program->end_date)->format('F d, Y'),
                'issued_date'   => Carbon::parse($certificate->issued_date)->format('F d, Y'),
                'trainer_name'  => $certificate->issuedBy->name,
                'manager_name'  => Auth::user()->name,
                'is_signed'     => true,
            ];

            $pdf = Pdf::loadView('emails.certificate_template', $data)
                ->setPaper('a4', 'landscape');

            Storage::disk('local')->put($filePath, $pdf->output());

            Notification::create([
                'user_id' => $certificate->user_id,
                'title'   => 'Certificate Signed Off',
                'message' => 'Your certificate for ' . $certificate->program->title . ' has been signed off by the Department Manager.',
                'type'    => 'success',
                'link'    => '/user/certificates',
            ]);

            $this->logActivity('sign_off_certificate', 'Certificate', $certificate->id, 'Signed off certificate ' . $certificate->cert_number);

            return $this->jsonResponse(true, 'Certificate signed off successfully', $certificate);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to sign off certificate', null, $e->getMessage(), null, 500);
        }
    }

    // GET /api/user/certificates/{id}/download or /api/trainer/certificates/{id}/download
    public function download($id)
    {
        try {
            $certificate = Certificate::with(['user', 'program', 'issuedBy'])->findOrFail($id);

            // Users can download their own, managers/trainers/admins can also view it
            if (Auth::user()->role === 'user' && $certificate->user_id !== Auth::id()) {
                return $this->jsonResponse(false, 'Unauthorized access to certificate', null, null, null, 403);
            }

            if (!$certificate->file_path || !Storage::disk('local')->exists($certificate->file_path)) {
                $dirPath = 'certificates';
                if (!Storage::disk('local')->exists($dirPath)) {
                    Storage::disk('local')->makeDirectory($dirPath);
                }

                $fileName = "cert_{$certificate->cert_number}.pdf";
                $filePath = "{$dirPath}/{$fileName}";

                $data = [
                    'cert_number'   => $certificate->cert_number,
                    'trainee_name'  => $certificate->user?->name ?? 'Trainee',
                    'program_title' => $certificate->program?->title ?? 'OJT Program',
                    'completed_at'  => $certificate->program?->end_date ? Carbon::parse($certificate->program->end_date)->format('F d, Y') : Carbon::parse($certificate->issued_date)->format('F d, Y'),
                    'issued_date'   => Carbon::parse($certificate->issued_date)->format('F d, Y'),
                    'trainer_name'  => $certificate->issuedBy?->name ?? 'Trainer',
                    'manager_name'  => 'Department Manager',
                ];

                $pdf = Pdf::loadView('emails.certificate_template', $data)->setPaper('a4', 'landscape');
                Storage::disk('local')->put($filePath, $pdf->output());
                $certificate->update(['file_path' => $filePath]);
            }

            return Storage::disk('local')->download($certificate->file_path, "Certificate_{$certificate->cert_number}.pdf");
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to download certificate', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/admin/certificates/{id}/revoke
    public function revoke($id)
    {
        try {
            $certificate = Certificate::findOrFail($id);
            $certificate->update(['status' => 'revoked']);

            Notification::create([
                'user_id' => $certificate->user_id,
                'title'   => 'Certificate Revoked',
                'message' => 'Your certificate (' . $certificate->cert_number . ') has been revoked by the system administrator.',
                'type'    => 'error',
                'link'    => '/user/certificates',
            ]);

            $this->logActivity('revoke_certificate', 'Certificate', $certificate->id, 'Revoked certificate ' . $certificate->cert_number);

            return $this->jsonResponse(true, 'Certificate revoked successfully', $certificate);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to revoke certificate', null, $e->getMessage(), null, 500);
        }
    }
}

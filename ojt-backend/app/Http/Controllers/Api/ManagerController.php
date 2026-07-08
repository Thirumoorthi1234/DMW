<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Enrollment;
use App\Models\User;
use App\Models\Certificate;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class ManagerController extends Controller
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

    public function dashboardStats()
    {
        try {
            $manager = Auth::user();
            $deptIds = \App\Models\Department::where('manager_id', $manager->id)->pluck('id');
            return $this->ok([
                'pending_approvals' => Program::whereIn('department_id', $deptIds)->where('status', 'pending_approval')->count(),
                'active_trainees'   => Enrollment::whereHas('program', fn($q) => $q->whereIn('department_id', $deptIds)->where('status', 'active'))->where('status', 'in_progress')->count(),
                'avg_completion'    => round(Enrollment::whereHas('program', fn($q) => $q->whereIn('department_id', $deptIds))->avg('completion_pct') ?? 0, 2),
                'certs_this_month'  => Certificate::whereHas('program', fn($q) => $q->whereIn('department_id', $deptIds))->whereMonth('issued_date', Carbon::now()->month)->count(),
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch dashboard stats.', $e->getMessage(), 500);
        }
    }

    public function getPrograms(Request $request)
    {
        try {
            $deptIds = \App\Models\Department::where('manager_id', Auth::id())->pluck('id');
            $programs = Program::with(['department:id,name', 'trainer:id,name'])
                ->withCount('enrollments')->whereIn('department_id', $deptIds)
                ->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));
            return $this->ok($programs->items(), 'Programs retrieved.', ['current_page' => $programs->currentPage(), 'total' => $programs->total(), 'per_page' => $programs->perPage()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch programs.', $e->getMessage(), 500);
        }
    }

    public function getProgram($id)
    {
        try {
            $program = Program::with(['department:id,name', 'trainer:id,name', 'modules', 'enrollments.user:id,name,email'])->findOrFail($id);
            return $this->ok($program);
        } catch (\Exception $e) {
            return $this->fail('Program not found.', null, 404);
        }
    }

    public function approveProgram(Request $request, $id)
    {
        try {
            $program = Program::findOrFail($id);
            if ($program->status !== 'pending_approval') return $this->fail('Program is not pending approval.', null, 422);
            $program->update(['status' => 'active', 'approved_by' => Auth::id(), 'approved_at' => Carbon::now()]);
            ActivityLog::log('approved', Auth::id(), "Approved program: {$program->title}", 'Program', $program->id);
            $this->notify($program->trainer_id, 'Program Approved', "Your program '{$program->title}' has been approved.", 'success', '/trainer/programs');
            return $this->ok($program->fresh(['department:id,name', 'trainer:id,name']), 'Program approved.');
        } catch (\Exception $e) {
            return $this->fail('Failed to approve program.', $e->getMessage(), 500);
        }
    }

    public function rejectProgram(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['remarks' => 'required|string|max:500']);
        if ($validator->fails()) return $this->fail('Validation failed.', $validator->errors(), 422);
        try {
            $program = Program::findOrFail($id);
            $program->update(['status' => 'draft']);
            ActivityLog::log('rejected', Auth::id(), "Rejected program: {$program->title}", 'Program', $program->id);
            $this->notify($program->trainer_id, 'Program Rejected', "Your program '{$program->title}' was rejected. Reason: {$request->remarks}", 'error', '/trainer/programs');
            return $this->ok(null, 'Program rejected and returned to draft.');
        } catch (\Exception $e) {
            return $this->fail('Failed to reject program.', $e->getMessage(), 500);
        }
    }

    public function getTeam(Request $request)
    {
        try {
            $deptIds = \App\Models\Department::where('manager_id', Auth::id())->pluck('id');
            $enrollments = Enrollment::with(['user:id,name,email,department_id', 'program:id,title,status'])
                ->whereHas('program', fn($q) => $q->whereIn('department_id', $deptIds))
                ->orderBy('completion_pct', 'desc')->paginate($request->get('per_page', 20));
            return $this->ok($enrollments->items(), 'Team retrieved.', ['current_page' => $enrollments->currentPage(), 'total' => $enrollments->total(), 'per_page' => $enrollments->perPage()]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch team.', $e->getMessage(), 500);
        }
    }

    public function getTeamMemberProgress($userId)
    {
        try {
            return $this->ok([
                'enrollments' => Enrollment::with(['program.modules'])->where('user_id', $userId)->get(),
                'recent_logs' => \App\Models\OjtLog::where('user_id', $userId)->orderBy('log_date', 'desc')->take(10)->get(),
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch member progress.', $e->getMessage(), 500);
        }
    }

    public function departmentReport(Request $request)
    {
        try {
            $deptIds  = \App\Models\Department::where('manager_id', Auth::id())->pluck('id');
            $fromDate = $request->get('from_date', Carbon::now()->subMonths(3)->toDateString());
            $toDate   = $request->get('to_date', Carbon::now()->toDateString());
            $programs = Program::withCount(['enrollments', 'enrollments as completed_count' => fn($q) => $q->where('status', 'completed')])->whereIn('department_id', $deptIds)->whereBetween('start_date', [$fromDate, $toDate])->get();
            $logStats = \App\Models\OjtLog::whereIn('program_id', $programs->pluck('id'))->whereBetween('log_date', [$fromDate, $toDate])->selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status');
            return $this->ok(['programs' => $programs, 'log_stats' => $logStats, 'from_date' => $fromDate, 'to_date' => $toDate]);
        } catch (\Exception $e) {
            return $this->fail('Failed to generate report.', $e->getMessage(), 500);
        }
    }

    public function signOffCertificate($id)
    {
        try {
            $cert = Certificate::findOrFail($id);
            $cert->update(['signed_by' => Auth::id()]);
            ActivityLog::log('signed', Auth::id(), "Signed certificate #{$cert->cert_number}", 'Certificate', $cert->id);
            return $this->ok($cert->load(['user:id,name', 'program:id,title']), 'Certificate signed.');
        } catch (\Exception $e) {
            return $this->fail('Failed to sign certificate.', $e->getMessage(), 500);
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Enrollment;
use App\Models\OjtLog;
use App\Models\User;
use App\Models\Certificate;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class ReportController extends Controller
{
    private function ok($data, $msg = 'Success')
    {
        return response()->json(['success' => true, 'message' => $msg, 'data' => $data, 'errors' => null]);
    }

    private function fail($msg, $errors = null, $code = 500)
    {
        return response()->json(['success' => false, 'message' => $msg, 'data' => null, 'errors' => $errors], $code);
    }

    public function overallReport(Request $request)
    {
        try {
            $fromDate = $request->get('from_date', Carbon::now()->subMonths(6)->toDateString());
            $toDate   = $request->get('to_date', Carbon::now()->toDateString());

            return $this->ok([
                'total_users'       => User::count(),
                'users_by_role'     => User::selectRaw('role, COUNT(*) as count')->groupBy('role')->pluck('count', 'role'),
                'active_programs'   => Program::where('status', 'active')->count(),
                'total_enrollments' => Enrollment::whereBetween('enrolled_at', [$fromDate . ' 00:00:00', $toDate . ' 23:59:59'])->count(),
                'avg_completion'    => round(Enrollment::avg('completion_pct') ?? 0, 2),
                'logs_approved'     => OjtLog::where('status', 'approved')->whereBetween('log_date', [$fromDate, $toDate])->count(),
                'certs_issued'      => Certificate::whereBetween('issued_date', [$fromDate, $toDate])->count(),
                'programs_by_status'=> Program::selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status'),
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to generate report.', $e->getMessage());
        }
    }

    public function departmentReport(Request $request)
    {
        try {
            $deptId   = $request->get('department_id');
            $fromDate = $request->get('from_date', Carbon::now()->subMonths(3)->toDateString());
            $toDate   = $request->get('to_date', Carbon::now()->toDateString());

            $query = Program::with(['department:id,name', 'trainer:id,name'])
                ->withCount(['enrollments', 'enrollments as completed_count' => fn($q) => $q->where('status', 'completed')]);
            if ($deptId) $query->where('department_id', $deptId);
            $query->whereBetween('start_date', [$fromDate, $toDate]);

            return $this->ok(['programs' => $query->get(), 'from_date' => $fromDate, 'to_date' => $toDate]);
        } catch (\Exception $e) {
            return $this->fail('Failed to generate report.', $e->getMessage());
        }
    }

    public function programReport($id)
    {
        try {
            $program = Program::with(['department:id,name', 'trainer:id,name', 'modules.assessments', 'enrollments.user:id,name,email', 'certificates'])->findOrFail($id);
            $logStats = OjtLog::where('program_id', $id)->selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status');
            return $this->ok(['program' => $program, 'log_stats' => $logStats]);
        } catch (\Exception $e) {
            return $this->fail('Program not found.', null, 404);
        }
    }

    public function exportPDF(Request $request)
    {
        try {
            $fromDate = $request->get('from_date', Carbon::now()->subMonths(6)->toDateString());
            $toDate   = $request->get('to_date', Carbon::now()->toDateString());

            $data = [
                'title'         => 'OJT System Report',
                'generated_at'  => Carbon::now()->format('F d, Y H:i'),
                'from_date'     => $fromDate,
                'to_date'       => $toDate,
                'total_users'   => User::count(),
                'active_programs' => Program::where('status', 'active')->count(),
                'total_enrollments' => Enrollment::count(),
                'avg_completion'  => round(Enrollment::avg('completion_pct') ?? 0, 2),
                'programs'        => Program::with(['department:id,name', 'trainer:id,name'])->withCount('enrollments')->get(),
            ];

            $pdf = Pdf::loadView('reports.overall', $data);
            ActivityLog::log('exported', Auth::id(), 'Exported overall report as PDF', null, null);
            return $pdf->download('OJT-Report-' . date('Ymd') . '.pdf');
        } catch (\Exception $e) {
            return $this->fail('Failed to export PDF.', $e->getMessage());
        }
    }

    public function exportExcel(Request $request)
    {
        try {
            // Fallback: return CSV if Laravel Excel not set up
            $programs = Program::with(['department:id,name', 'trainer:id,name'])->withCount('enrollments')->get();
            $csv  = "Title,Department,Trainer,Status,Enrollments,Start Date,End Date\n";
            foreach ($programs as $p) {
                $csv .= "\"{$p->title}\",\"{$p->department->name}\",\"{$p->trainer->name}\",{$p->status},{$p->enrollments_count},{$p->start_date},{$p->end_date}\n";
            }
            ActivityLog::log('exported', Auth::id(), 'Exported overall report as CSV', null, null);
            return response($csv, 200, ['Content-Type' => 'text/csv', 'Content-Disposition' => 'attachment; filename="OJT-Report-' . date('Ymd') . '.csv"']);
        } catch (\Exception $e) {
            return $this->fail('Failed to export.', $e->getMessage());
        }
    }
}

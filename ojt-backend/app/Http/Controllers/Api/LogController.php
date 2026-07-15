<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OjtLog;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class LogController extends Controller
{
    private function jsonResponse($success, $message, $data = null, $errors = null, $meta = null, $code = 200)
    {
        return response()->json(['success' => $success, 'message' => $message, 'data' => $data, 'errors' => $errors, 'meta' => $meta], $code);
    }

    private function logActivity($action, $modelType = null, $modelId = null, $description = null)
    {
        ActivityLog::create([
            'user_id' => Auth::id(), 'action' => $action, 'model_type' => $modelType,
            'model_id' => $modelId, 'description' => $description,
            'ip_address' => request()->ip(), 'user_agent' => request()->userAgent(),
        ]);
    }

    // GET /api/trainer/logs
    public function index(Request $request)
    {
        try {
            $query = OjtLog::with(['user:id,name,email', 'program:id,title', 'reviewedBy:id,name']);

            $user = Auth::user();
            if ($user->role === 'trainer') {
                $query->where(function ($q) use ($user) {
                    $q->whereHas('program', function ($p) use ($user) {
                        $p->where('trainer_id', $user->id);
                    })->orWhereHas('user', function ($u) use ($user) {
                        if ($user->department_id) {
                            $u->where('department_id', $user->department_id);
                        }
                    });
                });
            }

            if ($request->status) {
                if ($request->status === 'pending') {
                    $query->whereIn('status', ['submitted', 'pending']);
                } else {
                    $query->where('status', $request->status);
                }
            }
            if ($request->user_id)    $query->where('user_id', $request->user_id);
            if ($request->program_id) $query->where('program_id', $request->program_id);
            if ($request->from)       $query->whereDate('log_date', '>=', $request->from);
            if ($request->to)         $query->whereDate('log_date', '<=', $request->to);

            $logs = $query->orderByDesc('submitted_at')->orderByDesc('created_at')->paginate(15);

            return $this->jsonResponse(true, 'Logs retrieved', $logs->items(), null, [
                'current_page' => $logs->currentPage(),
                'per_page'     => $logs->perPage(),
                'total'        => $logs->total(),
            ]);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to load logs', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/logs/{id}/approve
    public function approve(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'remarks' => 'nullable|string|max:1000',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);

        try {
            $log = OjtLog::with(['program', 'user'])->whereIn('status', ['submitted', 'pending'])->findOrFail($id);

            // Verify trainer authorization (trainer owns program or is in same department)
            $trainer = Auth::user();
            if ($log->program && $log->program->trainer_id && $log->program->trainer_id !== $trainer->id) {
                if ($trainer->department_id && $log->user && $log->user->department_id !== $trainer->department_id) {
                    return $this->jsonResponse(false, 'Unauthorized', null, null, null, 403);
                }
            }

            $log->update([
                'status'         => 'approved',
                'reviewed_by'    => Auth::id(),
                'reviewed_at'    => now(),
                'review_remarks' => $request->remarks,
            ]);

            Notification::create([
                'user_id' => $log->user_id,
                'title'   => 'Log Approved',
                'message' => 'Your log for ' . $log->log_date . ' has been approved.' . ($request->remarks ? ' Remarks: ' . $request->remarks : ''),
                'type'    => 'success',
                'link'    => '/user/logs',
            ]);

            $this->logActivity('approve_log', 'OjtLog', $log->id, 'Approved log for user_id=' . $log->user_id);
            return $this->jsonResponse(true, 'Log approved successfully', $log);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to approve log', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/logs/{id}/reject
    public function reject(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|max:1000',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Rejection reason required', null, $validator->errors(), null, 422);

        try {
            $log = OjtLog::with(['program', 'user'])->whereIn('status', ['submitted', 'pending'])->findOrFail($id);

            $trainer = Auth::user();
            if ($log->program && $log->program->trainer_id && $log->program->trainer_id !== $trainer->id) {
                if ($trainer->department_id && $log->user && $log->user->department_id !== $trainer->department_id) {
                    return $this->jsonResponse(false, 'Unauthorized', null, null, null, 403);
                }
            }

            $log->update([
                'status'         => 'rejected',
                'reviewed_by'    => Auth::id(),
                'reviewed_at'    => now(),
                'review_remarks' => $request->reason,
            ]);

            Notification::create([
                'user_id' => $log->user_id,
                'title'   => 'Log Rejected',
                'message' => 'Your log for ' . $log->log_date . ' was rejected. Reason: ' . $request->reason,
                'type'    => 'error',
                'link'    => '/user/logs',
            ]);

            $this->logActivity('reject_log', 'OjtLog', $log->id, 'Rejected log: ' . $request->reason);
            return $this->jsonResponse(true, 'Log rejected', $log);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to reject log', null, $e->getMessage(), null, 500);
        }
    }
}

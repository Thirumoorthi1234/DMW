<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Enrollment;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ProgramController extends Controller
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

    public function index(Request $request)
    {
        try {
            $query = Program::with(['department:id,name', 'trainer:id,name', 'approvedBy:id,name', 'modules']);
            if ($request->status) $query->where('status', $request->status);
            if ($request->department_id) $query->where('department_id', $request->department_id);
            if ($request->search) $query->where('title', 'like', '%' . $request->search . '%');
            $programs = $query->orderByDesc('created_at')->paginate(15);
            return $this->jsonResponse(true, 'Programs retrieved', $programs->items(), null, [
                'current_page' => $programs->currentPage(), 'per_page' => $programs->perPage(), 'total' => $programs->total(),
            ]);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to load programs', null, $e->getMessage(), null, 500);
        }
    }

    public function show($id)
    {
        try {
            $program = Program::with(['department', 'trainer', 'approvedBy', 'modules.sessions', 'enrollments.user:id,name,email'])->findOrFail($id);
            return $this->jsonResponse(true, 'Program retrieved', $program);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Program not found', null, $e->getMessage(), null, 404);
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title'         => 'required|string|max:200',
            'description'   => 'nullable|string',
            'department_id' => 'required|exists:departments,id',
            'trainer_id'    => 'nullable|exists:users,id',
            'start_date'    => 'required|date',
            'end_date'      => 'required|date|after:start_date',
            'total_hours'   => 'nullable|numeric|min:1',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $trainerId = $request->trainer_id ?? Auth::id();
            $totalHours = $request->total_hours ?? 0;

            $program = Program::create([
                'title' => $request->title,
                'description' => $request->description,
                'department_id' => $request->department_id,
                'trainer_id' => $trainerId,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'total_hours' => $totalHours,
                'created_by' => Auth::id(), 
                'status' => 'draft',
            ]);

            if ($request->has('modules') && is_array($request->modules)) {
                foreach ($request->modules as $mod) {
                    $program->modules()->create([
                        'title' => $mod['title'],
                        'description' => $mod['description'] ?? null,
                    ]);
                }
            }

            $this->logActivity('create_program', 'Program', $program->id, 'Created program: ' . $program->title);
            return $this->jsonResponse(true, 'Program created successfully', $program, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to create program', null, $e->getMessage(), null, 500);
        }
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title'         => 'sometimes|string|max:200',
            'description'   => 'nullable|string',
            'department_id' => 'sometimes|exists:departments,id',
            'trainer_id'    => 'sometimes|exists:users,id',
            'start_date'    => 'sometimes|date',
            'end_date'      => 'sometimes|date',
            'total_hours'   => 'sometimes|numeric|min:1',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $program = Program::findOrFail($id);
            $program->update($request->only(['title','description','department_id','trainer_id','start_date','end_date','total_hours']));
            
            if ($request->has('modules') && is_array($request->modules)) {
                $existingIds = [];
                foreach ($request->modules as $mod) {
                    if (isset($mod['id']) && $mod['id']) {
                        $module = $program->modules()->find($mod['id']);
                        if ($module) {
                            $module->update(['title' => $mod['title'], 'description' => $mod['description'] ?? null]);
                            $existingIds[] = $module->id;
                        }
                    } else {
                        $newMod = $program->modules()->create([
                            'title' => $mod['title'],
                            'description' => $mod['description'] ?? null,
                        ]);
                        $existingIds[] = $newMod->id;
                    }
                }
                $program->modules()->whereNotIn('id', $existingIds)->delete();
            }

            $this->logActivity('update_program', 'Program', $program->id, 'Updated program: ' . $program->title);
            return $this->jsonResponse(true, 'Program updated successfully', $program);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to update program', null, $e->getMessage(), null, 500);
        }
    }

    public function destroy($id)
    {
        try {
            $program = Program::findOrFail($id);
            $program->delete();
            $this->logActivity('delete_program', 'Program', $id, 'Deleted program: ' . $program->title);
            return $this->jsonResponse(true, 'Program deleted successfully');
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to delete program', null, $e->getMessage(), null, 500);
        }
    }

    public function submitForApproval($id)
    {
        try {
            $program = Program::where('trainer_id', Auth::id())->where('id', $id)->firstOrFail();
            if (!in_array($program->status, ['draft', 'rejected'])) {
                return $this->jsonResponse(false, 'Program cannot be submitted in its current state', null, null, null, 422);
            }
            $program->update(['status' => 'pending_approval']);

            // Notify managers in the department
            $managers = \App\Models\User::where('role', 'manager')->where('department_id', $program->department_id)->get();
            foreach ($managers as $manager) {
                Notification::create([
                    'user_id' => $manager->id,
                    'title'   => 'Program Pending Approval',
                    'message' => Auth::user()->name . ' submitted "' . $program->title . '" for approval.',
                    'type'    => 'info',
                    'link'    => '/manager/approvals',
                ]);
            }
            $this->logActivity('submit_program', 'Program', $program->id, 'Submitted for approval');
            return $this->jsonResponse(true, 'Program submitted for approval', $program);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to submit program', null, $e->getMessage(), null, 500);
        }
    }

    public function approve(Request $request, $id)
    {
        try {
            $program = Program::findOrFail($id);
            $program->update(['status' => 'active', 'approved_by' => Auth::id(), 'approved_at' => now()]);
            Notification::create([
                'user_id' => $program->trainer_id,
                'title'   => 'Program Approved',
                'message' => '"' . $program->title . '" has been approved and is now active.',
                'type'    => 'success',
                'link'    => '/trainer/programs',
            ]);
            $this->logActivity('approve_program', 'Program', $program->id, 'Approved program');
            return $this->jsonResponse(true, 'Program approved successfully', $program);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to approve program', null, $e->getMessage(), null, 500);
        }
    }

    public function reject(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['reason' => 'required|string']);
        if ($validator->fails()) return $this->jsonResponse(false, 'Rejection reason required', null, $validator->errors(), null, 422);
        try {
            $program = Program::findOrFail($id);
            $program->update(['status' => 'draft']);
            Notification::create([
                'user_id' => $program->trainer_id,
                'title'   => 'Program Rejected',
                'message' => '"' . $program->title . '" was rejected. Reason: ' . $request->reason,
                'type'    => 'error',
                'link'    => '/trainer/programs',
            ]);
            $this->logActivity('reject_program', 'Program', $program->id, 'Rejected: ' . $request->reason);
            return $this->jsonResponse(true, 'Program rejected', $program);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to reject program', null, $e->getMessage(), null, 500);
        }
    }

    public function trainees($id)
    {
        try {
            $enrollments = Enrollment::where('program_id', $id)
                ->with('user:id,name,email,phone,profile_photo')
                ->paginate(15);
            return $this->jsonResponse(true, 'Trainees retrieved', $enrollments->items(), null, [
                'current_page' => $enrollments->currentPage(), 'per_page' => $enrollments->perPage(), 'total' => $enrollments->total(),
            ]);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to load trainees', null, $e->getMessage(), null, 500);
        }
    }

    public function enroll(Request $request, $id)
    {
        $validator = Validator::make($request->all(), ['user_ids' => 'required|array', 'user_ids.*' => 'exists:users,id']);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $program = Program::findOrFail($id);
            $enrolled = [];
            foreach ($request->user_ids as $userId) {
                $e = Enrollment::firstOrCreate(['program_id' => $id, 'user_id' => $userId], ['enrolled_at' => now(), 'status' => 'enrolled']);
                $enrolled[] = $e;
                Notification::create([
                    'user_id' => $userId,
                    'title'   => 'Enrolled in Program',
                    'message' => 'You have been enrolled in "' . $program->title . '".',
                    'type'    => 'success',
                    'link'    => '/user/my-training',
                ]);
            }
            $this->logActivity('enroll_trainees', 'Program', $id, 'Enrolled ' . count($enrolled) . ' trainee(s)');
            return $this->jsonResponse(true, 'Trainees enrolled successfully', $enrolled, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to enroll trainees', null, $e->getMessage(), null, 500);
        }
    }
}

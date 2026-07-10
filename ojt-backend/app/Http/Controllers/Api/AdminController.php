<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Department;
use App\Models\Program;
use App\Models\Enrollment;
use App\Models\OjtLog;
use App\Models\ActivityLog;
use App\Models\Notification;
use App\Models\Assessment;
use App\Models\QuizLock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class AdminController extends Controller
{
    private function successResponse($data, string $message = 'Success', int $code = 200, $meta = null)
    {
        $response = ['success' => true, 'message' => $message, 'data' => $data, 'errors' => null];
        if ($meta) $response['meta'] = $meta;
        return response()->json($response, $code);
    }

    private function errorResponse(string $message, $errors = null, int $code = 400)
    {
        return response()->json(['success' => false, 'message' => $message, 'data' => null, 'errors' => $errors], $code);
    }

    // ─── Dashboard Stats ─────────────────────────────────────────────────────
    public function dashboardStats()
    {
        try {
            $stats = [
                'total_users'       => User::count(),
                'users_by_role'     => User::selectRaw('role, COUNT(*) as count')->groupBy('role')->pluck('count', 'role'),
                'active_programs'   => Program::where('status', 'active')->count(),
                'pending_approvals' => Program::where('status', 'pending_approval')->count(),
                'total_enrollments' => Enrollment::count(),
                'completion_rate'   => round(Enrollment::avg('completion_pct') ?? 0, 2),
                'logs_pending'      => OjtLog::where('status', 'submitted')->count(),
            ];

            $monthlyEnrollments = Enrollment::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
                ->where('created_at', '>=', Carbon::now()->subMonths(6))
                ->groupBy('month')
                ->orderBy('month')
                ->get();

            $deptCompletion = Program::with('department')
                ->selectRaw('department_id, AVG(enrollments.completion_pct) as avg_completion')
                ->join('enrollments', 'programs.id', '=', 'enrollments.program_id')
                ->groupBy('department_id')
                ->with('department:id,name')
                ->get();

            return $this->successResponse([
                'stats'               => $stats,
                'monthly_enrollments' => $monthlyEnrollments,
                'dept_completion'     => $deptCompletion,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch dashboard stats.', $e->getMessage(), 500);
        }
    }

    // ─── Users ───────────────────────────────────────────────────────────────
    public function getUsers(Request $request)
    {
        try {
            $query = User::with('department:id,name');

            if ($request->filled('role'))   $query->where('role', $request->role);
            if ($request->filled('search')) $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
            if ($request->filled('department_id')) $query->where('department_id', $request->department_id);
            if ($request->filled('is_active'))     $query->where('is_active', $request->is_active);

            $users = $query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));

            return $this->successResponse($users->items(), 'Users retrieved.', 200, [
                'current_page' => $users->currentPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
                'last_page'    => $users->lastPage(),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch users.', $e->getMessage(), 500);
        }
    }

    public function createUser(Request $request)
    {
        if (empty($request->employee_id) && $request->filled('role')) {
            $roleCode = match($request->role) {
                'admin' => 'ADM',
                'manager' => 'MGR',
                'trainer' => 'TRN',
                'user' => 'OJT',
                default => 'OJT',
            };
            
            $prefix = "EMP-{$roleCode}-";
            $latestUser = \App\Models\User::where('employee_id', 'like', "{$prefix}%")
                ->orderByRaw('LENGTH(employee_id) DESC')
                ->orderBy('employee_id', 'desc')
                ->first();
                
            if ($latestUser) {
                $lastNumber = (int) substr($latestUser->employee_id, strrpos($latestUser->employee_id, '-') + 1);
                $nextSequence = $lastNumber + 1;
            } else {
                $nextSequence = 1;
            }
            
            $request->merge(['employee_id' => $prefix . str_pad($nextSequence, 3, '0', STR_PAD_LEFT)]);
        }

        $validator = Validator::make($request->all(), [
            'employee_id'   => 'nullable|string|max:50|unique:users,employee_id',
            'name'          => 'required|string|max:150',
            'email'         => 'required|email|unique:users,email',
            'password'      => ['required', 'min:8', 'regex:/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/'],
            'role'          => 'required|in:admin,manager,trainer,user',
            'department_id' => 'nullable|exists:departments,id',
            'phone'         => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) return $this->errorResponse('Validation failed.', $validator->errors(), 422);

        try {
            $user = User::create([
                'employee_id'   => $request->employee_id,
                'name'          => $request->name,
                'email'         => $request->email,
                'password'      => Hash::make($request->password),
                'role'          => $request->role,
                'department_id' => $request->department_id,
                'phone'         => $request->phone,
                'is_active'     => 1,
            ]);

            ActivityLog::log('created', Auth::id(), "Admin created user: {$user->name}", 'User', $user->id);

            return $this->successResponse($user->load('department:id,name'), 'User created successfully.', 201);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to create user.', $e->getMessage(), 500);
        }
    }

    public function getUser($id)
    {
        try {
            $user = User::with(['department:id,name', 'enrollments.program:id,title'])->findOrFail($id);
            return $this->successResponse($user);
        } catch (\Exception $e) {
            return $this->errorResponse('User not found.', null, 404);
        }
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'employee_id'   => "sometimes|string|max:50|unique:users,employee_id,{$id}",
            'name'          => 'sometimes|string|max:150',
            'email'         => "sometimes|email|unique:users,email,{$id}",
            'role'          => 'sometimes|in:admin,manager,trainer,user',
            'department_id' => 'nullable|exists:departments,id',
            'phone'         => 'nullable|string|max:20',
            'is_active'     => 'sometimes|boolean',
            'password'      => ['nullable', 'min:8', 'regex:/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/'],
        ]);

        if ($validator->fails()) return $this->errorResponse('Validation failed.', $validator->errors(), 422);

        try {
            $data = $request->only(['employee_id', 'name', 'email', 'role', 'department_id', 'phone', 'is_active']);
            if ($request->filled('password')) {
                $data['password'] = Hash::make($request->password);
            }
            $user->update($data);

            ActivityLog::log('updated', Auth::id(), "Admin updated user: {$user->name}", 'User', $user->id);

            return $this->successResponse($user->load('department:id,name'), 'User updated successfully.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to update user.', $e->getMessage(), 500);
        }
    }

    public function deleteUser($id)
    {
        try {
            $user = User::findOrFail($id);
            if ($user->id === Auth::id()) return $this->errorResponse('Cannot delete your own account.', null, 403);

            $name = $user->name;
            $user->update(['is_active' => 0]);

            ActivityLog::log('deleted', Auth::id(), "Admin deactivated user: {$name}", 'User', $id);

            return $this->successResponse(null, 'User deactivated successfully.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to delete user.', $e->getMessage(), 500);
        }
    }

    // ─── Departments ─────────────────────────────────────────────────────────
    public function getDepartments(Request $request)
    {
        try {
            $depts = Department::with(['manager:id,name', 'users:id,department_id,name,role'])
                ->withCount('programs')
                ->paginate($request->get('per_page', 15));

            return $this->successResponse($depts->items(), 'Departments retrieved.', 200, [
                'current_page' => $depts->currentPage(),
                'per_page'     => $depts->perPage(),
                'total'        => $depts->total(),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch departments.', $e->getMessage(), 500);
        }
    }

    public function createDepartment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'       => 'required|string|max:100',
            'code'       => 'required|string|max:20|unique:departments,code',
            'manager_id' => 'nullable|exists:users,id',
        ]);

        if ($validator->fails()) return $this->errorResponse('Validation failed.', $validator->errors(), 422);

        try {
            $dept = Department::create($request->only(['name', 'code', 'manager_id']));
            ActivityLog::log('created', Auth::id(), "Created department: {$dept->name}", 'Department', $dept->id);
            return $this->successResponse($dept->load('manager:id,name'), 'Department created.', 201);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to create department.', $e->getMessage(), 500);
        }
    }

    public function updateDepartment(Request $request, $id)
    {
        $dept = Department::findOrFail($id);
        $validator = Validator::make($request->all(), [
            'name'       => 'sometimes|string|max:100',
            'code'       => "sometimes|string|max:20|unique:departments,code,{$id}",
            'manager_id' => 'nullable|exists:users,id',
        ]);

        if ($validator->fails()) return $this->errorResponse('Validation failed.', $validator->errors(), 422);

        try {
            $dept->update($request->only(['name', 'code', 'manager_id']));
            ActivityLog::log('updated', Auth::id(), "Updated department: {$dept->name}", 'Department', $dept->id);
            return $this->successResponse($dept->load('manager:id,name'), 'Department updated.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to update department.', $e->getMessage(), 500);
        }
    }

    public function deleteDepartment($id)
    {
        try {
            $dept = Department::findOrFail($id);
            $name = $dept->name;
            $dept->delete();
            ActivityLog::log('deleted', Auth::id(), "Deleted department: {$name}", 'Department', $id);
            return $this->successResponse(null, 'Department deleted.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to delete department.', $e->getMessage(), 500);
        }
    }

    // ─── Programs Overview ────────────────────────────────────────────────────
    public function getPrograms(Request $request)
    {
        try {
            $query = Program::with(['department:id,name', 'trainer:id,name'])
                ->withCount('enrollments');

            if ($request->filled('status'))        $query->where('status', $request->status);
            if ($request->filled('department_id')) $query->where('department_id', $request->department_id);

            $programs = $query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));

            return $this->successResponse($programs->items(), 'Programs retrieved.', 200, [
                'current_page' => $programs->currentPage(),
                'total'        => $programs->total(),
                'per_page'     => $programs->perPage(),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch programs.', $e->getMessage(), 500);
        }
    }

    // ─── Activity Logs ────────────────────────────────────────────────────────
    public function getActivityLogs(Request $request)
    {
        try {
            $query = \App\Models\ActivityLog::with('user:id,name,role')
                ->orderBy('created_at', 'desc');

            if ($request->filled('user_id')) $query->where('user_id', $request->user_id);
            if ($request->filled('action'))  $query->where('action', $request->action);

            $logs = $query->paginate($request->get('per_page', 20));

            return $this->successResponse($logs->items(), 'Activity logs retrieved.', 200, [
                'current_page' => $logs->currentPage(),
                'total'        => $logs->total(),
                'per_page'     => $logs->perPage(),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch activity logs.', $e->getMessage(), 500);
        }
    }

    // ─── Bulk Import ─────────────────────────────────────────────────────────
    public function bulkImport(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed.', $validator->errors(), 422);
        }

        try {
            $file = $request->file('file');
            $path = $file->getRealPath();
            $data = array_map('str_getcsv', file($path));

            if (count($data) < 2) {
                return $this->errorResponse('The CSV file is empty.');
            }

            $headers = array_map('trim', $data[0]);
            $rows = array_slice($data, 1);
            
            $importedCount = 0;
            $errors = [];

            foreach ($rows as $index => $row) {
                if (count($row) !== count($headers)) {
                    continue;
                }
                
                $rowData = array_combine($headers, array_map('trim', $row));
                
                $rowValidator = Validator::make($rowData, [
                    'employee_id' => 'required|string|max:50|unique:users,employee_id',
                    'name'        => 'required|string|max:150',
                    'email'       => 'required|email|unique:users,email',
                    'role'        => 'required|in:admin,manager,trainer,user',
                    'phone'       => 'nullable|string|max:20',
                ]);

                if ($rowValidator->fails()) {
                    $errors[] = "Row " . ($index + 2) . ": " . implode(', ', $rowValidator->errors()->all());
                    continue;
                }

                User::create([
                    'employee_id' => $rowData['employee_id'],
                    'name'        => $rowData['name'],
                    'email'       => $rowData['email'],
                    'password'    => Hash::make('OjtPass@123'),
                    'role'        => $rowData['role'],
                    'phone'       => $rowData['phone'] ?? null,
                    'is_active'   => 1,
                ]);

                $importedCount++;
            }

            ActivityLog::log('bulk_imported', Auth::id(), "Admin bulk imported {$importedCount} users", 'User', null);

            return $this->successResponse([
                'imported_count' => $importedCount,
                'failed_errors'  => $errors,
            ], "CSV import completed. {$importedCount} users successfully imported.");

        } catch (\Exception $e) {
            return $this->errorResponse('Failed to import users.', $e->getMessage(), 500);
        }
    }

    // ─── System Notifications ────────────────────────────────────────────────
    public function sendSystemNotification(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title'   => 'required|string|max:150',
            'message' => 'required|string',
            'type'    => 'nullable|in:info,success,warning,danger',
            'user_id' => 'nullable|exists:users,id',
        ]);

        if ($validator->fails()) return $this->errorResponse('Validation failed.', $validator->errors(), 422);

        try {
            $type = $request->get('type', 'info');
            
            if ($request->filled('user_id')) {
                Notification::create([
                    'user_id' => $request->user_id,
                    'title'   => $request->title,
                    'message' => $request->message,
                    'type'    => $type,
                    'is_read' => 0,
                ]);
                $recipient = "user " . $request->user_id;
            } else {
                $users = User::where('is_active', 1)->get();
                foreach ($users as $u) {
                    Notification::create([
                        'user_id' => $u->id,
                        'title'   => $request->title,
                        'message' => $request->message,
                        'type'    => $type,
                        'is_read' => 0,
                    ]);
                }
                $recipient = "all active users";
            }

            ActivityLog::log('broadcast_notification', Auth::id(), "Admin sent system notification '{$request->title}' to {$recipient}", 'Notification', null);

            return $this->successResponse(null, 'Notification sent successfully.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to send notification.', $e->getMessage(), 500);
        }
    }

    // ─── Webcam Monitoring Quiz Approvals ────────────────────────────────────
    public function getWebcamRequests()
    {
        try {
            $requests = Assessment::with([
                    'module:id,title,program_id',
                    'module.program:id,title',
                    'createdBy:id,name',
                    'questions'
                ])
                ->orderBy('created_at', 'desc')
                ->get();

            return $this->successResponse($requests, 'All quizzes retrieved.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch quizzes.', $e->getMessage(), 500);
        }
    }

    public function toggleWebcamRequirement(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'webcam_required' => 'required|boolean',
        ]);
        if ($validator->fails()) {
            return $this->errorResponse('Validation failed.', $validator->errors(), 422);
        }

        try {
            $assessment = Assessment::findOrFail($id);
            $webcamRequired = (bool) $request->webcam_required;
            $webcamStatus = $webcamRequired ? 'approved' : 'none';

            $assessment->update([
                'webcam_required' => $webcamRequired,
                'webcam_status' => $webcamStatus
            ]);

            // Notify trainer
            Notification::create([
                'user_id' => $assessment->created_by,
                'title'   => 'Quiz Webcam Status Updated',
                'message' => "Admin updated webcam monitoring requirement for quiz: {$assessment->title} to " . ($webcamRequired ? 'ENABLED' : 'DISABLED') . ".",
                'type'    => $webcamRequired ? 'success' : 'info',
                'link'    => '/trainer/dashboard',
            ]);

            ActivityLog::log(
                $webcamRequired ? 'enable_webcam' : 'disable_webcam',
                Auth::id(),
                "Admin set webcam monitoring for assessment ID: {$id} to " . ($webcamRequired ? 'ON' : 'OFF'),
                'Assessment',
                $id
            );

            // Load relations to return
            $assessment->load(['module:id,title,program_id', 'module.program:id,title', 'createdBy:id,name', 'questions']);

            return $this->successResponse($assessment, 'Webcam monitoring status updated.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to update webcam status.', $e->getMessage(), 500);
        }
    }

    public function approveWebcamRequest($id)
    {
        try {
            $assessment = Assessment::findOrFail($id);
            $assessment->update(['webcam_status' => 'approved']);

            // Notify trainer
            Notification::create([
                'user_id' => $assessment->created_by,
                'title'   => 'Webcam Request Approved',
                'message' => "Admin approved webcam monitoring requirement for quiz: {$assessment->title}.",
                'type'    => 'success',
                'link'    => '/trainer/dashboard',
            ]);

            ActivityLog::log('approve_webcam', Auth::id(), "Admin approved webcam monitoring for assessment ID: {$id}", 'Assessment', $id);

            return $this->successResponse($assessment, 'Webcam monitoring request approved.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to approve request.', $e->getMessage(), 500);
        }
    }

    public function rejectWebcamRequest($id)
    {
        try {
            $assessment = Assessment::findOrFail($id);
            $assessment->update(['webcam_status' => 'rejected']);

            // Notify trainer
            Notification::create([
                'user_id' => $assessment->created_by,
                'title'   => 'Webcam Request Rejected',
                'message' => "Admin rejected webcam monitoring requirement for quiz: {$assessment->title}.",
                'type'    => 'danger',
                'link'    => '/trainer/dashboard',
            ]);

            ActivityLog::log('reject_webcam', Auth::id(), "Admin rejected webcam monitoring for assessment ID: {$id}", 'Assessment', $id);

            return $this->successResponse($assessment, 'Webcam monitoring request rejected.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to reject request.', $e->getMessage(), 500);
        }
    }

    // ─── Quiz Locks (Proctoring Locks) ──────────────────────────────────────
    public function getLockedQuizzes()
    {
        try {
            $locks = QuizLock::with(['user:id,name,email,employee_id', 'assessment:id,title,pass_score'])
                ->where('is_locked', true)
                ->orderBy('locked_at', 'desc')
                ->get();

            return $this->successResponse($locks, 'Locked quizzes retrieved.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to fetch locked quizzes.', $e->getMessage(), 500);
        }
    }

    public function unlockQuiz($id)
    {
        try {
            $lock = QuizLock::findOrFail($id);
            $lock->delete(); // Delete the lock to fully authorize retaking

            // Notify user
            Notification::create([
                'user_id' => $lock->user_id,
                'title'   => 'Quiz Unlocked',
                'message' => "Your locked quiz has been unlocked by the admin. You may take it again now.",
                'type'    => 'success',
                'link'    => '/user/my-training',
            ]);

            ActivityLog::log('unlock_quiz', Auth::id(), "Admin unlocked quiz ID: {$lock->assessment_id} for user ID: {$lock->user_id}", 'Assessment', $lock->assessment_id);

            return $this->successResponse(null, 'Quiz successfully unlocked.');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to unlock quiz.', $e->getMessage(), 500);
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Module;
use App\Models\TrainingSession;
use App\Models\Attendance;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ModuleController extends Controller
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

    // GET /api/trainer/modules
    public function index(Request $request)
    {
        try {
            $query = Module::with(['program:id,title,trainer_id', 'trainingSessions']);
            if ($request->program_id) $query->where('program_id', $request->program_id);
            $modules = $query->orderBy('order_no')->paginate(20);
            return $this->jsonResponse(true, 'Modules retrieved', $modules->items(), null, [
                'current_page' => $modules->currentPage(), 'per_page' => $modules->perPage(), 'total' => $modules->total(),
            ]);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to load modules', null, $e->getMessage(), null, 500);
        }
    }

    // POST /api/trainer/modules
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'program_id'   => 'required|exists:programs,id',
            'title'        => 'required|string|max:200',
            'description'  => 'nullable|string',
            'objectives'   => 'nullable|string',
            'duration_hrs' => 'required|numeric|min:0.5',
            'order_no'     => 'required|integer|min:1',
            'material_url' => 'nullable|url|max:255',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $module = Module::create($request->only(['program_id','title','description','objectives','duration_hrs','order_no','material_url']));
            $this->logActivity('create_module', 'Module', $module->id, 'Created module: ' . $module->title);
            return $this->jsonResponse(true, 'Module created successfully', $module, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to create module', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/modules/{id}
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:200',
            'description'  => 'nullable|string',
            'objectives'   => 'nullable|string',
            'duration_hrs' => 'sometimes|numeric|min:0.5',
            'order_no'     => 'sometimes|integer|min:1',
            'material_url' => 'nullable|url|max:255',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $module = Module::findOrFail($id);
            $module->update($request->only(['title','description','objectives','duration_hrs','order_no','material_url']));
            $this->logActivity('update_module', 'Module', $module->id, 'Updated module: ' . $module->title);
            return $this->jsonResponse(true, 'Module updated successfully', $module);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to update module', null, $e->getMessage(), null, 500);
        }
    }

    // DELETE /api/trainer/modules/{id}
    public function destroy($id)
    {
        try {
            $module = Module::findOrFail($id);
            $title  = $module->title;
            $module->delete();
            $this->logActivity('delete_module', 'Module', $id, 'Deleted module: ' . $title);
            return $this->jsonResponse(true, 'Module deleted successfully');
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to delete module', null, $e->getMessage(), null, 500);
        }
    }

    // POST /api/trainer/sessions
    public function storeSession(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'module_id'    => 'required|exists:modules,id',
            'title'        => 'required|string|max:200',
            'session_date' => 'required|date',
            'start_time'   => 'required|date_format:H:i',
            'end_time'     => 'required|date_format:H:i|after:start_time',
            'venue'        => 'nullable|string|max:200',
            'meeting_url'  => 'nullable|url|max:255',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $session = TrainingSession::create(array_merge($request->only(['module_id','title','session_date','start_time','end_time','venue','meeting_url']), ['status' => 'scheduled']));
            $this->logActivity('create_session', 'TrainingSession', $session->id, 'Scheduled session: ' . $session->title);
            return $this->jsonResponse(true, 'Session scheduled successfully', $session, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to create session', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/sessions/{id}
    public function updateSession(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:200',
            'session_date' => 'sometimes|date',
            'start_time'   => 'sometimes|date_format:H:i',
            'end_time'     => 'sometimes|date_format:H:i',
            'venue'        => 'nullable|string|max:200',
            'meeting_url'  => 'nullable|url|max:255',
            'status'       => 'sometimes|in:scheduled,ongoing,completed,cancelled',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $session = TrainingSession::findOrFail($id);
            $session->update($request->only(['title','session_date','start_time','end_time','venue','meeting_url','status']));
            $this->logActivity('update_session', 'TrainingSession', $session->id, 'Updated session: ' . $session->title);
            return $this->jsonResponse(true, 'Session updated successfully', $session);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to update session', null, $e->getMessage(), null, 500);
        }
    }

    // POST /api/trainer/sessions/{id}/attendance
    public function markAttendance(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'attendance'              => 'required|array',
            'attendance.*.user_id'   => 'required|exists:users,id',
            'attendance.*.status'    => 'required|in:present,absent,late,excused',
            'attendance.*.remarks'   => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);
        try {
            $session = TrainingSession::findOrFail($id);
            $records = [];
            foreach ($request->attendance as $att) {
                $record = Attendance::updateOrCreate(
                    ['session_id' => $id, 'user_id' => $att['user_id']],
                    ['status' => $att['status'], 'marked_by' => Auth::id(), 'remarks' => $att['remarks'] ?? null]
                );
                $records[] = $record;
            }
            $this->logActivity('mark_attendance', 'TrainingSession', $id, 'Marked attendance for session: ' . $session->title);
            return $this->jsonResponse(true, 'Attendance marked successfully', $records);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to mark attendance', null, $e->getMessage(), null, 500);
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assessment;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentResult;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class AssessmentController extends Controller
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

    // POST /api/trainer/assessments
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'module_id'    => 'required|exists:modules,id',
            'title'        => 'required|string|max:200',
            'instructions' => 'nullable|string',
            'max_score'    => 'required|integer|min:1',
            'pass_score'   => 'required|integer|min:1|lte:max_score',
            'time_limit'   => 'nullable|integer|min:1',
            'webcam_required' => 'nullable|boolean',
            'questions'    => 'required|array|min:1',
            'questions.*.question_text'   => 'required|string',
            'questions.*.question_type'   => 'required|in:multiple_choice,true_false,short_answer',
            'questions.*.options'         => 'nullable|array',
            'questions.*.correct_answer'  => 'required|string',
            'questions.*.points'          => 'required|integer|min:1',
            'questions.*.order_no'        => 'required|integer|min:1',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);

        try {
            $webcamRequired = (bool) $request->input('webcam_required', false);
            $webcamStatus = $webcamRequired ? 'pending' : 'none';

            $assessment = Assessment::create(array_merge(
                $request->only(['module_id','title','instructions','max_score','pass_score','time_limit']),
                [
                    'created_by' => Auth::id(),
                    'is_active' => 1,
                    'webcam_required' => $webcamRequired,
                    'webcam_status' => $webcamStatus
                ]
            ));

            foreach ($request->questions as $q) {
                AssessmentQuestion::create([
                    'assessment_id' => $assessment->id,
                    'question_text' => $q['question_text'],
                    'question_type' => $q['question_type'],
                    'options'       => isset($q['options']) ? json_encode($q['options']) : null,
                    'correct_answer'=> $q['correct_answer'],
                    'points'        => $q['points'],
                    'order_no'      => $q['order_no'],
                ]);
            }

            $assessment->load('questions');
            $this->logActivity('create_assessment', 'Assessment', $assessment->id, 'Created assessment: ' . $assessment->title);
            return $this->jsonResponse(true, 'Assessment created successfully', $assessment, null, null, 201);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to create assessment', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/assessments/{id}
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:200',
            'instructions' => 'nullable|string',
            'max_score'    => 'sometimes|integer|min:1',
            'pass_score'   => 'sometimes|integer|min:1',
            'time_limit'   => 'nullable|integer|min:1',
            'is_active'    => 'sometimes|boolean',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);

        try {
            $assessment = Assessment::where('created_by', Auth::id())->findOrFail($id);
            $assessment->update($request->only(['title','instructions','max_score','pass_score','time_limit','is_active']));

            if ($request->has('questions')) {
                $assessment->questions()->delete();
                foreach ($request->questions as $q) {
                    AssessmentQuestion::create([
                        'assessment_id' => $assessment->id,
                        'question_text' => $q['question_text'],
                        'question_type' => $q['question_type'],
                        'options'       => isset($q['options']) ? json_encode($q['options']) : null,
                        'correct_answer'=> $q['correct_answer'],
                        'points'        => $q['points'],
                        'order_no'      => $q['order_no'],
                    ]);
                }
            }

            $assessment->load('questions');
            $this->logActivity('update_assessment', 'Assessment', $assessment->id, 'Updated assessment: ' . $assessment->title);
            return $this->jsonResponse(true, 'Assessment updated successfully', $assessment);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to update assessment', null, $e->getMessage(), null, 500);
        }
    }

    // GET /api/trainer/assessments/{id}/results
    public function results($id)
    {
        try {
            $results = AssessmentResult::where('assessment_id', $id)
                ->with('user:id,name,email', 'grader:id,name')
                ->orderByDesc('taken_at')
                ->paginate(15);

            return $this->jsonResponse(true, 'Results retrieved', $results->items(), null, [
                'current_page' => $results->currentPage(),
                'per_page'     => $results->perPage(),
                'total'        => $results->total(),
            ]);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to load results', null, $e->getMessage(), null, 500);
        }
    }

    // PUT /api/trainer/results/{id}/grade
    public function grade(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'score'    => 'required|integer|min:0',
            'feedback' => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->jsonResponse(false, 'Validation failed', null, $validator->errors(), null, 422);

        try {
            $result     = AssessmentResult::with('assessment')->findOrFail($id);
            $isPassed   = $request->score >= $result->assessment->pass_score;

            $result->update([
                'score'      => $request->score,
                'is_passed'  => $isPassed,
                'graded_by'  => Auth::id(),
                'feedback'   => $request->feedback,
            ]);

            Notification::create([
                'user_id' => $result->user_id,
                'title'   => 'Assessment Graded',
                'message' => 'Your assessment "' . $result->assessment->title . '" has been graded. Score: ' . $request->score . '/' . $result->assessment->max_score . ' — ' . ($isPassed ? 'PASSED' : 'FAILED'),
                'type'    => $isPassed ? 'success' : 'warning',
                'link'    => '/user/results',
            ]);

            $this->logActivity('grade_assessment', 'AssessmentResult', $result->id, "Graded result: score={$request->score}");
            return $this->jsonResponse(true, 'Result graded successfully', $result);
        } catch (\Exception $e) {
            return $this->jsonResponse(false, 'Failed to grade result', null, $e->getMessage(), null, 500);
        }
    }
}

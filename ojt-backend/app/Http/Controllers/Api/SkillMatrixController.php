<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SkillMatrix;
use App\Models\SkillMatrixItem;
use App\Models\ReskillTraining;
use App\Models\Program;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class SkillMatrixController extends Controller
{
    // --- Trainee (User) Methods ---
    
    public function submitSelfAssessment(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:200',
            'skills' => 'required|array',
            'skills.*.skill_name' => 'required|string|max:200',
            'skills.*.skill_category' => 'nullable|string|max:100',
            'skills.*.self_rating' => 'required|integer|min:1|max:5',
        ]);

        $user = Auth::user();

        // Check if there is an existing draft/submitted matrix for this user.
        // In a real app, logic might vary depending on whether the matrix is per department or per user.
        // Assuming here the trainee creates a matrix request which the trainer consolidates.
        
        // This creates a personal skill matrix draft which can be part of a larger one.
        // But based on flowchart "Receiving Skill Matrix from Plants"
        // Let's create a SkillMatrix record representing their submission, 
        // OR an item in a department wide skill matrix.
        // Assuming trainer creates the overall matrix and trainees submit items to it, or trainee creates a matrix and trainer consolidates.
        // Let's make it simple: Trainee submits a personal skill matrix. Trainer will consolidate them later.

        $matrix = SkillMatrix::create([
            'department_id' => $user->department_id,
            'trainer_id' => User::where('role', 'trainer')->where('department_id', $user->department_id)->first()->id ?? 1, // Fallback
            'title' => $request->title,
            'status' => 'submitted',
            'current_reviewer_role' => 'trainer'
        ]);

        foreach ($request->skills as $skill) {
            SkillMatrixItem::create([
                'skill_matrix_id' => $matrix->id,
                'user_id' => $user->id,
                'skill_name' => $skill['skill_name'],
                'skill_category' => $skill['skill_category'] ?? 'General',
                'self_rating' => $skill['self_rating'],
                'required_rating' => 3, // Default
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Skill self-assessment submitted successfully',
            'data' => $matrix->load('items')
        ]);
    }

    public function getMySkillMatrix(Request $request)
    {
        $user = Auth::user();
        // Get matrices where the user has items
        $matrices = SkillMatrix::whereHas('items', function($q) use ($user) {
            $q->where('user_id', $user->id);
        })->with(['items' => function($q) use ($user) {
            $q->where('user_id', $user->id);
        }, 'reskillTrainings.program'])->get();

        return response()->json([
            'success' => true,
            'data' => $matrices
        ]);
    }


    // --- Trainer Methods ---

    public function getTrainerMatrices(Request $request)
    {
        $matrices = SkillMatrix::where('department_id', Auth::user()->department_id)
            ->with(['trainer', 'items.user', 'manager', 'admin'])
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $matrices
        ]);
    }

    public function consolidate(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'consolidated';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Skill Matrix consolidated.',
            'data' => $matrix
        ]);
    }

    public function review(Request $request, $id)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:skill_matrix_items,id',
            'items.*.trainer_rating' => 'required|integer|min:1|max:5',
        ]);

        foreach ($request->items as $itemData) {
            $item = SkillMatrixItem::find($itemData['id']);
            $item->trainer_rating = $itemData['trainer_rating'];
            // Auto gap flag based on required_rating
            $item->is_gap_flagged = ($item->required_rating - $item->trainer_rating) > 0;
            $item->save();
        }

        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'under_review';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Skill Matrix reviewed and trainer ratings saved.',
        ]);
    }

    public function sendToManager(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'sent_to_manager';
        $matrix->current_reviewer_role = 'manager';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Skill Matrix sent to manager (Functional Head).',
        ]);
    }


    // --- Manager Methods ---

    public function getManagerMatrices(Request $request)
    {
        $matrices = SkillMatrix::where('department_id', Auth::user()->department_id)
            ->with(['trainer', 'manager', 'admin', 'department'])
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $matrices
        ]);
    }

    public function managerReview(Request $request, $id)
    {
        $request->validate([
            'manager_remarks' => 'required|string',
        ]);

        $matrix = SkillMatrix::findOrFail($id);
        $matrix->manager_id = Auth::id();
        $matrix->manager_remarks = $request->manager_remarks;
        $matrix->status = 'manager_reviewed';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Manager review notes saved.',
        ]);
    }

    public function sendToAdmin(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'sent_to_admin';
        $matrix->current_reviewer_role = 'admin';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Skill Matrix sent to Admin (GM Operations).',
        ]);
    }
    
    public function returnToTrainer(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'under_review';
        $matrix->current_reviewer_role = 'trainer';
        $matrix->save();

        return response()->json([
            'success' => true,
            'message' => 'Skill Matrix returned to trainer for revision.',
        ]);
    }


    // --- Admin Methods ---
    
    public function getAllMatrices(Request $request)
    {
        $matrices = SkillMatrix::with(['trainer', 'manager', 'admin', 'department'])->get();
        return response()->json(['success' => true, 'data' => $matrices]);
    }

    public function adminApprove(Request $request, $id)
    {
        $request->validate(['admin_remarks' => 'nullable|string']);

        $matrix = SkillMatrix::findOrFail($id);
        $matrix->admin_id = Auth::id();
        $matrix->admin_remarks = $request->admin_remarks;
        $matrix->status = 'admin_approved';
        $matrix->save();

        return response()->json(['success' => true, 'message' => 'Approved by Admin (Director Operations).']);
    }

    public function setFramework(Request $request, $id)
    {
        $request->validate([
            'framework_notes' => 'required|string',
            'requirements' => 'nullable|array', // To update required_rating of items
        ]);

        $matrix = SkillMatrix::findOrFail($id);
        $matrix->framework_notes = $request->framework_notes;
        $matrix->status = 'framework_set';
        $matrix->save();

        if ($request->has('requirements')) {
            foreach ($request->requirements as $req) {
                SkillMatrixItem::where('id', $req['id'])->update(['required_rating' => $req['required_rating']]);
            }
        }

        return response()->json(['success' => true, 'message' => 'Matrix Framework set.']);
    }

    public function circulate(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'circulated';
        $matrix->save();
        return response()->json(['success' => true, 'message' => 'Circulated to plants.']);
    }

    public function verifySample(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'sample_verified';
        $matrix->save();
        return response()->json(['success' => true, 'message' => 'Sample verification complete.']);
    }

    public function completeMatrix(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        $matrix->status = 'completed';
        $matrix->completed_at = now();
        $matrix->save();
        return response()->json(['success' => true, 'message' => 'Skill Matrix marked as completed.']);
    }

    // Gap Analysis & Reskill (Admin)

    public function runGapAnalysis(Request $request, $id)
    {
        $matrix = SkillMatrix::findOrFail($id);
        
        // Re-evaluate gaps
        $items = SkillMatrixItem::where('skill_matrix_id', $id)->get();
        foreach ($items as $item) {
            $item->is_gap_flagged = ($item->required_rating - $item->trainer_rating) > 0;
            $item->save();
        }

        $matrix->gap_analysis_completed_at = now();
        $matrix->save();

        return response()->json(['success' => true, 'message' => 'Gap analysis complete.']);
    }

    public function getMatrixDetails(Request $request, $id)
    {
        $matrix = SkillMatrix::with(['items.user', 'department', 'trainer', 'reskillTrainings.program'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $matrix]);
    }

    public function listGapEmployees(Request $request, $id)
    {
        $items = SkillMatrixItem::with('user')->where('skill_matrix_id', $id)->where('is_gap_flagged', true)->get();
        return response()->json(['success' => true, 'data' => $items]);
    }

    public function scheduleReskill(Request $request, $id)
    {
        $request->validate([
            'trainings' => 'required|array',
            'trainings.*.user_id' => 'required|exists:users,id',
            'trainings.*.skill_matrix_item_id' => 'required|exists:skill_matrix_items,id',
            'trainings.*.program_id' => 'required|exists:programs,id',
        ]);

        foreach ($request->trainings as $t) {
            ReskillTraining::create([
                'skill_matrix_id' => $id,
                'skill_matrix_item_id' => $t['skill_matrix_item_id'],
                'user_id' => $t['user_id'],
                'program_id' => $t['program_id'],
                'status' => 'scheduled',
                'scheduled_at' => now()
            ]);
        }

        $matrix = SkillMatrix::findOrFail($id);
        $matrix->training_scheduled_at = now();
        $matrix->save();

        return response()->json(['success' => true, 'message' => 'Reskill training scheduled.']);
    }

    public function launchTraining(Request $request, $trainingId)
    {
        $training = ReskillTraining::findOrFail($trainingId);
        $training->status = 'in_progress';
        $training->launched_at = now();
        $training->save();
        return response()->json(['success' => true, 'message' => 'Training launched.']);
    }

    public function recordAssessment(Request $request, $trainingId)
    {
        $request->validate([
            'score' => 'required|numeric|min:0|max:100',
            'passed' => 'required|boolean'
        ]);

        $training = ReskillTraining::findOrFail($trainingId);
        $training->status = 'assessed';
        $training->assessment_score = $request->score;
        $training->assessment_passed = $request->passed;
        $training->completed_at = now();
        $training->save();

        if ($request->passed) {
            $item = SkillMatrixItem::find($training->skill_matrix_item_id);
            if ($item) {
                $item->trainer_rating = max($item->trainer_rating, $item->required_rating);
                $item->is_gap_flagged = false;
                $item->save();
            }
        }

        return response()->json(['success' => true, 'message' => 'Assessment recorded.']);
    }

    public function updateMatrixAfterTraining(Request $request, $id)
    {
        // This marks that the matrix was updated post-reskill training
        $matrix = SkillMatrix::with('reskillTrainings')->findOrFail($id);
        
        foreach ($matrix->reskillTrainings as $training) {
            if ($training->assessment_passed) {
                $item = SkillMatrixItem::find($training->skill_matrix_item_id);
                if ($item) {
                    $item->trainer_rating = max($item->trainer_rating, $item->required_rating);
                    $item->is_gap_flagged = false;
                    $item->save();
                }
            }
        }

        $matrix->completed_at = now();
        $matrix->status = 'completed'; // Mark matrix as complete
        $matrix->save();
        
        return response()->json(['success' => true, 'message' => 'Skill Matrix updated with reskill results.']);
    }
}

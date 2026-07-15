<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\ManagerController;
use App\Http\Controllers\Api\TrainerController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\ModuleController;
use App\Http\Controllers\Api\LogController;
use App\Http\Controllers\Api\AssessmentController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\SkillMatrixController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// --- Public Auth Routes ---
Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('refresh', [AuthController::class, 'refresh']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
});

// --- Protected Routes ---
Route::group(['middleware' => ['auth.jwt']], function () {
    
    // Authenticated User Profile
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::get('profile', [AuthController::class, 'me']);
    
    // --- Admin Routes ---
    Route::group(['prefix' => 'admin', 'middleware' => ['role:admin']], function () {
        Route::get('dashboard-stats', [AdminController::class, 'dashboardStats']);
        
        // User CRUD
        Route::get('users', [AdminController::class, 'getUsers']);
        Route::post('users', [AdminController::class, 'createUser']);
        Route::get('users/{id}', [AdminController::class, 'getUser']);
        Route::put('users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('users/{id}', [AdminController::class, 'deleteUser']);
        Route::post('users/bulk-import', [AdminController::class, 'bulkImport']);
        
        // Department CRUD
        Route::post('departments', [AdminController::class, 'createDepartment']);
        Route::put('departments/{id}', [AdminController::class, 'updateDepartment']);
        Route::delete('departments/{id}', [AdminController::class, 'deleteDepartment']);
        
        // Programs, Reports & Logs
        Route::get('programs', [AdminController::class, 'getPrograms']);
        Route::get('reports/overall', [ReportController::class, 'overallReport']);
        Route::get('reports/export/pdf', [ReportController::class, 'exportPDF']);
        Route::get('reports/export/excel', [ReportController::class, 'exportExcel']);
        Route::get('activity-logs', [AdminController::class, 'getActivityLogs']);
        Route::post('notifications/send', [AdminController::class, 'sendSystemNotification']);
        
        // Certificate Revocation
        Route::put('certificates/{id}/revoke', [CertificateController::class, 'revoke']);
        
        // Skill Matrix
        Route::get('skill-matrix', [SkillMatrixController::class, 'getAllMatrices']);
        Route::put('skill-matrix/{id}/approve', [SkillMatrixController::class, 'adminApprove']);
        Route::put('skill-matrix/{id}/framework', [SkillMatrixController::class, 'setFramework']);
        Route::post('skill-matrix/{id}/circulate', [SkillMatrixController::class, 'circulate']);
        Route::put('skill-matrix/{id}/verify', [SkillMatrixController::class, 'verifySample']);
        Route::put('skill-matrix/{id}/complete', [SkillMatrixController::class, 'completeMatrix']);
        Route::post('skill-matrix/{id}/gap-analysis', [SkillMatrixController::class, 'runGapAnalysis']);
        Route::get('skill-matrix/{id}/gap-employees', [SkillMatrixController::class, 'listGapEmployees']);
        Route::post('skill-matrix/{id}/schedule-reskill', [SkillMatrixController::class, 'scheduleReskill']);
        Route::put('reskill/{id}/launch', [SkillMatrixController::class, 'launchTraining']);
        Route::put('reskill/{id}/assess', [SkillMatrixController::class, 'recordAssessment']);
        Route::put('skill-matrix/{id}/update-matrix', [SkillMatrixController::class, 'updateMatrixAfterTraining']);
        Route::get('skill-matrix/{id}', [SkillMatrixController::class, 'getMatrixDetails']);

        // Webcam Quiz Approvals
        Route::get('webcam-requests', [AdminController::class, 'getWebcamRequests']);
        Route::put('webcam-requests/{id}/approve', [AdminController::class, 'approveWebcamRequest']);
        Route::put('webcam-requests/{id}/reject', [AdminController::class, 'rejectWebcamRequest']);
        Route::put('webcam-requests/{id}/toggle', [AdminController::class, 'toggleWebcamRequirement']);

        // Quiz Locks
        Route::get('quiz-locks', [AdminController::class, 'getLockedQuizzes']);
        Route::delete('quiz-locks/{id}', [AdminController::class, 'unlockQuiz']);
    });

    // --- Manager Routes ---
    Route::group(['prefix' => 'manager', 'middleware' => ['role:manager']], function () {
        Route::get('dashboard-stats', [ManagerController::class, 'dashboardStats']);
        Route::get('programs', [ManagerController::class, 'getPrograms']);
        Route::get('programs/{id}', [ManagerController::class, 'getProgram']);
        Route::put('programs/{id}/approve', [ManagerController::class, 'approveProgram']);
        Route::put('programs/{id}/reject', [ManagerController::class, 'rejectProgram']);
        Route::get('team', [ManagerController::class, 'getTeam']);
        Route::get('team/{userId}/progress', [ManagerController::class, 'getTeamMemberProgress']);
        Route::get('reports/department', [ManagerController::class, 'departmentReport']);
        Route::put('certificates/{id}/signoff', [ManagerController::class, 'signOffCertificate']);

        // Skill Matrix
        Route::get('skill-matrix', [SkillMatrixController::class, 'getManagerMatrices']);
        Route::get('skill-matrix/{id}', [SkillMatrixController::class, 'getMatrixDetails']);
        Route::put('skill-matrix/{id}/review', [SkillMatrixController::class, 'managerReview']);
        Route::post('skill-matrix/{id}/send-to-admin', [SkillMatrixController::class, 'sendToAdmin']);
        Route::post('skill-matrix/{id}/return-to-trainer', [SkillMatrixController::class, 'returnToTrainer']);
    });

    // --- Trainer Routes ---
    Route::group(['prefix' => 'trainer', 'middleware' => ['role:trainer']], function () {
        Route::get('dashboard-stats', [TrainerController::class, 'dashboardStats']);
        Route::get('trainees', [TrainerController::class, 'getTrainees']);
        Route::get('trainees/{id}/progress', [TrainerController::class, 'getTraineeProgress']);
        
        // Programs
        Route::get('programs', [ProgramController::class, 'index']);
        Route::get('programs/{id}', [ProgramController::class, 'show']);
        Route::post('programs', [ProgramController::class, 'store']);
        Route::put('programs/{id}', [ProgramController::class, 'update']);
        Route::delete('programs/{id}', [ProgramController::class, 'destroy']);
        Route::post('programs/{id}/submit-for-approval', [ProgramController::class, 'submitForApproval']);
        Route::get('programs/{id}/trainees', [ProgramController::class, 'trainees']);
        Route::post('programs/{id}/enroll', [ProgramController::class, 'enroll']);
        
        // Modules
        Route::get('modules', [ModuleController::class, 'index']);
        Route::post('modules', [ModuleController::class, 'store']);
        Route::put('modules/{id}', [ModuleController::class, 'update']);
        Route::delete('modules/{id}', [ModuleController::class, 'destroy']);
        
        // Sessions & Attendance
        Route::post('sessions', [ModuleController::class, 'storeSession']);
        Route::put('sessions/{id}', [ModuleController::class, 'updateSession']);
        Route::post('sessions/{id}/attendance', [ModuleController::class, 'markAttendance']);
        
        // Logs Review
        Route::get('logs', [LogController::class, 'index']);
        Route::put('logs/{id}/approve', [LogController::class, 'approve']);
        Route::put('logs/{id}/reject', [LogController::class, 'reject']);
        
        // Assessments & Grading
        Route::post('assessments', [AssessmentController::class, 'store']);
        Route::put('assessments/{id}', [AssessmentController::class, 'update']);
        Route::get('assessments/{id}/results', [AssessmentController::class, 'results']);
        Route::put('results/{id}/grade', [AssessmentController::class, 'grade']);
        
        // Certificates
        Route::get('certificates/issued', [CertificateController::class, 'getIssuedCertificates']);
        Route::get('certificates/eligibles', [CertificateController::class, 'eligibles']);
        Route::post('certificates/issue', [CertificateController::class, 'issue']);
        Route::get('certificates/{id}/download', [CertificateController::class, 'download']);

        // Skill Matrix
        Route::get('skill-matrix', [SkillMatrixController::class, 'getTrainerMatrices']);
        Route::post('skill-matrix/{id}/consolidate', [SkillMatrixController::class, 'consolidate']);
        Route::put('skill-matrix/{id}/review', [SkillMatrixController::class, 'review']);
        Route::post('skill-matrix/{id}/send-to-manager', [SkillMatrixController::class, 'sendToManager']);
    });

    // --- User/Trainee Routes ---
    Route::group(['prefix' => 'user', 'middleware' => ['role:user']], function () {
        Route::get('dashboard-stats', [UserController::class, 'dashboardStats']);
        
        // My Programs
        Route::get('my-programs', [UserController::class, 'getMyPrograms']);
        Route::get('my-programs/{id}', [UserController::class, 'getMyProgram']);
        Route::get('my-modules/{programId}', [UserController::class, 'getMyModules']);
        
        // Logs CRUD
        Route::get('logs', [UserController::class, 'getLogs']);
        Route::post('logs', [UserController::class, 'createLog']);
        Route::put('logs/{id}', [UserController::class, 'updateLog']);
        Route::delete('logs/{id}', [UserController::class, 'deleteLog']);
        Route::put('logs/{id}/submit', [UserController::class, 'submitLog']);
        
        // Assessments
        Route::get('assessments/{moduleId}', [UserController::class, 'getAssessments']);
        Route::get('assessments/{id}/details', [UserController::class, 'getAssessmentDetails']);
        Route::post('assessments/{id}/take', [UserController::class, 'takeAssessment']);
        Route::post('assessments/{id}/lock', [UserController::class, 'lockQuiz']);
        Route::get('assessments/{id}/lock-status', [UserController::class, 'getQuizLockStatus']);
        Route::get('my-results', [UserController::class, 'getMyResults']);
        Route::get('my-results/{id}/certificate', [UserController::class, 'downloadQuizCertificate']);
        
        // Documents
        Route::post('documents/upload', [UserController::class, 'uploadDocument']);
        Route::get('documents', [UserController::class, 'getDocuments']);
        
        // Certificates
        Route::get('certificates', [UserController::class, 'getMyCertificates']);
        Route::get('certificates/{id}/download', [UserController::class, 'downloadCertificate']);

        // Skill Matrix
        Route::post('skill-matrix/submit', [SkillMatrixController::class, 'submitSelfAssessment']);
        Route::get('skill-matrix', [SkillMatrixController::class, 'getMySkillMatrix']);

        // Reskill Trainings
        Route::get('reskill-trainings', [UserController::class, 'getMyReskillTrainings']);
    });

    // --- Shared Routes ---
    Route::get('departments', [AdminController::class, 'getDepartments']);
    Route::get('notifications', [NotificationController::class, 'index']);
    Route::put('notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::put('notifications/read-all', [NotificationController::class, 'markAllRead']);
});

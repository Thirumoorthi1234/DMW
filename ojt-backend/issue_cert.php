$enrollments = \App\Models\Enrollment::whereIn('status', ['in_progress', 'completed', 'enrolled'])->get();
foreach ($enrollments as $enrollment) {
    $userId = $enrollment->user_id;
    $programId = $enrollment->program_id;
    $hasCert = \App\Models\Certificate::where('user_id', $userId)->where('program_id', $programId)->exists();
    if ($hasCert) continue;
    $programModuleIds = \App\Models\Module::where('program_id', $programId)->pluck('id');
    $assessmentIds = \App\Models\Assessment::whereIn('module_id', $programModuleIds)->pluck('id');
    if ($assessmentIds->isEmpty()) continue;
    $passedCount = \App\Models\AssessmentResult::where('user_id', $userId)->whereIn('assessment_id', $assessmentIds)->where('is_passed', true)->distinct('assessment_id')->count('assessment_id');
    if ($passedCount >= $assessmentIds->count()) {
        $user = \App\Models\User::find($userId);
        $program = \App\Models\Program::find($programId);
        $certNumber = 'OJT-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $filePath = 'certificates/cert_' . $certNumber . '.pdf';
        
        $data = [
            'cert_number'   => $certNumber,
            'trainee_name'  => $user->name,
            'program_title' => $program->title,
            'completed_at'  => date('F d, Y', strtotime($program->end_date ?? now())),
            'issued_date'   => date('F d, Y'),
            'trainer_name'  => 'System Auto',
            'manager_name'  => 'Manager'
        ];
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('emails.certificate_template', $data)->setPaper('a4', 'landscape');
        \Illuminate\Support\Facades\Storage::disk('local')->put($filePath, $pdf->output());
        
        \App\Models\Certificate::create([
            'user_id' => $userId,
            'program_id' => $programId,
            'issued_date' => date('Y-m-d'),
            'cert_number' => $certNumber,
            'file_path' => $filePath,
            'issued_by' => 1,
            'status' => 'issued'
        ]);
        echo 'Issued for ' . $user->name . "\n";
    }
}

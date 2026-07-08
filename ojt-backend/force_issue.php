$userId = 5;
$programId = 3;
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
echo "Certificate forcefully issued for " . $user->name;

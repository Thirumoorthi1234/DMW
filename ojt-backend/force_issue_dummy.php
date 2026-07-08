$userId = 5;
$programId = 3;
$user = \App\Models\User::find($userId);
$program = \App\Models\Program::find($programId);
$certNumber = 'OJT-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));
$filePath = 'certificates/cert_' . $certNumber . '.pdf';

\Illuminate\Support\Facades\Storage::disk('local')->put($filePath, 'dummy pdf content');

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

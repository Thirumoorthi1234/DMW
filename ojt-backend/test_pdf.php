<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$response = $kernel->handle(
    $request = Illuminate\Http\Request::create('/api/user/my-results/8/certificate', 'GET')
);

// We need to login as user 5
Illuminate\Support\Facades\Auth::loginUsingId(5);
$c = new \App\Http\Controllers\Api\UserController();
try {
    $res = $c->downloadQuizCertificate($request, 8);
    echo "Content type: " . $res->headers->get('content-type') . "\n";
    if ($res->getStatusCode() == 500) {
        echo "Error response: " . $res->getContent() . "\n";
    } else {
        echo "Success, got PDF length: " . strlen($res->getContent()) . "\n";
    }
} catch (\Exception $e) {
    echo "Exception: " . $e->getMessage() . "\n" . $e->getTraceAsString();
}

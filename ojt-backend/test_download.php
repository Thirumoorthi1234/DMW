\Illuminate\Support\Facades\Auth::loginUsingId(5);
$c = new \App\Http\Controllers\Api\UserController();
$req = \Illuminate\Http\Request::create('/api/user/my-results/8/certificate', 'GET');
$res = $c->downloadQuizCertificate($req, 8);
echo $res->getContent();

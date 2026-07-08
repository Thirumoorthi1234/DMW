<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Carbon\Carbon;

class AuthController extends Controller
{
    // ─── Login ───────────────────────────────────────────────────────────────
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'data'    => null,
                'errors'  => $validator->errors(),
            ], 422);
        }

        $credentials = $request->only('email', 'password');

        try {
            if (!$token = JWTAuth::attempt($credentials)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password.',
                    'data'    => null,
                    'errors'  => ['credentials' => 'Invalid email or password.'],
                ], 401);
            }
        } catch (JWTException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not create token.',
                'data'    => null,
                'errors'  => null,
            ], 500);
        }

        $user = Auth::user();

        if (!$user->is_active) {
            JWTAuth::invalidate(JWTAuth::getToken());
            return response()->json([
                'success' => false,
                'message' => 'Your account has been deactivated. Please contact the administrator.',
                'data'    => null,
                'errors'  => ['account' => 'deactivated'],
            ], 403);
        }

        // Update last login
        $user->update(['last_login' => Carbon::now()]);

        ActivityLog::log('login', $user->id, "User {$user->name} logged in.");

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'data'    => [
                'token'      => $token,
                'token_type' => 'bearer',
                'expires_in' => config('jwt.ttl') * 60,
                'user'       => [
                    'id'             => $user->id,
                    'name'           => $user->name,
                    'email'          => $user->email,
                    'role'           => $user->role,
                    'department_id'  => $user->department_id,
                    'profile_photo'  => $user->profile_photo,
                    'phone'          => $user->phone,
                ],
            ],
            'errors'  => null,
        ]);
    }

    // ─── Logout ──────────────────────────────────────────────────────────────
    public function logout(Request $request)
    {
        try {
            $user = Auth::user();
            JWTAuth::invalidate(JWTAuth::getToken());
            if ($user) {
                ActivityLog::log('logout', $user->id, "User {$user->name} logged out.");
            }
            return response()->json([
                'success' => true,
                'message' => 'Successfully logged out.',
                'data'    => null,
                'errors'  => null,
            ]);
        } catch (JWTException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to logout.',
                'data'    => null,
                'errors'  => null,
            ], 500);
        }
    }

    // ─── Refresh Token ────────────────────────────────────────────────────────
    public function refresh()
    {
        try {
            $newToken = JWTAuth::refresh(JWTAuth::getToken());
            return response()->json([
                'success' => true,
                'message' => 'Token refreshed.',
                'data'    => [
                    'token'      => $newToken,
                    'token_type' => 'bearer',
                    'expires_in' => config('jwt.ttl') * 60,
                ],
                'errors'  => null,
            ]);
        } catch (JWTException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Token cannot be refreshed.',
                'data'    => null,
                'errors'  => null,
            ], 401);
        }
    }

    // ─── Me ──────────────────────────────────────────────────────────────────
    public function me()
    {
        $user = Auth::user()->load('department');
        return response()->json([
            'success' => true,
            'message' => 'Authenticated user retrieved.',
            'data'    => $user,
            'errors'  => null,
        ]);
    }

    // ─── Forgot Password ─────────────────────────────────────────────────────
    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'data'    => null,
                'errors'  => $validator->errors(),
            ], 422);
        }

        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json([
                'success' => true,
                'message' => 'Password reset link has been sent to your email.',
                'data'    => null,
                'errors'  => null,
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Unable to send reset link.',
            'data'    => null,
            'errors'  => null,
        ], 500);
    }

    // ─── Reset Password ───────────────────────────────────────────────────────
    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => [
                'required',
                'confirmed',
                'min:8',
                'regex:/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/',
            ],
        ], [
            'password.regex' => 'Password must contain at least one uppercase letter, one number, and one special character.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'data'    => null,
                'errors'  => $validator->errors(),
            ], 422);
        }

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill([
                    'password'       => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
                ActivityLog::log('password_reset', $user->id, "User {$user->name} reset their password.");
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'success' => true,
                'message' => 'Password has been reset successfully.',
                'data'    => null,
                'errors'  => null,
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Invalid or expired reset token.',
            'data'    => null,
            'errors'  => ['token' => 'Invalid or expired.'],
        ], 400);
    }
}

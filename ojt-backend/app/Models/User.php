<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use Notifiable;

    protected $fillable = [
        'employee_id', 'name', 'email', 'password', 'role', 'department_id',
        'profile_photo', 'phone', 'is_active', 'last_login',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'is_active'  => 'boolean',
        'last_login' => 'datetime',
    ];

    // ─── JWT ─────────────────────────────────────────────────────────────────
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'role'  => $this->role,
            'name'  => $this->name,
            'email' => $this->email,
        ];
    }

    // ─── Relationships ────────────────────────────────────────────────────────
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    public function programs()
    {
        return $this->hasMany(Program::class, 'trainer_id');
    }

    public function ojtLogs()
    {
        return $this->hasMany(OjtLog::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function activityLogs()
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function assessmentResults()
    {
        return $this->hasMany(AssessmentResult::class);
    }
}

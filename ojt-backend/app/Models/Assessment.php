<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    protected $fillable = [
        'module_id', 'title', 'instructions', 'max_score',
        'pass_score', 'time_limit', 'is_active', 'created_by',
        'webcam_required', 'webcam_status',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'webcam_required' => 'boolean',
    ];

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    public function questions()
    {
        return $this->hasMany(AssessmentQuestion::class)->orderBy('order_no');
    }

    public function results()
    {
        return $this->hasMany(AssessmentResult::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function quizLocks()
    {
        return $this->hasMany(QuizLock::class);
    }
}

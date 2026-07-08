<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssessmentResult extends Model
{
    protected $fillable = [
        'assessment_id', 'user_id', 'answers', 'score',
        'is_passed', 'taken_at', 'graded_by', 'feedback',
    ];

    protected $casts = [
        'answers'   => 'array',
        'is_passed' => 'boolean',
        'taken_at'  => 'datetime',
    ];

    public function assessment()
    {
        return $this->belongsTo(Assessment::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function gradedBy()
    {
        return $this->belongsTo(User::class, 'graded_by');
    }
}

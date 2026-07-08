<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReskillTraining extends Model
{
    use HasFactory;

    protected $fillable = [
        'skill_matrix_id',
        'skill_matrix_item_id',
        'user_id',
        'program_id',
        'status',
        'assessment_score',
        'assessment_passed',
        'scheduled_at',
        'launched_at',
        'completed_at',
    ];

    protected $casts = [
        'assessment_passed' => 'boolean',
        'scheduled_at' => 'datetime',
        'launched_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function skillMatrix()
    {
        return $this->belongsTo(SkillMatrix::class);
    }

    public function skillMatrixItem()
    {
        return $this->belongsTo(SkillMatrixItem::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }
}

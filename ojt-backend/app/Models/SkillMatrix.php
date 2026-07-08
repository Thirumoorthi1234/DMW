<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SkillMatrix extends Model
{
    use HasFactory;

    protected $fillable = [
        'department_id',
        'trainer_id',
        'title',
        'description',
        'status',
        'current_reviewer_role',
        'manager_id',
        'admin_id',
        'manager_remarks',
        'admin_remarks',
        'framework_notes',
        'gap_analysis_completed_at',
        'training_scheduled_at',
        'completed_at',
    ];

    protected $casts = [
        'gap_analysis_completed_at' => 'datetime',
        'training_scheduled_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function trainer()
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function manager()
    {
        return $this->belongsTo(User::class, 'manager_id');
    }

    public function admin()
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    public function items()
    {
        return $this->hasMany(SkillMatrixItem::class);
    }

    public function reskillTrainings()
    {
        return $this->hasMany(ReskillTraining::class);
    }
}

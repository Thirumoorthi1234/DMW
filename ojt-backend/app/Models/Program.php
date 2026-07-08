<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    protected $fillable = [
        'title', 'description', 'department_id', 'trainer_id',
        'start_date', 'end_date', 'total_hours', 'is_reskill', 'skill_matrix_id', 'status',
        'approved_by', 'approved_at', 'created_by',
    ];

    protected $casts = [
        'start_date'  => 'date',
        'end_date'    => 'date',
        'approved_at' => 'datetime',
        'total_hours' => 'decimal:2',
        'is_reskill'  => 'boolean',
    ];

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function trainer()
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    public function modules()
    {
        return $this->hasMany(Module::class)->orderBy('order_no');
    }

    public function ojtLogs()
    {
        return $this->hasMany(OjtLog::class);
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function skillMatrix()
    {
        return $this->belongsTo(SkillMatrix::class);
    }
}

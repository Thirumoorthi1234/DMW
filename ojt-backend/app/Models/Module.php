<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    protected $fillable = [
        'program_id', 'title', 'description', 'objectives',
        'duration_hrs', 'order_no', 'material_url',
    ];

    protected $casts = [
        'duration_hrs' => 'decimal:2',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function sessions()
    {
        return $this->hasMany(TrainingSession::class)->orderBy('session_date');
    }

    public function assessments()
    {
        return $this->hasMany(Assessment::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrainingSession extends Model
{
    protected $table = 'training_sessions';

    protected $fillable = [
        'module_id', 'title', 'session_date', 'start_time',
        'end_time', 'venue', 'meeting_url', 'status',
    ];

    protected $casts = [
        'session_date' => 'date',
    ];

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    public function attendance()
    {
        return $this->hasMany(Attendance::class, 'session_id');
    }
}

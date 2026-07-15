<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OjtLog extends Model
{
    protected $table = 'ojt_logs';

    protected $fillable = [
        'user_id', 'program_id', 'log_date', 'log_type',
        'activities', 'learnings', 'hours_rendered', 'status',
        'reviewed_by', 'reviewed_at', 'review_remarks', 'submitted_at',
    ];

    protected $casts = [
        'log_date'       => 'date:Y-m-d',
        'reviewed_at'    => 'datetime',
        'submitted_at'   => 'datetime',
        'hours_rendered' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function reviewedBy()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enrollment extends Model
{
    protected $fillable = [
        'program_id', 'user_id', 'enrolled_at',
        'status', 'completion_pct',
    ];

    protected $casts = [
        'enrolled_at'    => 'datetime',
        'completion_pct' => 'decimal:2',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

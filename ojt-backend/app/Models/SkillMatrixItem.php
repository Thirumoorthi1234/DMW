<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SkillMatrixItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'skill_matrix_id',
        'user_id',
        'skill_category',
        'skill_name',
        'self_rating',
        'trainer_rating',
        'required_rating',
        'is_gap_flagged',
        'remarks',
    ];

    protected $casts = [
        'is_gap_flagged' => 'boolean',
    ];

    protected $appends = ['gap_score'];

    public function getGapScoreAttribute()
    {
        return $this->required_rating - $this->trainer_rating;
    }

    public function skillMatrix()
    {
        return $this->belongsTo(SkillMatrix::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphMany};

class StudentRequest extends Model
{
    protected $table = 'student_requests';

    protected $guarded = [];

    public const CATEGORIES = [
        'academic' => 'Academic matters', 'finance' => 'Fees and payments', 'hostel' => 'Hostel and accommodation',
        'programme' => 'Programmes and associations', 'welfare' => 'Health and welfare', 'ict' => 'Portal or ICT problem',
        'discipline' => 'Discipline or conduct', 'other' => 'Something else',
    ];

    public function files(): MorphMany
    {
        return $this->morphMany(StoredFile::class, 'attachable');
    }

    public function programme(): BelongsTo
    {
        return $this->belongsTo(Programme::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

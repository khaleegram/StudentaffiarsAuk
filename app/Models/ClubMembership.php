<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClubMembership extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_executive' => 'boolean', 'tenure_start' => 'date', 'tenure_end' => 'date', 'joined_at' => 'datetime', 'answers' => 'array'];
    }

    public function level(): BelongsTo
    {
        return $this->belongsTo(GroupLevel::class, 'level_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }
}

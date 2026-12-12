<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssociationMembership extends Model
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

    public function association(): BelongsTo
    {
        return $this->belongsTo(Association::class);
    }
}

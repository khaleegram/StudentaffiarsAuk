<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};

class QuranPosition extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['effective_date' => 'date'];
    }

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

<?php

namespace App\Models;

use App\Models\Concerns\IsGroup;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};

class Club extends Model
{
    use IsGroup;

    public const CATEGORIES = ['academic' => 'Academic', 'sports' => 'Sports', 'arts' => 'Arts and culture', 'tech' => 'Technology', 'community' => 'Community service', 'social' => 'Social', 'general' => 'General'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['tools' => 'array'];
    }

    public function association(): BelongsTo
    {
        return $this->belongsTo(Association::class);
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(ClubMembership::class);
    }

    public function programmes(): HasMany
    {
        return $this->hasMany(Programme::class);
    }
}

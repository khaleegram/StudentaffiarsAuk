<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{HasMany, MorphTo};

class ChatRoom extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['announcements_only' => 'boolean'];
    }

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }

    public function messages(): HasMany
    {
        return $this->hasMany(ChatMessage::class);
    }

    public function isGroup(): bool
    {
        return $this->kind === 'group';
    }

    /** What people see: a group room follows its group's current name. */
    public function title(): string
    {
        return $this->isGroup() ? ($this->groupable?->name ?? $this->name) : $this->name;
    }
}

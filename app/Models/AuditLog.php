<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class AuditLog extends Model
{
    public const UPDATED_AT = null;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['meta' => 'array'];
    }

    public static function record(string $action, ?Model $subject = null, array $meta = []): self
    {
        return static::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'meta' => $meta ?: null,
            'ip' => request()?->ip(),
        ]);
    }

    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    /** The subject, or null if its type is unknown or the record is gone (never throws). */
    public function safeSubject(): ?Model
    {
        $class = $this->subject_type ? (Relation::getMorphedModel($this->subject_type) ?? $this->subject_type) : null;

        return $class && class_exists($class) && is_subclass_of($class, Model::class) ? $class::find($this->subject_id) : null;
    }
}

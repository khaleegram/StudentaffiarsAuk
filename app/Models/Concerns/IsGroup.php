<?php

namespace App\Models\Concerns;

use App\Models\{StoredFile, User};
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Shared behaviour of associations and clubs ("groups"). Each model supplies memberships(). */
trait IsGroup
{
    public const JOIN_POLICIES = ['open' => 'Anyone can join', 'approval' => 'Leaders approve requests', 'invite' => 'By invitation only'];

    public function coordinator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'coordinator_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function kind(): string
    {
        return $this instanceof \App\Models\Club ? 'club' : 'association';
    }

    public function logoFile(): BelongsTo
    {
        return $this->belongsTo(StoredFile::class, 'logo_file_id');
    }

    public function logoUrl(): ?string
    {
        return $this->logo_file_id ? "/files/{$this->logo_file_id}" : null;
    }

    public function activeMembers()
    {
        return $this->memberships()->where('status', 'active');
    }

    public function executives()
    {
        return $this->memberships()->with('user:id,name,student_id')->where('status', 'active')->where('is_executive', true)
            ->where(fn ($q) => $q->whereNull('tenure_end')->orWhere('tenure_end', '>=', now()->toDateString()));
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}

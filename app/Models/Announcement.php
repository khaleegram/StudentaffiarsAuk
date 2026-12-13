<?php

namespace App\Models;

use App\Models\User as U;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends Model
{
    protected $guarded = [];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function programme(): BelongsTo
    {
        return $this->belongsTo(Programme::class);
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }

    public function association(): BelongsTo
    {
        return $this->belongsTo(Association::class);
    }

    public const AUDIENCE_ROLE = ['students' => 'student', 'leaders' => 'leader', 'coordinators' => 'coordinator'];

    /** Announcements this user may see. Admins see everything. */
    public function scopeVisibleTo(Builder $q, U $u): Builder
    {
        if (! $u->exists) {   // a visitor who has not signed in: only what is meant for everyone
            return $q->whereNull('programme_id')->whereNull('association_id')->whereNull('club_id')->where('audience', 'all');
        }
        if ($u->isAdmin()) {
            return $q;
        }
        $audience = ['all', array_search($u->role->value, self::AUDIENCE_ROLE, true) ?: 'all'];
        $programmeIds = Registration::where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->pluck('programme_id')
            ->merge(Programme::where('coordinator_id', $u->id)->pluck('id'));
        $assocIds = AssociationMembership::where('user_id', $u->id)->where('status', 'active')->pluck('association_id');
        $clubIds = \App\Models\ClubMembership::where('user_id', $u->id)->where('status', 'active')->pluck('club_id');

        return $q->where(fn ($w) => $w
            ->where('author_id', $u->id)
            ->orWhere(fn ($g) => $g->whereNull('programme_id')->whereNull('association_id')->whereNull('club_id')->whereIn('audience', $audience))
            ->orWhereIn('club_id', $clubIds)
            ->orWhereIn('programme_id', $programmeIds)
            ->orWhereIn('association_id', $assocIds));
    }
}

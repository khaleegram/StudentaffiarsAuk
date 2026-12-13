<?php

namespace App\Models\Concerns;

use App\Models\{GroupDetail, GroupLevel, JoinQuestion, MeetingSchedule, QuranPosition, StoredFile, User};
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphMany};

/** Shared behaviour of associations and clubs ("groups"). Each model supplies memberships(). */
trait IsGroup
{
    public const JOIN_POLICIES = ['open' => 'Anyone can join', 'invite' => 'By invitation only'];

    /** Optional add-ons a group can switch on. Leaders choose; nothing is tied to a particular club. */
    public const TOOLS = [
        'levels' => ['Levels or classes', 'Split members into levels, classes or teams, each with its own portion.'],
        'meetings' => ['Regular meetings', 'A weekly meeting time, such as every Friday after Maghrib.'],
        'attendance' => ['Attendance', 'Take attendance on a phone at each meeting.'],
        'details' => ['Key details', 'Extra information members should read, such as your method or rules.'],
        'questions' => ['Questions when joining', 'Ask students a few things when they join.'],
        'quran' => ['Quran progress', 'Follow each member through the Quran, week by week.'],
    ];

    /** The tools this group is offered: associations get all of them, a club gets those set for its kind in config/groups.php. */
    public function offeredTools(): array
    {
        $all = array_keys(static::TOOLS);
        if (! $this instanceof \App\Models\Club) {
            return $all;
        }
        $allowed = config('groups.club_tools.'.$this->category);
        if ($allowed === null) {
            return $all;
        }

        return array_values(array_filter($all, fn ($t) => in_array($t, $allowed, true) || $this->hasTool($t)));
    }

    public function hasTool(string $tool): bool
    {
        return in_array($tool, $this->tools ?? [], true);
    }

    public function levels(): MorphMany
    {
        return $this->morphMany(GroupLevel::class, 'groupable')->orderBy('position')->orderBy('id');
    }

    public function schedules(): MorphMany
    {
        return $this->morphMany(MeetingSchedule::class, 'groupable')->orderBy('position')->orderBy('id');
    }

    public function details(): MorphMany
    {
        return $this->morphMany(GroupDetail::class, 'groupable')->orderBy('position')->orderBy('id');
    }

    public function questions(): MorphMany
    {
        return $this->morphMany(JoinQuestion::class, 'groupable')->orderBy('position')->orderBy('id');
    }

    public function quranPositions(): MorphMany
    {
        return $this->morphMany(QuranPosition::class, 'groupable');
    }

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

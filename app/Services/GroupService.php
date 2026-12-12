<?php

namespace App\Services;

use App\Models\{Association, Club, User};
use App\Notifications\GenericNotification;
use Illuminate\Database\Eloquent\Model;

/** Helpers shared by the group (association and club) controllers. */
class GroupService
{
    public const POSITIONS = ['President', 'Vice President', 'General Secretary', 'Assistant Secretary', 'Treasurer', 'Financial Secretary', 'Public Relations Officer', 'Welfare Director', 'Social Director', 'Sports Director', 'Chairperson', 'Other'];

    /** URL segment => model. */
    public static function resolve(string $kind, int|string $id): Association|Club
    {
        $model = match ($kind) {
            'associations' => Association::class,
            'clubs' => Club::class,
            default => abort(404),
        };

        return $model::findOrFail($id);
    }

    public static function segment(Model $g): string
    {
        return $g instanceof Club ? 'clubs' : 'associations';
    }

    public static function url(Model $g): string
    {
        return '/groups/'.self::segment($g).'/'.$g->id;
    }

    /** Tell every current executive of a group. */
    public static function notifyExecutives(Model $g, string $title, string $body, ?string $url = null): void
    {
        $ids = $g->memberships()->where('is_executive', true)->where('status', 'active')->pluck('user_id');
        User::whereIn('id', $ids)->get()->each->notify(new GenericNotification($title, $body, $url ?? self::url($g).'/members'));
    }

    public static function notifyAdmins(string $title, string $body, string $url): void
    {
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification($title, $body, $url));
    }

    public static function memberCount(Model $g): int
    {
        return $g->memberships()->where('status', 'active')->count();
    }

    /** Make someone a current executive with a position (creating or promoting their membership). */
    public static function makeExecutive(Model $g, User $u, string $position): void
    {
        $g->memberships()->updateOrCreate(
            ['user_id' => $u->id, ...($g instanceof Association ? ['position' => $position] : [])],
            ['position' => $position, 'is_executive' => true, 'status' => 'active', 'tenure_start' => now()->toDateString(), 'tenure_end' => null, 'joined_at' => now()]
        );
        $u->refresh()->syncLeaderRole();
    }

    public static function slug(string $name, string $model): string
    {
        $base = \Illuminate\Support\Str::slug($name) ?: 'group';
        $slug = $base;
        for ($i = 2; $model::where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    /** Groups a person runs: leaders, coordinators and parent-association leaders. (Admins see them through /admin/groups.) */
    public static function managedGroups(User $u): \Illuminate\Support\Collection
    {
        $co = $u->coordinatedGroups();
        $aIds = collect($u->executiveAssociationIds())->merge($co['associations'])->unique();
        $clubs = Club::where(fn ($q) => $q->whereIn('id', collect($u->executiveClubIds())->merge($co['clubs']))->orWhereIn('association_id', $u->executiveAssociationIds()))->where('status', 'active')->get();

        return Association::whereIn('id', $aIds)->where('status', 'active')->get()->concat($clubs);
    }

    /** Active groups a student belongs to, with their membership. */
    public static function memberships(User $u): \Illuminate\Support\Collection
    {
        return $u->memberships()->where('status', 'active')->with('association')->get()->map(fn ($m) => [$m->association, $m])
            ->concat($u->clubMemberships()->where('status', 'active')->with('club')->get()->map(fn ($m) => [$m->club, $m]))
            ->filter(fn ($p) => $p[0] && $p[0]->isActive());
    }

    /** Upcoming regular meetings for the groups a person belongs to. */
    public static function upcomingMeetings(User $u, int $limit = 3): array
    {
        $rows = collect();
        foreach (self::memberships($u) as [$g, $m]) {
            if (! $g->hasTool('meetings')) {
                continue;
            }
            foreach ($g->schedules()->where('is_active', true)->get() as $s) {
                if ($s->level_id && $s->level_id !== $m->level_id) {
                    continue;
                }
                // Skip a date that has been cancelled; use the following one.
                $from = null;
                for ($i = 0; $i < 4; $i++) {
                    $d = $s->nextDate($from);
                    if (! $d) {
                        break;
                    }
                    if (! \App\Models\Meeting::where('meeting_schedule_id', $s->id)->whereDate('date', $d->toDateString())->where('status', 'cancelled')->exists()) {
                        $rows->push(['when_date' => $d, 'group' => $g->name, 'title' => $s->title, 'summary' => $s->summary(false), 'time' => $s->timeLabel(), 'approx' => $s->time_mode === 'prayer' ? $s->startsAt($d)?->format('g:i A') : null, 'venue' => $s->venue, 'url' => self::url($g)]);
                        break;
                    }
                    $from = $d->addDay();
                }
            }
        }

        return $rows->sortBy(fn ($r) => $r['when_date']->timestamp)->take($limit)->map(fn ($r) => [
            'group' => $r['group'], 'title' => $r['title'], 'url' => $r['url'], 'venue' => $r['venue'],
            'date' => $r['when_date']->toDateString(),
            'day' => $r['when_date']->isToday() ? 'Today' : ($r['when_date']->isTomorrow() ? 'Tomorrow' : $r['when_date']->format('l, j M')),
            'time' => $r['time'].($r['approx'] ? " (about {$r['approx']})" : ''),
        ])->values()->all();
    }

    /** Meetings happening today that the person can take attendance for. */
    public static function attendanceToday(User $u): array
    {
        $today = PrayerTimes::today();
        $out = [];
        foreach (self::managedGroups($u) as $g) {
            if (! $g->hasTool('attendance')) {
                continue;
            }
            foreach ($g->schedules()->where('is_active', true)->get() as $s) {
                if (! $s->meetsOn($today)) {
                    continue;
                }
                $held = \App\Models\Meeting::where('meeting_schedule_id', $s->id)->whereDate('date', $today->toDateString())->first();
                if ($held?->status === 'cancelled') {
                    continue;
                }
                $out[] = ['group' => $g->name, 'title' => $s->title, 'when' => $s->timeLabel(), 'url' => self::url($g).'/attendance?schedule='.$s->id, 'taken' => $held ? $held->attendances()->whereIn('status', ['present', 'late'])->count() : 0];
            }
        }

        return $out;
    }
}

<?php

namespace App\Services;

use App\Models\{Attendance, QuranPosition};
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

/**
 * Works out where each member is in the Quran and what they recite at the next meeting.
 *
 * A member's place is never stored as a number that can drift. It is REPLAYED from what happened:
 * where they started, any hand correction by a leader, and each meeting they were marked at.
 *   present or late  -> they recited it: move on to the next portion (unless the leader said "repeat")
 *   repeat           -> stay on the same portion
 *   absent / excused -> never moves
 * So correcting a wrong mark last week simply fixes everything after it.
 *
 * A "portion" is up to N lines of the 15-line Madinah Mushaf, ending on a verse, and stays inside one surah.
 * Lines are estimated from each page's layout (see scripts/build-quran-data.py); the leader can always set a place by hand.
 */
class QuranPlanner
{
    public const DEFAULT_LINES = 5;

    private static ?array $rows = null;      // index => [surah, ayah, page, juz, hizb quarter, est. lines]
    private static ?array $at = null;        // "surah:ayah" => index
    private static ?array $surahs = null;    // number => [verses, transliterated name, English name]

    private static function boot(): void
    {
        if (self::$rows !== null) {
            return;
        }
        self::$rows = json_decode(file_get_contents(database_path('data/quran_ayahs.json')), true);
        self::$at = [];
        foreach (self::$rows as $i => $r) {
            self::$at[$r[0].':'.$r[1]] = $i;
        }
        self::$surahs = [];
        foreach (json_decode(file_get_contents(database_path('data/quran_surahs.json')), true) as $s) {
            self::$surahs[$s[0]] = [$s[1], $s[2], $s[3]];
        }
    }

    public static function surahs(): array
    {
        self::boot();

        return self::$surahs;
    }

    public static function indexOf(int $surah, int $ayah): ?int
    {
        self::boot();

        return self::$at["$surah:$ayah"] ?? null;
    }

    public static function valid(int $surah, int $ayah): bool
    {
        return self::indexOf($surah, $ayah) !== null;
    }

    /** The verse after this one going the given way, or null at the end. Backward means An-Nas first, then Al-Falaq... (verses still read in order). */
    public static function next(int $i, string $direction): ?int
    {
        self::boot();
        [$s, $a] = self::$rows[$i];
        if ($a < self::$surahs[$s][0]) {
            return $i + 1;
        }
        if ($direction === 'backward') {
            return $s > 1 ? self::indexOf($s - 1, 1) : null;
        }

        return $i + 1 < count(self::$rows) ? $i + 1 : null;
    }

    /** Up to $target lines starting at verse $i: the end verse closest to the target, inside this surah. */
    public static function portion(int $i, float $target): array
    {
        self::boot();
        $s = self::$rows[$i][0];
        $last = self::indexOf($s, self::$surahs[$s][0]);
        $end = $i;
        $cum = self::$rows[$i][5];
        while ($end < $last) {
            $more = self::$rows[$end + 1][5];
            if (abs($cum + $more - $target) < abs($cum - $target)) {
                $end++;
                $cum += $more;
            } else {
                break;
            }
        }
        $left = 0.0;
        for ($k = $end + 1; $k <= $last; $k++) {
            $left += self::$rows[$k][5];
        }
        if ($left > 0 && $left < 0.8) {   // don't strand a one-verse crumb for next week
            $end = $last;
            $cum += $left;
        }

        return ['start' => $i, 'end' => $end, 'surah' => $s, 'from' => self::$rows[$i][1], 'to' => self::$rows[$end][1], 'lines' => round($cum, 1),
            'label' => self::label($s, self::$rows[$i][1], self::$rows[$end][1])];
    }

    public static function label(int $surah, int $from, int $to): string
    {
        self::boot();
        $name = self::$surahs[$surah][1];
        if ($from === 1 && $to === self::$surahs[$surah][0]) {
            return "{$name} (all)";
        }

        return $from === $to ? "{$name} {$from}" : "{$name} {$from}–{$to}";
    }

    /** Where a member is in a surah:verse, as a place to start. */
    public static function place(int $surah, int $ayah): string
    {
        self::boot();

        return self::$surahs[$surah][1].' '.$ayah;
    }

    /**
     * Each listed member's state as of a date (their place BEFORE that day's meeting). Without a date: right now.
     * Returns [user_id => ['tracked','finished','direction','portion','history','last','missed']].
     */
    public static function states(Model $group, iterable $userIds, ?CarbonInterface $asOf = null): array
    {
        self::boot();
        $ids = collect($userIds)->unique()->values();
        if ($ids->isEmpty()) {
            return [];
        }
        $levels = $group->levels()->pluck('quran_lines', 'id');
        $hasLevels = $group->hasTool('levels') && $levels->isNotEmpty();
        $currentLevel = $group->memberships()->whereIn('user_id', $ids)->pluck('level_id', 'user_id');
        $target = function (?int $levelId) use ($levels, $hasLevels): ?float {
            if ($levelId && $levels->has($levelId)) {
                return $levels[$levelId] ? (float) $levels[$levelId] : null;
            }

            return $hasLevels ? null : (float) self::DEFAULT_LINES;
        };

        $positions = QuranPosition::where('groupable_type', $group->getMorphClass())->where('groupable_id', $group->id)->whereIn('user_id', $ids)
            ->when($asOf, fn ($q) => $q->whereDate('effective_date', '<=', $asOf->toDateString()))->get()->groupBy('user_id');
        $attended = Attendance::query()
            ->join('meetings', 'meetings.id', '=', 'attendances.meeting_id')
            ->join('meeting_schedules', 'meeting_schedules.id', '=', 'meetings.meeting_schedule_id')
            ->where('meeting_schedules.groupable_type', $group->getMorphClass())->where('meeting_schedules.groupable_id', $group->id)
            ->where('meetings.status', 'held')->whereIn('attendances.user_id', $ids)
            ->when($asOf, fn ($q) => $q->whereDate('meetings.date', '<', $asOf->toDateString()))
            ->select('attendances.*', 'meetings.date as meeting_date')->get()->groupBy('user_id');

        $out = [];
        foreach ($ids as $uid) {
            $events = [];
            foreach ($positions[$uid] ?? [] as $p) {
                $events[] = [$p->effective_date->toDateString(), 0, $p->id, $p];
            }
            foreach ($attended[$uid] ?? [] as $a) {
                $events[] = [substr((string) $a->meeting_date, 0, 10), 1, $a->id, $a];
            }
            usort($events, fn ($x, $y) => [$x[0], $x[1], $x[2]] <=> [$y[0], $y[1], $y[2]]);

            $pos = null;
            $dir = null;
            $finished = false;
            $history = [];
            foreach ($events as [$date, $kind, , $e]) {
                if ($kind === 0) {
                    $i = self::indexOf($e->surah, $e->ayah);
                    if ($i !== null) {
                        [$pos, $dir, $finished] = [$i, $e->direction, false];
                    }

                    continue;
                }
                $lines = $target($e->level_id ?? ($currentLevel[$uid] ?? null));
                if ($pos === null || $lines === null) {
                    continue;
                }
                $p = self::portion($pos, $lines);
                $here = in_array($e->status, ['present', 'late'], true);
                $result = $here ? ($e->outcome === 'repeat' ? 'repeat' : 'passed') : $e->status;
                $history[] = ['date' => $date, 'label' => $p['label'], 'result' => $result, 'lines' => $p['lines']];
                if ($result === 'passed') {
                    $pos = self::next($p['end'], $dir);
                    $finished = $pos === null;
                }
            }

            $lines = $target($currentLevel[$uid] ?? null);
            $portion = ($pos !== null && ! $finished && $lines !== null) ? self::portion($pos, $lines) : null;
            $missed = 0;
            foreach (array_reverse($history) as $h) {
                if (in_array($h['result'], ['absent', 'excused'], true)) {
                    $missed++;
                } else {
                    break;
                }
            }
            $out[$uid] = [
                'tracked' => $dir !== null, 'finished' => $finished, 'direction' => $dir, 'portion' => $portion,
                'history' => $history, 'last' => $history ? end($history) : null, 'missed' => $missed,
            ];
        }

        return $out;
    }

    /** Record a start or a hand correction. Takes effect from today. */
    public static function setPosition(Model $group, int $userId, int $surah, int $ayah, string $direction, string $kind, ?int $by): QuranPosition
    {
        abort_unless(self::valid($surah, $ayah) && in_array($direction, ['forward', 'backward'], true), 422);

        return QuranPosition::create([
            'groupable_type' => $group->getMorphClass(), 'groupable_id' => $group->id, 'user_id' => $userId, 'kind' => $kind,
            'surah' => $surah, 'ayah' => $ayah, 'direction' => $direction, 'effective_date' => PrayerTimes::today()->toDateString(), 'set_by' => $by,
        ]);
    }
}

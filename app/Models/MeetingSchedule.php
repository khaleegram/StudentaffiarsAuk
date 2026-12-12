<?php

namespace App\Models;

use App\Services\PrayerTimes;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, MorphTo};

/** A regular meeting, e.g. "Every Friday, after Maghrib". It has no end date. */
class MeetingSchedule extends Model
{
    public const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    public const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['days' => 'array', 'is_active' => 'boolean'];
    }

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }

    public function level(): BelongsTo
    {
        return $this->belongsTo(GroupLevel::class, 'level_id');
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class);
    }

    public function meetsOn(CarbonImmutable $date): bool
    {
        return in_array($date->dayOfWeek, array_map('intval', $this->days ?? []), true);
    }

    /** "Every Friday" / "Every Tue and Thu" / "Every day". */
    public function daysLabel(): string
    {
        $d = collect($this->days ?? [])->map(fn ($x) => (int) $x)->sort()->values();
        if ($d->count() === 7) {
            return 'Every day';
        }
        if ($d->count() === 1) {
            return 'Every '.self::DAY_NAMES[$d[0]];
        }
        $names = $d->map(fn ($x) => self::DAYS[$x]);

        return 'Every '.$names->slice(0, -1)->join(', ').' and '.$names->last();
    }

    /** "after Maghrib" / "15 min after Isha" / "4:00 PM". */
    public function timeLabel(): string
    {
        if ($this->time_mode === 'prayer') {
            $p = PrayerTimes::NAMES[$this->prayer] ?? ucfirst((string) $this->prayer);

            return $this->offset_minutes ? "{$this->offset_minutes} min after {$p}" : "after {$p}";
        }

        return $this->clock_time ? CarbonImmutable::parse($this->clock_time)->format('g:i A') : '';
    }

    /** Approximate start time on a date (prayer-based times are calculated for the campus location). */
    public function startsAt(CarbonImmutable $date): ?CarbonImmutable
    {
        if ($this->time_mode === 'prayer') {
            $t = PrayerTimes::for($date)[$this->prayer] ?? null;

            return $t?->addMinutes((int) $this->offset_minutes);
        }
        if (! $this->clock_time) {
            return null;
        }
        [$h, $m] = array_map('intval', explode(':', $this->clock_time));

        return $date->setTime($h, $m);
    }

    /** The next date this meets, today included. */
    public function nextDate(?CarbonImmutable $from = null): ?CarbonImmutable
    {
        $d = ($from ?? PrayerTimes::today())->startOfDay();
        for ($i = 0; $i < 8; $i++) {
            if ($this->meetsOn($d->addDays($i))) {
                return $d->addDays($i);
            }
        }

        return null;
    }

    /** Most recent meeting day on or before a date. */
    public function previousDate(?CarbonImmutable $from = null): ?CarbonImmutable
    {
        $d = ($from ?? PrayerTimes::today())->startOfDay();
        for ($i = 0; $i < 8; $i++) {
            if ($this->meetsOn($d->subDays($i))) {
                return $d->subDays($i);
            }
        }

        return null;
    }

    /** One line for lists: "Every Friday · after Maghrib (about 6:05 PM)". */
    public function summary(bool $withApprox = true): string
    {
        $s = $this->daysLabel().' · '.$this->timeLabel();
        if ($withApprox && $this->time_mode === 'prayer' && ($next = $this->nextDate()) && ($at = $this->startsAt($next))) {
            $s .= ' (about '.$at->format('g:i A').')';
        }

        return $s;
    }
}

<?php

namespace App\Services;

use Carbon\CarbonImmutable;

/**
 * Approximate daily prayer times from the sun's position (standard astronomical method),
 * calculated locally so no outside service is needed. Mosque times may differ by a few minutes.
 */
class PrayerTimes
{
    public const NAMES = ['fajr' => 'Fajr', 'dhuhr' => 'Dhuhr', 'asr' => 'Asr', 'maghrib' => 'Maghrib', 'isha' => 'Isha'];

    public static function tz(): string
    {
        return config('prayer.timezone', 'Africa/Lagos');
    }

    public static function today(): CarbonImmutable
    {
        return CarbonImmutable::now(self::tz())->startOfDay();
    }

    /** @return array<string, CarbonImmutable> */
    public static function for(CarbonImmutable $date): array
    {
        $date = CarbonImmutable::create($date->year, $date->month, $date->day, 0, 0, 0, self::tz());
        $lat = config('prayer.latitude');
        $lng = config('prayer.longitude');
        $tzHours = $date->utcOffset() / 60;

        $jd = CarbonImmutable::create($date->year, $date->month, $date->day, 12, 0, 0, 'UTC')->getTimestamp() / 86400 + 2440587.5 - $lng / 360; // Julian day at local solar noon
        $d = $jd - 2451545.0;
        $g = self::fix(357.529 + 0.98560028 * $d);
        $q = self::fix(280.459 + 0.98564736 * $d);
        $L = self::fix($q + 1.915 * self::sin($g) + 0.020 * self::sin(2 * $g));
        $e = 23.439 - 0.00000036 * $d;
        $ra = self::fix(rad2deg(atan2(self::cos($e) * self::sin($L), self::cos($L)))) / 15;
        $decl = rad2deg(asin(self::sin($e) * self::sin($L)));
        $eqt = $q / 15 - $ra;
        $eqt -= 24 * round($eqt / 24);

        $noon = 12 + $tzHours - $lng / 15 - $eqt;
        // Hours between noon and the moment the sun is at a given altitude.
        $span = function (float $alt) use ($lat, $decl): float {
            $c = (self::sin($alt) - self::sin($lat) * self::sin($decl)) / (self::cos($lat) * self::cos($decl));

            return rad2deg(acos(max(-1, min(1, $c)))) / 15;
        };
        $asrAlt = rad2deg(atan(1 / (config('prayer.asr_factor', 1) + tan(deg2rad(abs($lat - $decl))))));

        $hours = [
            'fajr' => $noon - $span(-config('prayer.fajr_angle', 18)),
            'dhuhr' => $noon + 2 / 60,
            'asr' => $noon + $span($asrAlt),
            'maghrib' => $noon + $span(-0.833) + config('prayer.maghrib_minutes', 2) / 60,
            'isha' => $noon + $span(-config('prayer.isha_angle', 17)),
        ];

        return array_map(fn ($h) => $date->addMinutes((int) round($h * 60)), $hours);
    }

    private static function fix(float $a): float
    {
        return $a - 360 * floor($a / 360);
    }

    private static function sin(float $deg): float
    {
        return sin(deg2rad($deg));
    }

    private static function cos(float $deg): float
    {
        return cos(deg2rad($deg));
    }
}

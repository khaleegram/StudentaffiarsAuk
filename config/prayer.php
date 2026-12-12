<?php

// Used to work out approximate prayer times for meetings set "after a prayer".
// Defaults are Katsina; change them with environment variables, not code.
return [
    'latitude' => (float) env('PRAYER_LATITUDE', 12.9908),
    'longitude' => (float) env('PRAYER_LONGITUDE', 7.6018),
    'timezone' => env('PRAYER_TIMEZONE', 'Africa/Lagos'),
    'fajr_angle' => (float) env('PRAYER_FAJR_ANGLE', 18),   // Muslim World League
    'isha_angle' => (float) env('PRAYER_ISHA_ANGLE', 17),
    'asr_factor' => (int) env('PRAYER_ASR_FACTOR', 1),      // 1 = standard (Maliki/Shafi'i), 2 = Hanafi
    'maghrib_minutes' => (int) env('PRAYER_MAGHRIB_MINUTES', 2), // minutes after sunset
];

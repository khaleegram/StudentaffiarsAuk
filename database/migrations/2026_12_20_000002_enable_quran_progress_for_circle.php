<?php

use App\Models\Club;
use Illuminate\Database\Migrations\Migration;

/**
 * One-time, live site only: switch Quran progress on for the Quran Recitation Circle and give its levels a
 * starting number of lines per meeting. These are first guesses (Basic 5, Intermediate 10, Advanced about a hizb,
 * Tilawa not tracked); the leaders change them on the Levels screen.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! app()->environment('production')) {
            return;
        }
        $club = Club::where('slug', 'quran-recitation-circle')->first();
        if (! $club) {
            return;
        }
        $tools = $club->tools ?? [];
        if (! in_array('quran', $tools, true)) {
            $club->tools = [...$tools, 'quran'];
            $club->save();
        }
        $lines = ['basic' => 5, 'intermediate' => 10, 'advanced' => 150];
        foreach ($club->levels as $level) {
            $key = mb_strtolower(trim($level->name));
            if (array_key_exists($key, $lines) && $level->quran_lines === null) {
                $level->quran_lines = $lines[$key];
                $level->save();
            }
        }
    }

    public function down(): void {}
};

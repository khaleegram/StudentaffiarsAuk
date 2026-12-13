<?php

use App\Models\Club;
use Illuminate\Database\Migrations\Migration;

/**
 * The Quran Recitation Circle's page was long paragraphs. Break its seeded text into short, separate details,
 * each with its own icon. Only text that still matches what was seeded is replaced, so a leader's own edits stay.
 */
return new class extends Migration
{
    private const OLD_ABOUT = "A weekly Quran recitation circle that meets every Friday after Maghrib.\n\nMembers are grouped into levels by how much hadda (memorisation) they do each day, from Basic to Advanced, and there is a separate Tilawa group for members who focus on recitation. Choose the level that fits you when you join. Leaders can move you at any time.";

    private const OLD_WORKS = "We meet every Friday after Maghrib.\n\nPick the level that matches how much hadda you do in a day. Not sure? Choose the closest one. You can ask a leader to move you up or down at any time.\n\nAttendance is taken on the leaders' phones, so there is nothing to sign and no paper to bring.";

    public function up(): void
    {
        $club = Club::where('slug', 'quran-recitation-circle')->first();
        if (! $club) {
            return;
        }
        if ($club->description === self::OLD_ABOUT) {
            $club->description = 'A weekly Quran recitation circle. Members learn in levels, from Basic to Advanced, and a separate Tilawa group is for recitation.';
            $club->save();
        }
        $club->details()->where('title', 'Our method')->whereNull('icon')->update(['icon' => 'book']);

        $works = $club->details()->where('title', 'How the circle works')->first();
        if ($works && $works->body === self::OLD_WORKS) {
            $works->delete();
            $next = ($club->details()->max('position') ?? 0) + 1;
            foreach ([
                ['Pick your level', 'target', 'Choose the level that matches how much hadda you do in a day. Not sure? Choose the closest one.'],
                ['Move any time', 'swap', 'Ask a leader to move you up or down at any time.'],
                ['No paper', 'phone', "Attendance is taken on the leaders' phones. Nothing to sign and no paper to bring."],
            ] as $i => [$title, $icon, $body]) {
                $club->details()->create(['title' => $title, 'icon' => $icon, 'body' => $body, 'position' => $next + $i]);
            }
        }
    }

    public function down(): void {}
};

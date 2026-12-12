<?php

namespace Database\Seeders;

use App\Models\{Club, User};
use Illuminate\Database\Seeder;

/**
 * The Quran Recitation Circle: a real club, built only from the generic club tools.
 * Safe to run more than once. Leaders edit everything here from the app afterwards.
 */
class QuranCircleSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'admin')->orderBy('id')->first();

        $club = Club::firstOrCreate(['slug' => 'quran-recitation-circle'], [
            'name' => 'Quran Recitation Circle',
            'category' => 'academic',
            'status' => 'active',
            'join_policy' => 'open',
            'created_by' => $admin?->id,
            'motto' => null,
            'description' => "A weekly Quran recitation circle that meets every Friday after Maghrib.\n\nMembers are grouped into levels by how much hadda (memorisation) they do each day, from Basic to Advanced, and there is a separate Tilawa group for members who focus on recitation. Choose the level that fits you when you join. Leaders can move you at any time.",
            'meeting_info' => 'Every Friday, after Maghrib',
            'tools' => ['levels', 'meetings', 'attendance', 'details'],
            'level_label' => 'Level',
            'level_choice' => 'student',
        ]);

        if ($club->levels()->count() === 0) {
            $levels = [
                ['Basic', '5 lines of hadda a day', 'Best if you are new to hadda or want a gentle, steady pace. You learn 5 lines a day and recite what you have learnt when we meet on Friday.'],
                ['Intermediate', '10 lines of hadda a day', 'For members who are comfortable with the basics. You learn 10 lines a day and recite them when we meet on Friday.'],
                ['Advanced', '1 hizb of hadda', 'For members who memorise a full hizb. You recite it when we meet on Friday.'],
                ['Tilawa', 'Recitation (tilawa) practice', 'For members who focus on tilawa, reciting with correct pronunciation and rhythm, rather than memorising new lines.'],
            ];
            foreach ($levels as $i => [$name, $portion, $note]) {
                $club->levels()->create(['name' => $name, 'portion' => $portion, 'note' => $note, 'is_open' => true, 'position' => $i]);
            }
        }

        if ($club->schedules()->count() === 0) {
            $club->schedules()->create(['title' => 'Friday recitation', 'days' => [5], 'time_mode' => 'prayer', 'prayer' => 'maghrib', 'offset_minutes' => 0, 'is_active' => true, 'position' => 1]);
        }

        // Each block is added only if a block with that title is missing, so leaders' later edits are never overwritten.
        $blocks = [
            ['Our method', 0, 'The circle follows the Dariqatul Kamsaniya approach to hadda (memorisation), taught level by level.'],
            ['How the circle works', 1, "We meet every Friday after Maghrib.\n\nPick the level that matches how much hadda you do in a day. Not sure? Choose the closest one. You can ask a leader to move you up or down at any time.\n\nAttendance is taken on the leaders' phones, so there is nothing to sign and no paper to bring."],
        ];
        foreach ($blocks as [$title, $position, $body]) {
            if (! $club->details()->where('title', $title)->exists()) {
                $club->details()->create(['title' => $title, 'position' => $position, 'body' => $body]);
            }
        }
    }
}

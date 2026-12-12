<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\{Announcement, Association, AssociationMembership, Club, ClubMembership, Programme, Registration, User};
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo data for local development only. In production create the first admin with: php artisan app:create-admin
        if (app()->isProduction()) {
            return;
        }
        $u = [];
        foreach (Role::cases() as $role) {
            $u[$role->value] = User::updateOrCreate(['email' => "{$role->value}@example.test"], ['name' => ucfirst($role->value).' Demo', 'password' => 'password', 'role' => $role]);
        }
        $u['student']->update(['name' => 'Aisha Bello', 'student_id' => 'AUK/2024/0001']);

        $debate = Association::firstOrCreate(['slug' => 'debate-society'], ['name' => 'Debate Society', 'type' => 'cultural', 'status' => 'active', 'join_policy' => 'open', 'description' => 'Public speaking and debate. We run weekly practice rounds and an inter-university tournament every year.', 'meeting_info' => 'Wednesdays, 4pm, Lecture Hall B']);
        $sports = Association::firstOrCreate(['slug' => 'sports-association'], ['name' => 'Sports Association', 'type' => 'union', 'status' => 'active', 'join_policy' => 'open', 'description' => 'Inter-faculty sports and the umbrella for every team on campus.']);
        $football = Club::firstOrCreate(['slug' => 'football-club'], ['association_id' => $sports->id, 'name' => 'Football Club', 'category' => 'sports', 'status' => 'active', 'join_policy' => 'approval', 'description' => 'Training twice a week and weekend friendlies against other faculties.', 'created_by' => $u['leader']->id]);
        Club::firstOrCreate(['slug' => 'coding-club'], ['name' => 'Coding Club', 'category' => 'tech', 'status' => 'active', 'join_policy' => 'open', 'description' => 'An independent club for students who like to build things with code.', 'created_by' => $u['leader']->id]);
        ClubMembership::firstOrCreate(['club_id' => $football->id, 'user_id' => $u['leader']->id], ['position' => 'Captain', 'is_executive' => true, 'status' => 'active', 'tenure_start' => now()->toDateString(), 'joined_at' => now()]);
        // A club that uses the optional tools (levels, regular meetings, attendance). Built only from generic settings.
        $quran = Club::firstOrCreate(['slug' => 'quran-recitation'], ['name' => 'Quran Recitation Circle', 'category' => 'academic', 'status' => 'active', 'join_policy' => 'open', 'created_by' => $u['leader']->id,
            'description' => 'A weekly circle for reciting and memorising the Quran together, grouped by level.', 'tools' => ['levels', 'meetings', 'attendance', 'details', 'questions'], 'level_label' => 'Level', 'level_choice' => 'student']);
        if ($quran->levels()->count() === 0) {
            foreach ([['Basic', '5 lines of hadda each week', 'Ustaz Ibrahim'], ['Intermediate', '10 lines of hadda each week', 'Ustaz Ibrahim'], ['Advanced', '1 hizb each week', 'Ustaz Salisu'], ['Tilawa', 'Recitation practice (tilawa)', 'Ustaz Salisu']] as $i => [$name, $portion, $teacher]) {
                $quran->levels()->create(['name' => $name, 'portion' => $portion, 'teacher' => $teacher, 'position' => $i]);
            }
            $quran->schedules()->create(['title' => 'Friday recitation', 'days' => [5], 'time_mode' => 'prayer', 'prayer' => 'maghrib', 'offset_minutes' => 0, 'venue' => 'Central Mosque', 'position' => 1]);
            $quran->details()->create(['title' => 'Our method', 'body' => 'Leaders write here how the circle teaches hadda, so every new member knows what to expect.', 'position' => 1]);
            $quran->questions()->create(['question' => 'How much of the Quran have you memorised?', 'type' => 'choice', 'options' => ['Just starting', 'A few chapters', 'Half or more'], 'required' => true, 'position' => 1]);
        }
        ClubMembership::firstOrCreate(['club_id' => $quran->id, 'user_id' => $u['leader']->id], ['position' => 'President', 'is_executive' => true, 'status' => 'active', 'tenure_start' => now()->toDateString(), 'joined_at' => now()]);
        ClubMembership::firstOrCreate(['club_id' => $quran->id, 'user_id' => $u['student']->id], ['position' => 'member', 'status' => 'active', 'joined_at' => now(), 'level_id' => $quran->levels()->first()->id]);

        $debateMember = AssociationMembership::firstOrCreate(['association_id' => $debate->id, 'user_id' => $u['student']->id], ['position' => 'member', 'is_executive' => false, 'status' => 'active', 'joined_at' => now()]);
        AssociationMembership::firstOrCreate(['association_id' => $debate->id, 'user_id' => $u['leader']->id, 'position' => 'President'], ['is_executive' => true, 'tenure_start' => now()->toDateString()]);

        $progs = [
            ['Debate Society Weekly Meeting', 'Open to all students. Practice rounds and public speaking tips.', 'open', 0, null, 'Lecture Hall B', $debate->id, now()->addDay()->setTime(16, 0)],
            ['Coding Bootcamp', 'Four weeks of hands-on web development for beginners.', 'open', 2000_00, null, 'ICT Lab 2', null, now()->addDays(4)->setTime(10, 0)],
            ['Entrepreneurship Club Dues', 'Monthly club membership dues.', 'open', 500_00, 'monthly', 'Student Centre', null, now()->addDays(9)->setTime(14, 0)],
            ['Sports Week', 'Registration for inter-faculty sports week.', 'open', 0, null, 'Sports Complex', null, now()->addDays(15)->setTime(9, 0)],
        ];
        foreach ($progs as [$title, $desc, $status, $fee, $billing, $venue, $assoc, $starts]) {
            $p = Programme::firstOrCreate(['title' => $title], ['description' => $desc, 'status' => $status, 'fee_kobo' => $fee, 'billing_period' => $billing, 'venue' => $venue, 'association_id' => $assoc, 'coordinator_id' => $u['coordinator']->id, 'starts_at' => $starts, 'capacity' => 100]);
            if ($p->sessions()->count() === 0) {
                $p->sessions()->create(['title' => 'Session 1', 'venue' => $venue, 'starts_at' => $starts]);
            }
        }
        $debateProg = Programme::where('title', 'Debate Society Weekly Meeting')->first();
        Registration::firstOrCreate(['programme_id' => $debateProg->id, 'user_id' => $u['student']->id], ['status' => 'confirmed']);
        Registration::firstOrCreate(['programme_id' => Programme::where('title', 'Coding Bootcamp')->value('id'), 'user_id' => $u['student']->id], ['status' => 'pending_payment']);

        Announcement::firstOrCreate(['title' => 'Welcome to AUK Student Affairs'], ['author_id' => $u['admin']->id, 'body' => 'Join programmes, follow your associations and reach Student Affairs, all from this app.', 'audience' => 'all']);
    }
}

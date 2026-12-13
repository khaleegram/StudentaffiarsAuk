<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Attendance, Club, User};
use App\Services\{PrayerTimes, QuranPlanner};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuranProgressTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $r = Role::Student): User
    {
        return User::factory()->create(['role' => $r, 'student_id' => 'AUK/'.fake()->unique()->numberBetween(1000, 99999)]);
    }

    /** A club with levels, meetings every day, attendance and Quran progress. The Basic level does 5 lines. */
    private function circle(User $leader): array
    {
        $c = Club::create(['name' => 'Circle', 'slug' => 'circle', 'status' => 'active', 'join_policy' => 'open', 'category' => 'academic', 'description' => 'Weekly recitation circle for everyone.',
            'tools' => ['levels', 'meetings', 'attendance', 'quran'], 'level_label' => 'Level', 'level_choice' => 'student']);
        $c->memberships()->create(['user_id' => $leader->id, 'position' => 'President', 'is_executive' => true, 'status' => 'active']);
        $leader->syncLeaderRole();
        $basic = $c->levels()->create(['name' => 'Basic', 'is_open' => true, 'position' => 0, 'quran_lines' => 5]);
        $free = $c->levels()->create(['name' => 'Tilawa', 'is_open' => true, 'position' => 1, 'quran_lines' => null]);
        $s = $c->schedules()->create(['title' => 'Friday recitation', 'days' => [0, 1, 2, 3, 4, 5, 6], 'time_mode' => 'prayer', 'prayer' => 'maghrib', 'offset_minutes' => 0]);

        return [$c, $basic, $free, $s];
    }

    private function member(Club $c, $level, int $surah = 67, int $ayah = 1, string $dir = 'forward'): User
    {
        $u = $this->user();
        $c->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active', 'level_id' => $level->id]);
        QuranPlanner::setPosition($c, $u->id, $surah, $ayah, $dir, 'start', $u->id);
        // They joined well before the meetings these tests mark, as a real member would have.
        \App\Models\QuranPosition::where('user_id', $u->id)->update(['effective_date' => PrayerTimes::today()->subDays(10)->toDateString()]);

        return $u;
    }

    private function mark(User $leader, Club $c, $s, User $u, ?string $status, int $daysAgo): void
    {
        $date = PrayerTimes::today()->subDays($daysAgo)->toDateString();
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", ['schedule_id' => $s->id, 'date' => $date, 'marks' => [['user_id' => $u->id, 'status' => $status]]])->assertOk();
    }

    private function portionFrom(Club $c, User $u): ?int
    {
        return QuranPlanner::states($c, [$u->id])[$u->id]['portion']['from'] ?? null;
    }

    public function test_coming_moves_you_on_but_repeat_and_absence_do_not(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic, , $s] = $this->circle($leader);
        $u = $this->member($c, $basic);

        $this->assertSame(1, $this->portionFrom($c, $u), 'starts where they chose');
        $this->mark($leader, $c, $s, $u, 'present', 3);
        $moved = $this->portionFrom($c, $u);
        $this->assertGreaterThan(1, $moved, 'coming moves them on');

        $this->mark($leader, $c, $s, $u, 'repeat', 2);
        $this->assertSame($moved, $this->portionFrom($c, $u), 'repeat keeps the same portion');

        $this->mark($leader, $c, $s, $u, 'absent', 1);
        $this->assertSame($moved, $this->portionFrom($c, $u), 'absent never moves anyone');

        $this->mark($leader, $c, $s, $u, 'excused', 0);
        $this->assertSame($moved, $this->portionFrom($c, $u), 'excused never moves anyone');
        $this->assertSame(2, QuranPlanner::states($c, [$u->id])[$u->id]['missed']);
    }

    public function test_correcting_an_old_mark_puts_everyone_back_in_step(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic, , $s] = $this->circle($leader);
        $u = $this->member($c, $basic);
        $this->mark($leader, $c, $s, $u, 'present', 2);
        $this->mark($leader, $c, $s, $u, 'present', 1);
        $twice = $this->portionFrom($c, $u);

        $this->mark($leader, $c, $s, $u, 'absent', 2);      // the first mark was a mistake
        $once = $this->portionFrom($c, $u);
        $this->assertLessThan($twice, $once);
        $this->assertGreaterThan(1, $once);
    }

    public function test_repeat_is_stored_as_present_with_an_outcome_and_shows_on_the_roster(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic, , $s] = $this->circle($leader);
        $u = $this->member($c, $basic);
        $this->mark($leader, $c, $s, $u, 'repeat', 0);

        $row = Attendance::where('user_id', $u->id)->first();
        $this->assertSame('present', $row->status);
        $this->assertSame('repeat', $row->outcome);

        $res = $this->actingAs($leader)->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())])->get("/groups/clubs/{$c->id}/attendance");
        $r = collect($res->json('props.roster'))->firstWhere('id', $u->id);
        $this->assertSame('repeat', $r['status']);
        $this->assertTrue($r['quran']['tracked']);
    }

    public function test_going_backwards_starts_at_the_last_surah_and_a_level_without_lines_is_not_tracked(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic, $free] = $this->circle($leader);
        $back = $this->member($c, $basic, 114, 1, 'backward');
        $this->assertStringContainsString('Naas', QuranPlanner::states($c, [$back->id])[$back->id]['portion']['label']);
        $untracked = $this->member($c, $free);
        $this->assertNull(QuranPlanner::states($c, [$untracked->id])[$untracked->id]['portion']);
    }

    public function test_joining_a_quran_club_needs_a_starting_place(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic] = $this->circle($leader);
        $u = $this->user();

        $this->actingAs($u)->post("/groups/clubs/{$c->id}/join", ['level_id' => $basic->id])->assertSessionHasErrors('quran_surah');
        $this->assertSame(0, $c->memberships()->where('user_id', $u->id)->count());

        $this->actingAs($u)->post("/groups/clubs/{$c->id}/join", ['level_id' => $basic->id, 'quran_surah' => 67, 'quran_ayah' => 99, 'quran_direction' => 'forward'])->assertSessionHasErrors('quran_ayah');

        $this->actingAs($u)->post("/groups/clubs/{$c->id}/join", ['level_id' => $basic->id, 'quran_surah' => 67, 'quran_ayah' => 5, 'quran_direction' => 'forward'])->assertSessionHasNoErrors();
        $this->assertSame(5, $this->portionFrom($c, $u));
    }

    public function test_a_member_can_set_their_own_start_once_then_only_leaders_change_it(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic] = $this->circle($leader);
        $u = $this->user();
        $c->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active', 'level_id' => $basic->id]);

        $this->actingAs($u)->post("/groups/clubs/{$c->id}/quran/start", ['quran_surah' => 2, 'quran_ayah' => 1, 'quran_direction' => 'forward'])->assertSessionHasNoErrors();
        $this->assertSame(1, $this->portionFrom($c, $u));
        $this->actingAs($u)->post("/groups/clubs/{$c->id}/quran/start", ['quran_surah' => 67, 'quran_ayah' => 1, 'quran_direction' => 'forward']);
        $this->assertSame('Al-Baqara', QuranPlanner::states($c, [$u->id])[$u->id]['portion']['label'] ? explode(' ', QuranPlanner::states($c, [$u->id])[$u->id]['portion']['label'])[0] : null, 'the second try changed nothing');
    }

    public function test_only_leaders_open_progress_and_set_a_place(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic] = $this->circle($leader);
        $u = $this->member($c, $basic);
        $outsider = $this->user();

        $this->actingAs($leader)->get("/groups/clubs/{$c->id}/progress")->assertOk();
        $this->actingAs($u)->get("/groups/clubs/{$c->id}/progress")->assertForbidden();
        $this->actingAs($outsider)->get("/groups/clubs/{$c->id}/progress")->assertForbidden();

        $this->actingAs($u)->post("/groups/clubs/{$c->id}/progress/{$u->id}", ['surah' => 1, 'ayah' => 1, 'direction' => 'forward'])->assertForbidden();
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/progress/{$u->id}", ['surah' => 67, 'ayah' => 99, 'direction' => 'forward'])->assertSessionHasErrors('ayah');
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/progress/{$u->id}", ['surah' => 36, 'ayah' => 10, 'direction' => 'forward'])->assertSessionHasNoErrors();
        $this->assertSame(10, $this->portionFrom($c, $u));
        $this->assertSame(1, \App\Models\AuditLog::where('action', 'clubs.quran_position')->count());
    }

    public function test_levels_take_a_lines_number_only_when_it_is_sensible(): void
    {
        $leader = $this->user(Role::Leader);
        [$c] = $this->circle($leader);
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Advanced', 'quran_lines' => 150, 'is_open' => true])->assertSessionHasNoErrors();
        $this->assertSame(150, $c->levels()->where('name', 'Advanced')->value('quran_lines'));
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Bad', 'quran_lines' => 0, 'is_open' => true])->assertSessionHasErrors('quran_lines');
    }

    public function test_the_group_page_gives_a_member_their_portion_and_nobody_else(): void
    {
        $leader = $this->user(Role::Leader);
        [$c, $basic] = $this->circle($leader);
        $u = $this->member($c, $basic);
        $outsider = $this->user();
        $h = ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())];

        $mine = $this->actingAs($u)->withHeaders($h)->get("/groups/clubs/{$c->id}")->json('props.quran');
        $this->assertTrue($mine['tracked']);
        $this->assertNotEmpty($mine['portion']['label']);
        $this->assertNull($this->actingAs($outsider)->withHeaders($h)->get("/groups/clubs/{$c->id}")->json('props.quran'));
    }
}

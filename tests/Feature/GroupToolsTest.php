<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Attendance, Club, Meeting, User};
use App\Services\PrayerTimes;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GroupToolsTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $r = Role::Student): User
    {
        return User::factory()->create(['role' => $r, 'student_id' => 'AUK/'.fake()->unique()->numberBetween(1000, 99999)]);
    }

    /** A club with a leader, using every tool, meeting every day so any "today" works. */
    private function club(User $leader, ?User $coordinator = null): Club
    {
        $c = Club::create(['name' => 'Recitation', 'slug' => 'recitation', 'status' => 'active', 'join_policy' => 'open', 'category' => 'academic', 'description' => 'Weekly recitation circle for everyone.',
            'tools' => ['levels', 'meetings', 'attendance', 'details', 'questions'], 'level_label' => 'Level', 'level_choice' => 'student', 'coordinator_id' => $coordinator?->id]);
        $c->memberships()->create(['user_id' => $leader->id, 'position' => 'President', 'is_executive' => true, 'status' => 'active']);
        $leader->syncLeaderRole();

        return $c;
    }

    private function everyDay(Club $c, array $extra = []): \App\Models\MeetingSchedule
    {
        return $c->schedules()->create($extra + ['title' => 'Friday recitation', 'days' => [0, 1, 2, 3, 4, 5, 6], 'time_mode' => 'prayer', 'prayer' => 'maghrib', 'offset_minutes' => 0]);
    }

    public function test_prayer_times_are_plausible_for_katsina(): void
    {
        $t = PrayerTimes::for(CarbonImmutable::parse('2026-12-18'));
        $this->assertTrue($t['fajr']->lt($t['dhuhr']) && $t['dhuhr']->lt($t['asr']) && $t['asr']->lt($t['maghrib']) && $t['maghrib']->lt($t['isha']));
        $this->assertGreaterThanOrEqual(17 * 60 + 40, $t['maghrib']->hour * 60 + $t['maghrib']->minute);
        $this->assertLessThanOrEqual(18 * 60 + 40, $t['maghrib']->hour * 60 + $t['maghrib']->minute);
    }

    public function test_schedule_labels_read_naturally(): void
    {
        $c = $this->club($this->user(Role::Leader));
        $s = $c->schedules()->create(['title' => 'Friday recitation', 'days' => [5], 'time_mode' => 'prayer', 'prayer' => 'maghrib', 'offset_minutes' => 0]);
        $this->assertSame('Every Friday', $s->daysLabel());
        $this->assertSame('after Maghrib', $s->timeLabel());
        $s2 = $c->schedules()->create(['title' => 'x', 'days' => [2, 4], 'time_mode' => 'clock', 'clock_time' => '16:00:00']);
        $this->assertSame('Every Tue and Thu', $s2->daysLabel());
        $this->assertSame('4:00 PM', $s2->timeLabel());
    }

    public function test_leader_switches_tools_and_attendance_brings_meetings(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $c->update(['tools' => []]);

        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/tools", ['tool' => 'attendance', 'on' => true])->assertRedirect();
        $this->assertEqualsCanonicalizing(['attendance', 'meetings'], $c->fresh()->tools);
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/tools", ['tool' => 'meetings', 'on' => false]);
        $this->assertSame([], $c->fresh()->tools);
        $this->actingAs($this->user())->post("/groups/clubs/{$c->id}/tools", ['tool' => 'levels', 'on' => true])->assertForbidden();
    }

    public function test_levels_are_managed_by_leaders_and_chosen_by_students_when_joining(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Basic', 'portion' => '5 lines of hadda', 'is_open' => true])->assertRedirect();
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Advanced', 'portion' => '1 hizb', 'is_open' => true]);
        $c->questions()->create(['question' => 'Memorised so far?', 'type' => 'choice', 'options' => ['None', 'Some'], 'required' => true]);
        $basic = $c->levels()->where('name', 'Basic')->first();
        $q = $c->questions()->first();

        $student = $this->user();
        // Must choose a level and answer the required question.
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/join", [])->assertSessionHasErrors('level_id');
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/join", ['level_id' => $basic->id, 'answers' => [$q->id => 'Maybe']])->assertSessionHasErrors("answers.{$q->id}");
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/join", ['level_id' => $basic->id, 'answers' => [$q->id => 'Some']])->assertRedirect();

        $m = $c->memberships()->where('user_id', $student->id)->first();
        $this->assertSame($basic->id, $m->level_id);
        $this->assertSame('Some', $m->answers[0]['a']);

        // The student may move themselves, but only into an open level of this club.
        $adv = $c->levels()->where('name', 'Advanced')->first();
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/my-level", ['level_id' => $adv->id])->assertSessionHas('success');
        $this->assertSame($adv->id, $m->fresh()->level_id);
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Hack'])->assertForbidden();
    }

    public function test_leader_placed_levels_do_not_ask_the_student(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $c->update(['level_choice' => 'leader']);
        $c->levels()->create(['name' => 'Basic']);
        $student = $this->user();
        $this->actingAs($student)->post("/groups/clubs/{$c->id}/join", [])->assertRedirect();
        $m = $c->memberships()->where('user_id', $student->id)->first();
        $this->assertNull($m->level_id);

        $lvl = $c->levels()->first();
        $this->actingAs($leader)->put("/groups/clubs/{$c->id}/members/{$m->id}/level", ['level_id' => $lvl->id]);
        $this->assertSame($lvl->id, $m->fresh()->level_id);
    }

    public function test_attendance_marking_is_idempotent_and_limited_to_members_and_valid_dates(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $s = $this->everyDay($c);
        $a = $this->user();
        $b = $this->user();
        $outsider = $this->user();
        foreach ([$a, $b] as $u) {
            $c->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active']);
        }
        $today = PrayerTimes::today()->toDateString();
        $payload = ['schedule_id' => $s->id, 'date' => $today, 'marks' => [['user_id' => $a->id, 'status' => 'present'], ['user_id' => $b->id, 'status' => 'late'], ['user_id' => $outsider->id, 'status' => 'present']]];

        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", $payload)->assertOk();
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", $payload)->assertOk();   // the phone retried

        $meeting = Meeting::first();
        $this->assertSame(1, Meeting::count());
        $this->assertSame(2, Attendance::count(), 'duplicates and non-members are not stored');
        $this->assertSame('late', Attendance::where('user_id', $b->id)->value('status'));

        // Clearing a mark removes it.
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", ['schedule_id' => $s->id, 'date' => $today, 'marks' => [['user_id' => $a->id, 'status' => null]]])->assertOk();
        $this->assertSame(1, Attendance::count());

        // Future dates are refused; non-leaders cannot mark.
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", ['schedule_id' => $s->id, 'date' => PrayerTimes::today()->addDay()->toDateString(), 'marks' => [['user_id' => $a->id, 'status' => 'present']]])->assertStatus(422);
        $this->actingAs($a)->postJson("/groups/clubs/{$c->id}/attendance/mark", $payload)->assertForbidden();
    }

    public function test_attendance_page_lists_members_with_their_marks(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $s = $this->everyDay($c);
        $a = $this->user();
        $c->memberships()->create(['user_id' => $a->id, 'position' => 'member', 'status' => 'active']);
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/attendance/mark", ['schedule_id' => $s->id, 'date' => PrayerTimes::today()->toDateString(), 'marks' => [['user_id' => $a->id, 'status' => 'present']]]);

        $res = $this->actingAs($leader)->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())])->get("/groups/clubs/{$c->id}/attendance")->assertOk();
        $roster = collect($res->json('props.roster'));
        $this->assertSame('present', $roster->firstWhere('id', $a->id)['status']);
    }

    public function test_a_coordinator_runs_the_club_but_cannot_change_its_leaders(): void
    {
        $leader = $this->user(Role::Leader);
        $coord = $this->user(Role::Coordinator);
        $c = $this->club($leader, $coord);
        $s = $this->everyDay($c);
        $member = $this->user();
        $c->memberships()->create(['user_id' => $member->id, 'position' => 'member', 'status' => 'active']);
        $day = PrayerTimes::today()->toDateString();

        $this->actingAs($coord)->postJson("/groups/clubs/{$c->id}/attendance/mark", ['schedule_id' => $s->id, 'date' => $day, 'marks' => [['user_id' => $member->id, 'status' => 'present']]])->assertOk();
        $this->actingAs($coord)->post("/groups/clubs/{$c->id}/levels", ['name' => 'Basic'])->assertRedirect();
        $this->actingAs($coord)->get("/groups/clubs/{$c->id}/members")->assertOk();

        $this->actingAs($coord)->post("/groups/clubs/{$c->id}/members/leader", ['email' => $member->email, 'position' => 'Treasurer'])->assertForbidden();
        $this->actingAs($coord)->delete("/groups/clubs/{$c->id}/members/coordinator")->assertForbidden();
        $this->assertSame($coord->id, $c->fresh()->coordinator_id);
    }

    public function test_cancelling_a_meeting_alerts_members_and_hides_it_from_home(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $s = $this->everyDay($c);
        $member = $this->user();
        $c->memberships()->create(['user_id' => $member->id, 'position' => 'member', 'status' => 'active']);

        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/attendance/cancel", ['schedule_id' => $s->id, 'date' => PrayerTimes::today()->toDateString(), 'cancelled' => true, 'note' => 'Exam week'])->assertSessionHas('success');
        $this->assertSame('cancelled', Meeting::first()->status);
        $this->assertSame(1, $member->notifications()->count());

        $next = \App\Services\GroupService::upcomingMeetings($member);
        $this->assertNotSame('Today', $next[0]['day'] ?? null, 'the cancelled day is skipped');
    }

    public function test_students_see_their_next_meeting_and_leaders_get_the_attendance_card(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $this->everyDay($c);
        $student = $this->user();
        $c->memberships()->create(['user_id' => $student->id, 'position' => 'member', 'status' => 'active']);

        $this->assertCount(1, \App\Services\GroupService::upcomingMeetings($student));
        $today = \App\Services\GroupService::attendanceToday($leader);
        $this->assertCount(1, $today);
        $this->assertStringContainsString('/attendance?schedule=', $today[0]['url']);
        $this->assertSame([], \App\Services\GroupService::attendanceToday($student));
    }

    public function test_level_specific_meeting_only_lists_that_levels_members(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $basic = $c->levels()->create(['name' => 'Basic']);
        $adv = $c->levels()->create(['name' => 'Advanced']);
        $s = $this->everyDay($c, ['level_id' => $basic->id]);
        $inBasic = $this->user();
        $inAdv = $this->user();
        $c->memberships()->create(['user_id' => $inBasic->id, 'position' => 'member', 'status' => 'active', 'level_id' => $basic->id]);
        $c->memberships()->create(['user_id' => $inAdv->id, 'position' => 'member', 'status' => 'active', 'level_id' => $adv->id]);

        $res = $this->actingAs($leader)->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())])->get("/groups/clubs/{$c->id}/attendance?schedule={$s->id}");
        $ids = collect($res->json('props.roster'))->pluck('id');
        $this->assertTrue($ids->contains($inBasic->id));
        $this->assertFalse($ids->contains($inAdv->id));
    }

    public function test_question_validation_requires_two_choices(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        $this->actingAs($leader)->postJson("/groups/clubs/{$c->id}/questions", ['question' => 'Pick?', 'type' => 'choice', 'options' => "Only one", 'required' => true])->assertStatus(422);
        $this->actingAs($leader)->post("/groups/clubs/{$c->id}/questions", ['question' => 'Pick?', 'type' => 'choice', 'options' => "A\nB", 'required' => true])->assertRedirect();
        $this->assertSame(['A', 'B'], $c->questions()->first()->options);
    }

    public function test_print_list_separates_brothers_and_sisters_and_is_for_leaders_only(): void
    {
        $leader = $this->user(Role::Leader);
        $c = $this->club($leader);
        foreach ([['Aminu Bello', 'male'], ['Zainab Musa', 'female'], ['Fatima Yusuf', 'female'], ['Unset Person', null]] as [$n, $g]) {
            $u = $this->user();
            $u->update(['name' => $n, 'gender' => $g]);
            $c->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active']);
        }
        $url = "/groups/clubs/{$c->id}/list/print";

        $r = $this->actingAs($leader)->get($url)->assertOk();
        $html = $r->getContent();
        $this->assertStringContainsString('Brothers', $html);
        $this->assertStringContainsString('Sisters', $html);
        $this->assertStringContainsString('Gender not set', $html);
        // Brothers come before sisters, and each name appears under its own heading.
        $this->assertLessThan(strpos($html, 'Sisters</h2>'), strpos($html, 'Aminu Bello'));
        $this->assertGreaterThan(strpos($html, 'Sisters</h2>'), strpos($html, 'Fatima Yusuf'));

        $sisters = $this->actingAs($leader)->get($url.'?gender=female')->assertOk()->getContent();
        $this->assertStringContainsString('Zainab Musa', $sisters);
        $this->assertStringNotContainsString('Aminu Bello', $sisters);

        $this->actingAs($this->user())->get($url)->assertForbidden();
    }

    public function test_gender_is_required_when_creating_an_account(): void
    {
        $this->post('/register', ['name' => 'No Gender', 'email' => 'ng@x.test', 'student_id' => 'AUK/CSC/24/0002', 'password' => 'password123', 'password_confirmation' => 'password123'])->assertSessionHasErrors('gender');
    }

    public function test_registration_number_must_follow_the_auk_format_and_is_saved_in_capitals(): void
    {
        $base = ['gender' => 'male', 'name' => 'Reg Tester', 'email' => 'reg@x.test', 'password' => 'password123', 'password_confirmation' => 'password123'];
        foreach (['AUK/2024/0001', 'AU/CSC/24/0001', 'AUK/CSC/2/0001', 'AUK/CSC/24/001', 'AUKCSC240001'] as $bad) {
            $this->post('/register', $base + ['student_id' => $bad])->assertSessionHasErrors('student_id');
        }
        $this->post('/register', $base + ['student_id' => ' auk/csc/24/0001 '])->assertSessionHasNoErrors();
        $this->assertSame('AUK/CSC/24/0001', User::where('email', 'reg@x.test')->value('student_id'));
    }

    public function test_admin_can_create_a_club_under_an_association_or_on_its_own(): void
    {
        $admin = $this->user(Role::Admin);
        $assoc = \App\Models\Association::create(['name' => 'MSS', 'slug' => 'mss', 'type' => 'general', 'status' => 'active']);
        $club = ['category' => 'academic', 'description' => 'A weekly circle where members read together.', 'join_policy' => 'open'];

        $this->actingAs($admin)->post('/clubs', $club + ['name' => 'Under MSS', 'association_id' => $assoc->id])->assertRedirect();
        $this->actingAs($admin)->post('/clubs', $club + ['name' => 'On its own'])->assertRedirect();
        $this->assertSame($assoc->id, Club::where('name', 'Under MSS')->value('association_id'));
        $this->assertNull(Club::where('name', 'On its own')->value('association_id'));
    }
}

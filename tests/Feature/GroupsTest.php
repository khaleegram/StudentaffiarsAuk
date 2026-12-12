<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Association, Club, ClubMembership, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GroupsTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $r = Role::Student, ?string $email = null): User
    {
        return User::factory()->create(['role' => $r, 'email' => $email ?? fake()->unique()->safeEmail(), 'student_id' => 'AUK/'.fake()->unique()->numberBetween(1000, 9999)]);
    }

    private function assoc(User $leader): Association
    {
        $a = Association::create(['name' => 'Science Union', 'slug' => 'science-union', 'status' => 'active', 'join_policy' => 'approval', 'type' => 'union']);
        $a->memberships()->create(['user_id' => $leader->id, 'position' => 'President', 'is_executive' => true, 'status' => 'active']);
        $leader->syncLeaderRole();

        return $a;
    }

    private function clubData(array $o = []): array
    {
        return array_merge(['name' => 'Chess Club', 'category' => 'academic', 'description' => 'We play chess every Friday and welcome beginners.', 'join_policy' => 'approval'], $o);
    }

    public function test_join_request_is_approved_by_a_leader(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);
        $student = $this->user();

        $this->actingAs($student)->post("/groups/associations/{$assoc->id}/join")->assertSessionHas('success');
        $m = $assoc->memberships()->where('user_id', $student->id)->first();
        $this->assertSame('pending', $m->status);

        $this->actingAs($student)->post("/groups/associations/{$assoc->id}/members/{$m->id}/decide", ['decision' => 'approve'])->assertForbidden();
        $this->actingAs($leader)->post("/groups/associations/{$assoc->id}/members/{$m->id}/decide", ['decision' => 'approve'])->assertSessionHas('success');
        $this->assertSame('active', $m->fresh()->status);
    }

    public function test_leader_starts_a_club_under_their_association_and_becomes_its_executive(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);

        $this->actingAs($leader)->post('/clubs', $this->clubData(['association_id' => $assoc->id]))->assertRedirect();
        $club = Club::where('name', 'Chess Club')->first();
        $this->assertSame('active', $club->status);
        $this->assertSame($assoc->id, $club->association_id);
        $this->assertTrue(ClubMembership::where(['club_id' => $club->id, 'user_id' => $leader->id, 'is_executive' => true])->exists());
    }

    public function test_students_cannot_start_clubs_and_admin_creates_independent_ones(): void
    {
        $student = $this->user();
        $admin = $this->user(Role::Admin);

        $this->actingAs($student)->get('/clubs/new')->assertForbidden();
        $this->actingAs($student)->post('/clubs', $this->clubData())->assertForbidden();

        $this->actingAs($admin)->post('/clubs', $this->clubData())->assertRedirect();
        $club = Club::where('name', 'Chess Club')->first();
        $this->assertSame('active', $club->status);
        $this->assertNull($club->association_id);

        // A club leader (not an association leader) still cannot start another club.
        $founder = $this->user();
        $club->memberships()->create(['user_id' => $founder->id, 'position' => 'President', 'is_executive' => true, 'status' => 'active']);
        $founder->syncLeaderRole();
        $this->actingAs($founder)->post('/clubs', $this->clubData(['name' => 'Another Club']))->assertForbidden();
    }

    public function test_cannot_start_a_club_under_an_association_you_do_not_lead(): void
    {
        $assoc = $this->assoc($this->user(Role::Leader));
        $this->actingAs($this->user())->post('/clubs', $this->clubData(['association_id' => $assoc->id]))->assertForbidden();
    }

    public function test_a_leader_cannot_manage_a_club_they_do_not_lead(): void
    {
        $leaderA = $this->user(Role::Leader);
        $assocA = $this->assoc($leaderA);
        $this->actingAs($leaderA)->post('/clubs', $this->clubData(['association_id' => $assocA->id]));
        $club = Club::first();

        $leaderB = $this->user(Role::Leader);
        $this->actingAs($leaderB)->get("/groups/clubs/{$club->id}/members")->assertForbidden();
        $this->actingAs($leaderB)->post("/groups/clubs/{$club->id}/update", ['description' => 'Hacked description that is long enough'])->assertForbidden();
        // The parent association's leader can manage its clubs.
        $this->actingAs($leaderA)->get("/groups/clubs/{$club->id}/members")->assertOk();
    }

    public function test_leader_assigns_an_external_coordinator_and_cannot_assign_a_student(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);
        $staff = $this->user(Role::Coordinator, 'staff@example.test');
        $stud = $this->user(Role::Student, 'stud@example.test');

        $this->actingAs($leader)->post("/groups/associations/{$assoc->id}/members/coordinator", ['email' => 'stud@example.test'])->assertSessionHas('error');
        $this->actingAs($leader)->post("/groups/associations/{$assoc->id}/members/coordinator", ['email' => 'staff@example.test'])->assertSessionHas('success');
        $this->assertSame($staff->id, $assoc->fresh()->coordinator_id);
    }

    public function test_group_must_keep_at_least_one_leader(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);
        $m = $assoc->memberships()->first();

        $this->actingAs($leader)->delete("/groups/associations/{$assoc->id}/members/{$m->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('association_memberships', ['id' => $m->id]);
        $this->actingAs($leader)->delete("/groups/associations/{$assoc->id}/join")->assertSessionHas('error');
    }

    public function test_invite_only_group_rejects_join_requests(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);
        $assoc->update(['join_policy' => 'invite']);
        $this->actingAs($this->user())->post("/groups/associations/{$assoc->id}/join")->assertForbidden();
    }

    public function test_browse_shows_associations_and_clubs_together_by_default(): void
    {
        $leader = $this->user(Role::Leader);
        $assoc = $this->assoc($leader);
        $this->actingAs($leader)->post('/clubs', $this->clubData(['association_id' => $assoc->id]));
        Association::create(['name' => 'Hidden Draft Society', 'slug' => 'hidden', 'status' => 'suspended', 'type' => 'general']);
        $h = ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())];

        $names = fn ($url) => collect($this->actingAs($this->user())->withHeaders($h)->get($url)->json('props.items.data'))->map(fn ($i) => $i['kind'].':'.$i['name'])->all();
        $this->assertEqualsCanonicalizing(['associations:Science Union', 'clubs:Chess Club'], $names('/groups'));
        $this->assertSame(['associations:Science Union'], $names('/groups?tab=associations'));
        $this->assertSame(['clubs:Chess Club'], $names('/groups?tab=clubs'));
        $this->assertEqualsCanonicalizing(['clubs:Chess Club'], $names('/groups?q=chess'));
    }
}

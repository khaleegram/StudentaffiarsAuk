<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Association, AssociationMembership, Programme, Proposal, Registration, StudentRequest, User};
use App\Console\Commands\BackupDatabase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CommunicationAndFilesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['filesystems.upload_disk' => 'local']);
        Storage::fake('local');
    }

    public function test_admin_announcement_reaches_in_app_notification_centre_of_target_audience_only(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $student = User::factory()->create();
        $leader = User::factory()->create(['role' => Role::Leader]);

        $this->actingAs($admin)->post('/announcements', ['title' => 'Hostel update', 'body' => 'Details', 'audience' => 'students'])->assertRedirect('/announcements');

        $this->assertSame(1, $student->notifications()->count());
        $this->assertSame(0, $leader->notifications()->count());
        $this->actingAs($student)->get('/notifications')->assertInertia(fn ($p) => $p->has('notifications.data', 1));
        $this->actingAs($leader)->get('/announcements')->assertInertia(fn ($p) => $p->has('announcements.data', 0));
    }

    public function test_coordinator_can_only_message_their_own_programme(): void
    {
        $c = User::factory()->create(['role' => Role::Coordinator]);
        $mine = Programme::create(['title' => 'Mine', 'status' => 'open', 'coordinator_id' => $c->id]);
        $other = Programme::create(['title' => 'Other', 'status' => 'open']);
        $s = User::factory()->create();
        Registration::create(['programme_id' => $mine->id, 'user_id' => $s->id, 'status' => 'confirmed']);

        $this->actingAs($c)->post('/announcements', ['title' => 'Hi', 'body' => 'x', 'programme_id' => $other->id])->assertForbidden();
        $this->actingAs($c)->post('/announcements', ['title' => 'Hi', 'body' => 'x'])->assertForbidden();
        $this->actingAs($c)->post('/announcements', ['title' => 'Hi', 'body' => 'x', 'programme_id' => $mine->id])->assertRedirect();
        $this->assertSame(1, $s->notifications()->count());
    }

    public function test_students_cannot_post_announcements(): void
    {
        $this->actingAs(User::factory()->create())->post('/announcements', ['title' => 'x', 'body' => 'y'])->assertForbidden();
    }

    public function test_request_is_blocked_without_a_registration_number(): void
    {
        $s = User::factory()->create(['student_id' => null]);
        $this->actingAs($s)->post('/requests', ['type' => 'request', 'category' => 'academic', 'priority' => 'normal', 'subject' => 'Letter', 'body' => 'Need a letter please'])->assertSessionHasErrors('subject');
        $this->assertSame(0, StudentRequest::count());
    }

    public function test_request_flow_student_to_admin_reply(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $s = User::factory()->create(['student_id' => 'AUK/2024/0042']);

        $this->actingAs($s)->post('/requests', ['type' => 'complaint', 'category' => 'hostel', 'priority' => 'urgent', 'subject' => 'Broken fan', 'body' => 'Hall A is very hot'])->assertRedirect();
        $req = \App\Models\StudentRequest::latest('id')->first();
        $this->assertSame('AUK/2024/0042', $req->requester_reg_no);
        $this->assertSame($s->name, $req->requester_name);
        $this->assertSame('urgent', $req->priority);
        $this->assertSame('AUK/2024/0042', $s->fresh()->student_id);
        $r = StudentRequest::first();
        $this->assertSame(1, $admin->notifications()->count());

        $this->actingAs(User::factory()->create())->get("/requests/{$r->id}")->assertForbidden();
        $this->actingAs($s)->post("/requests/{$r->id}/respond", ['response' => 'x', 'status' => 'resolved'])->assertForbidden();

        $this->actingAs($admin)->post("/requests/{$r->id}/respond", ['response' => 'Fixed', 'status' => 'resolved'])->assertRedirect();
        $this->assertSame('resolved', $r->fresh()->status);
        $this->assertSame(1, $s->notifications()->count());
    }

    private function leaderWithAssociation(): array
    {
        $leader = User::factory()->create(['role' => Role::Leader]);
        $a = Association::create(['name' => 'Debate', 'slug' => 'debate']);
        AssociationMembership::create(['association_id' => $a->id, 'user_id' => $leader->id, 'position' => 'President', 'is_executive' => true]);

        return [$leader, $a];
    }

    public function test_proposal_with_private_attachment_is_access_controlled_and_approval_creates_draft_programme(): void
    {
        [$leader, $a] = $this->leaderWithAssociation();
        $admin = User::factory()->create(['role' => Role::Admin]);

        $this->actingAs($leader)->post('/proposals', [
            'group' => 'association:'.$a->id, 'title' => 'Debate Night', 'summary' => 'A night of debates',
            'document' => UploadedFile::fake()->create('plan.pdf', 100, 'application/pdf'),
        ])->assertRedirect();
        $proposal = Proposal::first();
        $file = $proposal->files()->first();
        $this->assertFalse($file->is_public);
        Storage::disk('local')->assertExists($file->path);

        $stranger = User::factory()->create(['role' => Role::Leader]);
        auth()->logout();
        $this->get("/files/{$file->id}")->assertUnauthorized();
        $this->actingAs($stranger)->get("/files/{$file->id}")->assertForbidden();
        $this->actingAs(User::factory()->create())->get("/files/{$file->id}")->assertForbidden();
        $this->actingAs($leader)->get("/files/{$file->id}")->assertOk();
        $this->actingAs($admin)->get("/files/{$file->id}")->assertOk();

        $this->actingAs($leader)->post("/proposals/{$proposal->id}/review", ['decision' => 'approved'])->assertForbidden();
        $this->actingAs($admin)->post("/proposals/{$proposal->id}/review", ['decision' => 'approved', 'review_note' => 'Go ahead'])->assertRedirect();
        $this->assertSame('approved', $proposal->fresh()->status);
        $this->assertSame('draft', Programme::where('title', 'Debate Night')->first()->status);
        $this->assertSame(1, $leader->notifications()->count());
    }

    public function test_dangerous_upload_types_are_rejected(): void
    {
        [$leader, $a] = $this->leaderWithAssociation();

        $this->actingAs($leader)->post('/proposals', ['group' => 'association:'.$a->id, 'title' => 'x', 'summary' => 'y', 'document' => UploadedFile::fake()->create('shell.php', 10, 'application/x-php')])->assertSessionHasErrors('document');
        $this->assertSame(0, Proposal::count());
    }

    public function test_banner_upload_is_public_and_resized(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);

        $this->actingAs($admin)->post('/programmes', ['title' => 'With banner', 'banner' => UploadedFile::fake()->image('b.jpg', 3000, 1500)])->assertRedirect();
        $p = Programme::first();
        $file = \App\Models\StoredFile::find($p->banner_file_id);
        $this->assertTrue($file->is_public);
        $this->assertStringStartsWith('public/', $file->path);
        $size = getimagesizefromstring(Storage::disk('local')->get($file->path));
        $this->assertLessThanOrEqual(1200, $size[0]);
        auth()->logout();
        $this->get("/files/{$file->id}")->assertOk();
    }

    public function test_admin_can_manage_roles_but_not_their_own(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $u = User::factory()->create();

        $this->actingAs($admin)->put("/admin/users/{$u->id}", ['role' => 'coordinator'])->assertRedirect();
        $this->assertSame(Role::Coordinator, $u->fresh()->role);
        $this->actingAs($admin)->put("/admin/users/{$admin->id}", ['role' => 'student'])->assertStatus(422);
        $this->assertDatabaseHas('audit_logs', ['action' => 'user.updated']);
    }

    public function test_making_someone_an_executive_promotes_them_to_leader(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $a = Association::create(['name' => 'Debate', 'slug' => 'debate']);
        $s = User::factory()->create();

        $this->actingAs($admin)->post("/admin/associations/{$a->id}/members", ['email' => $s->email, 'position' => 'President', 'is_executive' => true])->assertRedirect();
        $this->assertSame(Role::Leader, $s->fresh()->role);
        $this->assertSame([$a->id], $s->fresh()->executiveAssociationIds());
    }

    public function test_push_subscription_is_stored_per_user_and_deduplicated(): void
    {
        $s = User::factory()->create();
        $payload = ['endpoint' => 'https://push.example/abc', 'keys' => ['p256dh' => 'k', 'auth' => 'a']];

        $this->actingAs($s)->postJson('/push/subscribe', $payload)->assertOk();
        $this->actingAs($s)->postJson('/push/subscribe', $payload)->assertOk();
        $this->assertSame(1, $s->pushSubscriptions()->count());
        $this->actingAs($s)->postJson('/push/unsubscribe', ['endpoint' => $payload['endpoint']])->assertOk();
        $this->assertSame(0, $s->pushSubscriptions()->count());
    }

    public function test_backup_encryption_round_trips_and_rejects_wrong_key(): void
    {
        $secret = str_repeat('k', 40);
        $blob = BackupDatabase::encrypt(gzencode('SELECT 1;'), $secret);

        $this->assertSame('SELECT 1;', gzdecode(BackupDatabase::decrypt($blob, $secret)));
        $this->assertFalse(BackupDatabase::decrypt($blob, str_repeat('x', 40)));
        $this->assertStringNotContainsString('SELECT', $blob);
    }

    public function test_registration_and_login_create_students_only(): void
    {
        $this->post('/register', ['gender' => 'female', 'name' => 'New', 'email' => 'n@x.test', 'password' => 'password123', 'password_confirmation' => 'password123', 'role' => 'admin', 'student_id' => 'auk/csc/24/0001'])->assertRedirect('/dashboard');
        $this->assertSame(Role::Student, User::where('email', 'n@x.test')->first()->role);
    }
}

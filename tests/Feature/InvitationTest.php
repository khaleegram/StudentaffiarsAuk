<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Mail\InvitationMail;
use App\Models\{Association, Invitation, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class InvitationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_invites_and_invitee_creates_account_as_executive(): void
    {
        Mail::fake();
        $admin = User::factory()->create(['role' => Role::Admin]);
        $assoc = Association::create(['name' => 'Debate Society', 'slug' => 'debate', 'description' => 'x']);

        $this->actingAs($admin)->post('/admin/invitations', ['email' => 'new@example.test', 'role' => 'leader', 'association_id' => $assoc->id, 'position' => 'President'])->assertRedirect();

        $link = null;
        Mail::assertSent(InvitationMail::class, function ($m) use (&$link) { $link = $m->link; return $m->hasTo('new@example.test'); });
        $token = basename($link);
        $this->assertDatabaseMissing('invitations', ['token_hash' => $token]); // only the hash is stored

        auth()->logout();
        $this->get("/invite/{$token}")->assertOk();
        $this->post("/invite/{$token}", ['gender' => 'male', 'name' => 'New Leader', 'password' => 'secret-pass-1', 'password_confirmation' => 'secret-pass-1'])->assertRedirect('/');

        $u = User::where('email', 'new@example.test')->first();
        $this->assertSame(Role::Leader, $u->role);
        $this->assertTrue(in_array($assoc->id, (array) $u->executiveAssociationIds()));
        $this->assertNotNull(Invitation::first()->accepted_at);

        // Link cannot be reused.
        auth()->logout();
        $this->post("/invite/{$token}", ['gender' => 'male', 'name' => 'Again', 'password' => 'secret-pass-2', 'password_confirmation' => 'secret-pass-2'])->assertStatus(410);
    }

    public function test_non_admin_cannot_invite(): void
    {
        $this->actingAs(User::factory()->create(['role' => Role::Student]))->post('/admin/invitations', ['email' => 'x@example.test', 'role' => 'admin'])->assertForbidden();
    }
}

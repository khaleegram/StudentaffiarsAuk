<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Association, ChatMessage, ChatRoom, Club, User};
use App\Services\ChatService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $r = Role::Student): User
    {
        return User::factory()->create(['role' => $r, 'email' => fake()->unique()->safeEmail(), 'student_id' => 'AUK/'.fake()->unique()->numberBetween(1000, 9999)]);
    }

    /** An association with a leader, and a club under it. */
    private function world(): array
    {
        $leader = $this->user(Role::Leader);
        $assoc = Association::create(['name' => 'MSS', 'slug' => 'mss', 'status' => 'active', 'join_policy' => 'open', 'type' => 'union']);
        $assoc->memberships()->create(['user_id' => $leader->id, 'position' => 'President', 'is_executive' => true, 'status' => 'active']);
        $club = Club::create(['name' => 'Quran Circle', 'slug' => 'quran', 'status' => 'active', 'join_policy' => 'open', 'category' => 'academic', 'association_id' => $assoc->id, 'description' => 'Weekly recitation circle for everyone.']);

        return [$leader, $assoc, $club];
    }

    private function room($group): ChatRoom
    {
        return ChatService::roomForGroup($group);
    }

    public function test_each_association_and_club_has_its_own_room_that_only_members_can_open(): void
    {
        [, $assoc, $club] = $this->world();
        $member = $this->user();
        $outsider = $this->user();
        $assoc->memberships()->create(['user_id' => $member->id, 'position' => 'member', 'status' => 'active']);

        $aRoom = $this->room($assoc);
        $cRoom = $this->room($club);
        $this->assertNotSame($aRoom->id, $cRoom->id);

        $this->actingAs($member)->get("/chat/{$aRoom->id}")->assertOk();
        $this->actingAs($member)->get("/chat/{$cRoom->id}")->assertForbidden();   // member of the association only, not the club
        $this->actingAs($outsider)->get("/chat/{$aRoom->id}")->assertForbidden();
    }

    public function test_joining_a_group_adds_its_chat_and_leaving_removes_it(): void
    {
        [, , $club] = $this->world();
        $s = $this->user();

        $this->actingAs($s)->post("/groups/clubs/{$club->id}/join");
        $room = $this->room($club);
        $this->actingAs($s)->get('/chat')->assertOk()->assertInertia(fn ($p) => $p->has('rooms', 1));
        $this->actingAs($s)->get("/chat/{$room->id}")->assertOk();

        $this->actingAs($s)->delete("/groups/clubs/{$club->id}/join");
        $this->actingAs($s)->get("/chat/{$room->id}")->assertForbidden();
        $this->actingAs($s)->get('/chat')->assertInertia(fn ($p) => $p->has('rooms', 0));
    }

    public function test_members_send_and_poll_messages(): void
    {
        [, , $club] = $this->world();
        $a = $this->user(); $b = $this->user();
        foreach ([$a, $b] as $u) {
            $club->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active']);
        }
        $room = $this->room($club);

        $this->actingAs($a)->postJson("/chat/{$room->id}/messages", ['body' => '  Salaam all  '])->assertCreated()->assertJsonPath('message.body', 'Salaam all');
        $this->actingAs($b)->getJson("/chat/{$room->id}/messages?after=0")->assertOk()->assertJsonCount(1, 'messages');
        $this->actingAs($b)->getJson("/chat/{$room->id}/messages?after=".ChatMessage::max('id'))->assertJsonCount(0, 'messages');
        $this->actingAs($a)->postJson("/chat/{$room->id}/messages", ['body' => ''])->assertStatus(422);
    }

    public function test_unread_count_clears_when_the_chat_is_opened(): void
    {
        [, , $club] = $this->world();
        $a = $this->user(); $b = $this->user();
        foreach ([$a, $b] as $u) {
            $club->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active']);
        }
        $room = $this->room($club);
        $this->actingAs($a)->postJson("/chat/{$room->id}/messages", ['body' => 'hello']);

        $chat = app(ChatService::class);
        $this->assertSame(1, $chat->unreadFor($b));
        $this->assertSame(0, $chat->unreadFor($a));
        $this->actingAs($b)->get("/chat/{$room->id}");
        $this->assertSame(0, $chat->unreadFor($b));
    }

    public function test_leaders_remove_messages_and_mute_and_announcement_only_blocks_members(): void
    {
        [$leader, $assoc, $club] = $this->world();
        $s = $this->user();
        $assoc->memberships()->create(['user_id' => $s->id, 'position' => 'member', 'status' => 'active']);
        $aRoom = $this->room($assoc);

        $m = $this->actingAs($s)->postJson("/chat/{$aRoom->id}/messages", ['body' => 'spam'])->json('message');
        $other = $this->user();
        $this->actingAs($other)->deleteJson("/chat/messages/{$m['id']}")->assertForbidden();
        $this->actingAs($leader)->deleteJson("/chat/messages/{$m['id']}")->assertOk();
        $this->assertNotNull(ChatMessage::find($m['id'])->deleted_at);
        $this->actingAs($s)->getJson("/chat/{$aRoom->id}/messages?after=0")->assertJsonPath('messages.0.removed', true)->assertJsonPath('messages.0.body', null);

        // The leader of the association also moderates the club under it.
        $cRoom = $this->room($club);
        $this->actingAs($leader)->get("/chat/{$cRoom->id}")->assertOk()->assertInertia(fn ($p) => $p->where('canModerate', true));

        $this->actingAs($s)->postJson("/chat/{$aRoom->id}/mute", ['user_id' => $s->id])->assertForbidden();
        $this->actingAs($leader)->postJson("/chat/{$aRoom->id}/mute", ['user_id' => $s->id])->assertOk();
        $this->actingAs($s)->postJson("/chat/{$aRoom->id}/messages", ['body' => 'again'])->assertForbidden();

        $this->actingAs($leader)->post("/chat/{$aRoom->id}/announcements", ['on' => true]);
        $other2 = $this->user();
        $assoc->memberships()->create(['user_id' => $other2->id, 'position' => 'member', 'status' => 'active']);
        $this->actingAs($other2)->postJson("/chat/{$aRoom->id}/messages", ['body' => 'hi'])->assertForbidden();
        $this->actingAs($leader)->postJson("/chat/{$aRoom->id}/messages", ['body' => 'Notice'])->assertCreated();
    }

    public function test_admin_makes_a_custom_chat_and_people_join_by_link(): void
    {
        $admin = $this->user(Role::Admin);
        $s = $this->user();

        $this->actingAs($s)->post('/admin/chats', ['name' => 'Hostel notices'])->assertForbidden();
        $this->actingAs($admin)->post('/admin/chats', ['name' => 'Hostel notices'])->assertSessionHas('success');
        $room = ChatRoom::where('kind', 'custom')->firstOrFail();

        $this->actingAs($s)->get("/chat/{$room->id}")->assertForbidden();
        $this->actingAs($s)->get("/chat/join/{$room->invite_token}")->assertOk()->assertInertia(fn ($p) => $p->component('Chat/Join'));
        $this->actingAs($s)->post("/chat/join/{$room->invite_token}")->assertRedirect("/chat/{$room->id}");
        $this->actingAs($s)->get("/chat/{$room->id}")->assertOk();

        $old = $room->invite_token;
        $this->actingAs($admin)->post("/admin/chats/{$room->id}/link");
        $this->actingAs($this->user())->get("/chat/join/{$old}")->assertNotFound();

        $this->actingAs($s)->delete("/chat/{$room->id}/leave");
        $this->actingAs($s)->get("/chat/{$room->id}")->assertForbidden();
    }

    public function test_inbox_pages_load_for_every_role(): void
    {
        foreach ([Role::Student, Role::Leader, Role::Coordinator, Role::Admin] as $role) {
            $this->actingAs($this->user($role))->get('/chat')->assertOk();
        }
    }
}

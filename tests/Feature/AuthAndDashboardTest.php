<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AuthAndDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login(): void
    {
        foreach (['/requests', '/requests/new', '/profile', '/notifications', '/chat', '/my-groups'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }
        $this->post('/programmes/1/register')->assertRedirect('/login');
        $this->post('/groups/clubs/1/join')->assertRedirect('/login');
    }

    public function test_visitors_can_look_around_without_an_account(): void
    {
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
        $club = \App\Models\Club::where('status', 'active')->first();
        $programme = \App\Models\Programme::where('status', 'open')->first();

        $this->get('/')->assertOk()->assertSee('Browse without an account');
        $this->get('/dashboard')->assertOk()->assertInertia(fn ($p) => $p->component('Dashboard')->where('role', 'guest')->has('open'));
        $this->get('/programmes')->assertOk()->assertInertia(fn ($p) => $p->component('Programmes/Index'));
        $this->get("/programmes/{$programme->id}")->assertOk()->assertInertia(fn ($p) => $p->component('Programmes/Show')->where('registration', null));
        $this->get('/groups')->assertOk();
        $this->get("/groups/clubs/{$club->id}")->assertOk()->assertInertia(fn ($p) => $p->component('Groups/Show')->where('mine', null)->where('canManage', false));
        $this->get('/announcements')->assertOk();
    }

    public function test_after_signing_in_a_visitor_returns_to_what_they_were_reading(): void
    {
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
        $programme = \App\Models\Programme::where('status', 'open')->first();
        $this->get("/programmes/{$programme->id}")->assertOk();
        $this->post('/login', ['email' => 'student@example.test', 'password' => 'password'])->assertRedirect(url("/programmes/{$programme->id}"));
    }

    public static function roles(): array
    {
        return array_map(fn (Role $r) => [$r], Role::cases());
    }

    #[DataProvider('roles')]
    public function test_each_role_sees_its_dashboard(Role $role): void
    {
        $user = User::factory()->create(['role' => $role, 'password' => 'password']);

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect('/dashboard');

        $this->get('/dashboard')->assertOk()
            ->assertInertia(fn ($p) => $p->component('Dashboard')->where('role', $role->value));
    }

    public function test_inactive_users_cannot_log_in(): void
    {
        $user = User::factory()->create(['password' => 'password', 'is_active' => false]);

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }
}

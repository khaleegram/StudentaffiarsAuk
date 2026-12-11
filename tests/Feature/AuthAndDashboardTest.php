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
        $this->get('/dashboard')->assertRedirect('/login');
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

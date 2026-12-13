<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HelpQrTest extends TestCase
{
    use RefreshDatabase;

    public function test_anyone_who_scans_can_read_the_help_options_without_an_account(): void
    {
        $this->get('/help')->assertOk()->assertInertia(fn ($page) => $page->component('Requests/Public'));
    }

    public function test_a_signed_in_student_who_scans_goes_straight_to_their_help_screen(): void
    {
        $this->actingAs(User::factory()->create(['role' => Role::Student]))->get('/help')->assertRedirect('/requests');
    }

    public function test_sending_a_request_still_needs_an_account(): void
    {
        $this->get('/requests/new?type=complaint')->assertRedirect('/login');
        $this->post('/requests', ['type' => 'complaint', 'subject' => 'x', 'body' => 'y'])->assertRedirect('/login');
    }

    public function test_after_scanning_and_signing_in_a_visitor_lands_on_help(): void
    {
        $student = User::factory()->create(['role' => Role::Student, 'password' => 'secret-pass-123']);
        $this->get('/help')->assertOk();
        $this->post('/login', ['email' => $student->email, 'password' => 'secret-pass-123'])->assertRedirect('/requests');
    }

    public function test_only_student_affairs_can_open_the_poster_tools(): void
    {
        $this->get('/admin/help-qr')->assertRedirect('/login');
        $this->actingAs(User::factory()->create(['role' => Role::Student]))->get('/admin/help-qr')->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => Role::Student]))->get('/admin/help-qr/poster')->assertForbidden();
    }

    public function test_admin_can_see_download_and_print_the_qr(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        config(['app.url' => 'https://studentaffairs.example.test']);

        $this->actingAs($admin)->get('/admin/help-qr')->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/HelpQr')->where('link', 'https://studentaffairs.example.test/help')->has('svg'));

        $svg = $this->actingAs($admin)->get('/admin/help-qr.svg');
        $svg->assertOk()->assertHeader('Content-Type', 'image/svg+xml');
        $this->assertStringStartsWith('<svg', $svg->getContent());

        $this->actingAs($admin)->get('/admin/help-qr/poster')->assertOk()->assertSee('Need help?', false)->assertSee('studentaffairs.example.test/help', false)->assertSee('<svg', false);
        $this->actingAs($admin)->get('/admin/help-qr/poster?size=a5')->assertOk()->assertSee('size: A5', false);
    }
}

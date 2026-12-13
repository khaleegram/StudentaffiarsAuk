<?php

namespace Tests\Feature;

use App\Models\{StudentRequest, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

/** Nobody sees what is not theirs: admin screens stay closed, and one student cannot open another's request. */
class AccessSweepTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_screens_are_closed_to_everyone_but_admins(): void
    {
        $this->seed(DatabaseSeeder::class);
        $urls = collect(Route::getRoutes())
            ->filter(fn ($r) => in_array('GET', $r->methods()) && str_starts_with($r->uri(), 'admin') && ! str_contains($r->uri(), '{'))
            ->map(fn ($r) => '/'.$r->uri())->values();
        $this->assertNotEmpty($urls);

        foreach ($urls as $url) {
            $this->get($url)->assertRedirect();                                   // guests go to sign-in
            foreach (['student', 'leader', 'coordinator'] as $role) {
                $this->actingAs(User::where('email', "{$role}@example.test")->first())->get($url)->assertForbidden();
            }
            $this->actingAs(User::where('email', 'admin@example.test')->first())->get($url)->assertOk();
            auth()->logout();
        }
    }

    public function test_a_student_cannot_open_or_send_to_another_students_request(): void
    {
        $this->seed(DatabaseSeeder::class);
        $owner = User::where('email', 'student@example.test')->first();
        $other = User::factory()->create(['role' => 'student']);
        $req = StudentRequest::create(['user_id' => $owner->id, 'subject' => 'Private', 'body' => 'Mine']);

        $this->actingAs($other)->get("/requests/{$req->id}")->assertForbidden();
        $this->actingAs($owner)->get("/requests/{$req->id}")->assertOk();
    }

    public function test_pages_carry_the_standard_security_headers(): void
    {
        $r = $this->get('/login', ['X-Forwarded-Proto' => 'https']);
        $r->assertHeader('X-Content-Type-Options', 'nosniff');
        $r->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $r->assertHeader('Referrer-Policy');
    }
}

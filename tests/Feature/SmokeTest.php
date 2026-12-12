<?php

namespace Tests\Feature;

use App\Models\{Announcement, Association, Club, Programme, Proposal, StudentRequest, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Every screen renders for the roles that may see it, and its React page file exists. */
class SmokeTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_page_renders_for_the_right_roles(): void
    {
        $this->seed(DatabaseSeeder::class);
        $u = fn ($r) => User::where('email', "{$r}@example.test")->first();
        $prog = Programme::where('title', 'Coding Bootcamp')->first();
        $assoc = Association::first();
        $student = $u('student');
        $req = StudentRequest::create(['user_id' => $student->id, 'subject' => 's', 'body' => 'b']);
        $proposal = Proposal::create(['association_id' => $assoc->id, 'submitted_by' => $u('leader')->id, 'title' => 't', 'summary' => 's']);
        $news = Announcement::first();
        $club = Club::where('slug', 'football-club')->first();
        $quran = Club::where('slug', 'quran-recitation')->first();
        $toolUrls = ["/groups/clubs/{$quran->id}/tools", "/groups/clubs/{$quran->id}/levels", "/groups/clubs/{$quran->id}/schedule", "/groups/clubs/{$quran->id}/details", "/groups/clubs/{$quran->id}/questions", "/groups/clubs/{$quran->id}/attendance"];
        $groupUrls = ['/groups', '/my-groups', "/groups/associations/{$assoc->id}", "/groups/clubs/{$club->id}", "/groups/clubs/{$quran->id}"];

        $common = ['/dashboard', '/programmes', "/programmes/{$prog->id}", '/schedule', '/announcements', "/announcements/{$news->id}", '/notifications', '/profile'];
        $matrix = [
            'student' => [...$common, ...$groupUrls, '/requests', '/requests/new', "/requests/{$req->id}"],
            'leader' => [...$common, ...$groupUrls, ...$toolUrls, '/clubs/new', "/groups/clubs/{$club->id}/edit", "/groups/clubs/{$club->id}/members", '/programmes/create', "/programmes/{$prog->id}", '/proposals', '/proposals/new', "/proposals/{$proposal->id}", '/announcements/create', '/requests/new'],
            'coordinator' => [...$common, ...$groupUrls, "/programmes/{$prog->id}/participants", "/programmes/{$prog->id}/edit", '/announcements/create'],
            'admin' => [...$common, ...$groupUrls, ...$toolUrls, '/admin/groups', "/groups/associations/{$assoc->id}/edit", "/groups/associations/{$assoc->id}/members", '/programmes/create', "/programmes/{$prog->id}/edit", "/programmes/{$prog->id}/participants", '/announcements/create', '/requests', "/requests/{$req->id}",
                '/proposals', "/proposals/{$proposal->id}", '/admin', '/admin/users', '/admin/associations', "/admin/associations/{$assoc->id}", '/admin/coordinators', '/admin/reports', '/admin/audit'],
        ];

        $h = ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())];
        foreach ($matrix as $role => $urls) {
            foreach ($urls as $url) {
                $res = $this->actingAs($u($role))->withHeaders($h)->get($url);
                $this->assertSame(200, $res->getStatusCode(), "{$role} GET {$url} returned {$res->getStatusCode()}");
                $component = $res->json('component');
                $this->assertFileExists(resource_path("js/Pages/{$component}.jsx"), "{$role} {$url}: missing page {$component}");
            }
        }

        foreach (['/login', '/register'] as $url) {
            auth()->logout();
            $this->withHeaders($h)->get($url)->assertOk();
        }
    }
}

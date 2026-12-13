<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PwaTest extends TestCase
{
    use RefreshDatabase;

    public function test_manifest_is_installable_and_its_icons_exist(): void
    {
        $m = json_decode(file_get_contents(public_path('manifest.webmanifest')), true);
        $this->assertSame('standalone', $m['display']);
        $this->assertNotEmpty($m['id']);
        $sizes = collect($m['icons'])->map(fn ($i) => $i['purpose'].$i['sizes'])->all();
        foreach (['any192x192', 'any512x512', 'maskable512x512'] as $need) {
            $this->assertContains($need, $sizes);
        }
        foreach ($m['icons'] as $i) {
            $this->assertFileExists(public_path($i['src']));
        }
        $this->assertFileExists(public_path('sw.js'));
        $this->assertFileExists(public_path('offline.html'));
        $this->assertFileExists(public_path('icons/apple-touch-icon.png'));
    }

    public function test_login_page_is_indexable_and_private_pages_are_not(): void
    {
        $this->get('/login')->assertOk()->assertSee('rel="manifest"', false)->assertSee('name="description"', false)->assertDontSee('noindex', false);
        $this->get('/forgot-password')->assertOk()->assertSee('noindex', false);
    }

    public function test_sitemap_lists_only_public_pages(): void
    {
        $r = $this->get('/sitemap.xml')->assertOk();
        $this->assertStringContainsString('application/xml', $r->headers->get('Content-Type'));
        $r->assertSee('/login', false)->assertSee('/register', false)->assertDontSee('/dashboard', false);
    }

    public function test_public_pages_are_indexable_and_leak_no_private_data(): void
    {
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
        $this->get('/')->assertOk()->assertSee('Official platform', false)->assertSee('FAQPage', false)->assertSee('index, follow', false);
        $this->get('/associations')->assertOk()->assertSee('Debate Society AUK')->assertSee('ItemList', false);
        $this->get('/associations/debate-society')->assertOk()
            ->assertSee('<title>Debate Society AUK | Student Association, Al-Qalam University Katsina</title>', false)
            ->assertSee('Debate Society Weekly Meeting')->assertSee('"@type":"Event"', false)
            ->assertDontSee('leader@example.test')->assertDontSee('Leader Demo')->assertDontSee('Coordinator Demo');
        $this->get('/associations/nope')->assertNotFound();
        $this->get('/clubs')->assertOk()->assertSee('Coding Club AUK')->assertSee('ItemList', false);
        $this->get('/clubs/coding-club')->assertOk()
            ->assertSee('<title>Coding Club AUK | Technology Club, Al-Qalam University Katsina</title>', false)
            ->assertSee('Join through Student Affairs')->assertDontSee('mailto:')->assertDontSee('Leader Demo');
        $this->get('/clubs/football-club')->assertOk()->assertSee('Sports Association');
        $this->get('/clubs/nope')->assertNotFound();
        $this->get('/sitemap.xml')->assertSee('/clubs/coding-club', false)->assertSee('/clubs</loc>', false);
        \App\Models\Club::where('slug', 'coding-club')->update(['status' => 'pending']);
        $this->get('/clubs/coding-club')->assertNotFound();
        $this->get('/sitemap.xml')->assertDontSee('/clubs/coding-club', false);
        $this->get('/sitemap.xml')->assertSee('/associations/debate-society', false);
    }

    public function test_signed_in_users_skip_the_landing_page(): void
    {
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
        $this->actingAs(\App\Models\User::where('email', 'student@example.test')->first())->get('/')->assertRedirect('/dashboard');
    }

    public function test_app_shell_paints_a_splash_and_never_a_blank_screen(): void
    {
        $html = $this->get('/login')->assertOk()->getContent();
        $this->assertStringContainsString('id="splash"', $html);            // launch screen is in the first bytes of HTML
        $this->assertStringContainsString('window.__hideSplash', $html);    // and can be dismissed once the app has rendered
        $this->assertStringContainsString('color-scheme', $html);           // no black flash on dark-mode phones
        $this->assertStringContainsString('apple-touch-startup-image', $html);
        $this->assertStringContainsString('Login', $html);                  // the page's own chunk is preloaded
        foreach (glob(public_path('splash/*.png')) as $img) {
            $this->assertGreaterThan(1000, filesize($img));
        }
        $this->assertFileExists(public_path('icons/splash-logo.png'));
        $this->assertFileExists(base_path('Caddyfile'));
        $this->assertFileExists(public_path('updating.html'));
        $this->assertStringContainsString('updating.html', file_get_contents(public_path('sw.js')));
    }
}

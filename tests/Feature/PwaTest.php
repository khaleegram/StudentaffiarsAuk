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
}

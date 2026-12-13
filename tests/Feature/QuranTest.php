<?php

namespace Tests\Feature;

use Tests\TestCase;

class QuranTest extends TestCase
{
    /** The text must be exactly Tanzil's: this fingerprint was taken from their file when the data was built. */
    public function test_the_bundled_quran_text_is_complete_and_unaltered(): void
    {
        $lines = [];
        $total = 0;
        for ($n = 1; $n <= 114; $n++) {
            $d = json_decode(file_get_contents(public_path("quran-data/$n.json")), true);
            $this->assertSame($n, $d['s']);
            foreach ($d['a'] as $i => $text) {
                $lines[] = $n.'|'.($i + 1).'|'.($i === 0 && $d['bism'] !== '' ? $d['bism'].' '.$text : $text);
                $total++;
            }
        }
        $this->assertSame(6236, $total);
        $this->assertSame('36da55e256f54f4838b6fa1c78781734346c8d9ffde52daf5a3cbfa32626a08c', hash('sha256', implode("\n", $lines)));
        $this->assertFileExists(public_path('quran-data/COPYRIGHT.txt'));
    }

    public function test_anyone_can_open_the_reader(): void
    {
        $this->get('/quran')->assertOk()->assertInertia(fn ($p) => $p->component('Quran/Reader')->where('start', null));
        $this->get('/quran?s=67&from=3&to=8')->assertOk()->assertInertia(fn ($p) => $p->where('start', ['s' => 67, 'from' => 3, 'to' => 8]));
        $this->get('/quran?s=999')->assertOk()->assertInertia(fn ($p) => $p->where('start', null));
    }

    public function test_the_tajweed_guide_is_open_to_everyone_and_only_points_at_real_verses(): void
    {
        $this->get('/quran/tajweed')->assertOk();

        // Every example in the guide must be a real verse (the guide types no Quran text of its own).
        $js = file_get_contents(base_path('resources/js/lib/tajweedGuide.js'));
        preg_match_all('/ex: \[\[([^\]]+(?:\],\s*\[[^\]]+)*)\]\]/', $js, $m);
        $pairs = [];
        foreach ($m[1] as $list) {
            foreach (explode('], [', $list) as $p) {
                [$s, $a] = array_map('intval', explode(',', $p));
                $pairs[] = [$s, $a];
            }
        }
        $this->assertNotEmpty($pairs);
        foreach ($pairs as [$s, $a]) {
            $this->assertTrue(\App\Services\QuranPlanner::valid($s, $a), "Guide example {$s}:{$a} is not a real verse");
        }
    }

    public function test_the_page_index_covers_every_verse_once_on_604_pages(): void
    {
        $pages = json_decode(file_get_contents(public_path('quran-data/pages.json')), true);
        $this->assertCount(604, $pages);
        $seen = 0;
        $expect = [1, 1];                            // verses must follow each other in order, none missing, none repeated
        foreach ($pages as [$juz, $segs]) {
            $this->assertGreaterThanOrEqual(1, $juz);
            foreach ($segs as [$s, $a1, $a2]) {
                $this->assertSame($expect, [$s, $a1], "gap or overlap at {$s}:{$a1}");
                $seen += $a2 - $a1 + 1;
                $expect = $a2 === \App\Services\QuranPlanner::surahs()[$s][0] ? [$s + 1, 1] : [$s, $a2 + 1];
            }
        }
        $this->assertSame(6236, $seen);
        $this->assertSame([[1, 1, 7]], $pages[0][1]);                     // page 1 is Al-Faatiha
        $this->assertSame([[112, 1, 4], [113, 1, 5], [114, 1, 6]], $pages[603][1]);
    }

    public function test_a_clubs_set_up_offers_only_the_tools_for_its_kind(): void
    {
        $club = fn (string $category, array $tools = []) => (new \App\Models\Club)->forceFill(['category' => $category, 'tools' => $tools]);

        $this->assertSame(['meetings', 'attendance', 'details', 'questions'], $club('tech')->offeredTools());
        // A tool already switched on stays visible, so nothing is stranded.
        $this->assertContains('levels', $club('tech', ['levels'])->offeredTools());
        $this->assertNotContains('quran', $club('tech', ['levels'])->offeredTools());
        $this->assertContains('quran', $club('academic')->offeredTools());
        $this->assertContains('quran', $club('general')->offeredTools());
    }

    public function test_every_reciter_has_a_size_estimate_and_the_offline_page_is_public(): void
    {
        foreach (config('quran.audio.reciters') as $r) {
            $this->assertGreaterThan(0, $r['size']['per_char'], $r['key']);
            $this->assertArrayHasKey('per_verse', $r['size']);
        }

        $this->get('/quran/downloads?s=67')->assertOk()
            ->assertInertia(fn ($p) => $p->component('Quran/Downloads')->where('focus', 67));
        $this->get('/quran/downloads')->assertOk()->assertInertia(fn ($p) => $p->where('focus', null));
    }

    public function test_audio_reciters_come_from_config_and_reach_the_pages(): void
    {
        $cfg = config('quran.audio');
        $this->assertNotEmpty($cfg['base']);
        $keys = array_column($cfg['reciters'], 'key');
        $this->assertCount(count($keys), array_unique($keys), 'reciter keys must be unique');
        foreach ($cfg['reciters'] as $r) {
            $this->assertNotEmpty($r['name']);
            $this->assertNotEmpty($r['folder']);
        }
        $this->assertContains('husary-teaching', $keys);
        $this->assertContains('minshawi', $keys);

        $res = $this->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request())])->get('/quran');
        $this->assertSame($cfg['reciters'][0]['folder'], $res->json('props.quranAudio.reciters.0.folder'));
    }
}

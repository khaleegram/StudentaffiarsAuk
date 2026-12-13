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
}

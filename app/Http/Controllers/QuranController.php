<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

/** The Quran reader. Open to everyone; the text itself is static files in public/quran-data. */
class QuranController extends Controller
{
    public function show(Request $request)
    {
        $page = (int) $request->query('page');
        $s = (int) $request->query('s');
        $start = match (true) {
            $page >= 1 && $page <= 604 => ['page' => $page],
            $s >= 1 && $s <= 114 => ['s' => $s, 'from' => max(1, (int) $request->query('from', 1)), 'to' => max(0, (int) $request->query('to', 0))],
            default => null,
        };

        return Inertia::render('Quran/Reader', ['start' => $start]);
    }

    /** A plain-words guide to the tajweed rules. Open to everyone; the text is in the page itself. */
    public function tajweed()
    {
        return Inertia::render('Quran/Tajweed');
    }

    /** Save whole surahs on the phone for offline listening. Open to everyone; saving happens in the browser. */
    public function downloads(Request $request)
    {
        return Inertia::render('Quran/Downloads', ['focus' => (int) $request->query('s') ?: null]);
    }
}

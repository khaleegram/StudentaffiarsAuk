<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

/** The Quran reader. Open to everyone; the text itself is static files in public/quran-data. */
class QuranController extends Controller
{
    public function show(Request $request)
    {
        $s = (int) $request->query('s');
        $start = $s >= 1 && $s <= 114 ? ['s' => $s, 'from' => max(1, (int) $request->query('from', 1)), 'to' => max(0, (int) $request->query('to', 0))] : null;

        return Inertia::render('Quran/Reader', ['start' => $start]);
    }

    /** A plain-words guide to the tajweed rules. Open to everyone; the text is in the page itself. */
    public function tajweed()
    {
        return Inertia::render('Quran/Tajweed');
    }
}

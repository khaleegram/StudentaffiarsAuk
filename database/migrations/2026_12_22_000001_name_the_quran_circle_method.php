<?php

use App\Models\Club;
use Illuminate\Database\Migrations\Migration;

/** The ustaz confirmed the method's name: al-Ṭarīqa al-Khamsīniyya (fifty recitations of each verse, every day). */
return new class extends Migration
{
    private const OLD = 'The circle follows the Dariqatul Kamsaniya approach to hadda (memorisation), taught level by level.';

    private const NEW = 'The circle follows al-Ṭarīqa al-Khamsīniyya (الطريقة الخمسينية): each verse is recited 50 times every day until it is firmly memorised, then the student moves on to the next.';

    public function up(): void
    {
        $detail = Club::where('slug', 'quran-recitation-circle')->first()?->details()->where('title', 'Our method')->first();
        // Only the seeded wording is replaced, so a leader's own edit stays.
        if ($detail && $detail->body === self::OLD) {
            $detail->update(['body' => self::NEW]);
        }
    }
};

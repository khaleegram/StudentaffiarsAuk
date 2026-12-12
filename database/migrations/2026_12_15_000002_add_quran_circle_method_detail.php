<?php

use Database\Seeders\QuranCircleSeeder;
use Illuminate\Database\Migrations\Migration;

/** Adds the "Our method" block to the live Quran Recitation Circle (the seeder only adds what is missing). */
return new class extends Migration
{
    public function up(): void
    {
        if (app()->environment('production')) {
            (new QuranCircleSeeder)->run();
        }
    }

    public function down(): void {}
};

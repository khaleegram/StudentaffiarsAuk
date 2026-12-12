<?php

use Database\Seeders\QuranCircleSeeder;
use Illuminate\Database\Migrations\Migration;

/** One-time creation of the first real club on the live site. Local and test databases get it from the seeders instead. */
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

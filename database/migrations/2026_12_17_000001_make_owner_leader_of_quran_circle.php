<?php

use App\Models\{Club, User};
use App\Services\GroupService;
use Illuminate\Database\Migrations\Migration;

/** One-time, live site only: the owner's account leads the Quran Recitation Circle (President). Their role stays admin. */
return new class extends Migration
{
    public function up(): void
    {
        if (! app()->environment('production')) {
            return;
        }
        $club = Club::where('slug', 'quran-recitation-circle')->first();
        $user = User::where('email', 'stillkhaleefah@gmail.com')->first();
        if ($club && $user) {
            GroupService::makeExecutive($club, $user, 'President');
        }
    }

    public function down(): void {}
};

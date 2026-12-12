<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('associations')->where('type', 'religious')->update(['type' => 'general']);
        DB::table('clubs')->where('category', 'religious')->update(['category' => 'general']);
    }

    public function down(): void {}
};

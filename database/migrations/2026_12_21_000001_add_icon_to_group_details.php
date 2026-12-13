<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A key from GroupDetail::ICONS: the picture shown beside the detail on the group's page.
        Schema::table('group_details', fn (Blueprint $t) => $t->string('icon', 20)->nullable()->after('title'));
    }

    public function down(): void
    {
        Schema::table('group_details', fn (Blueprint $t) => $t->dropColumn('icon'));
    }
};

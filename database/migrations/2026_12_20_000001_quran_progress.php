<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Progress through the Quran for any group that switches the "Quran progress" tool on.
 * A member's place is worked out from three things, so a corrected mark can never leave anyone out of step:
 *   - where they start (and which way they go), recorded when they join,
 *   - corrections a leader makes by hand,
 *   - their attendance: present moves them on unless the leader says "repeat"; absent never does.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendances', function (Blueprint $t) {
            $t->string('outcome', 10)->nullable();            // passed | repeat (only for present or late)
        });

        Schema::table('group_levels', function (Blueprint $t) {
            $t->unsignedSmallInteger('quran_lines')->nullable(); // lines of the Mushaf recited each meeting; empty = not tracked
        });

        Schema::create('quran_positions', function (Blueprint $t) {
            $t->id();
            $t->morphs('groupable');
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('kind', 8);                               // start | set
            $t->unsignedTinyInteger('surah');
            $t->unsignedSmallInteger('ayah');
            $t->string('direction', 8)->default('forward');      // forward: 1 to 114.  backward: from An-Nas upwards
            $t->date('effective_date');
            $t->foreignId('set_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->index(['groupable_type', 'groupable_id', 'user_id', 'effective_date'], 'quran_positions_member');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quran_positions');
        Schema::table('group_levels', fn (Blueprint $t) => $t->dropColumn('quran_lines'));
        Schema::table('attendances', fn (Blueprint $t) => $t->dropColumn('outcome'));
    }
};

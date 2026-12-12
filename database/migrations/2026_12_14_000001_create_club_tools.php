<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Optional "tools" a club or association can switch on: levels, regular meetings,
 * attendance, key details and join questions. Nothing here is specific to one club.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['associations', 'clubs'] as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->json('tools')->nullable();                           // e.g. ["levels","meetings","attendance"]
                $t->string('level_label', 30)->default('Level');         // what this group calls its levels: Level, Class, Halaqa, Team...
                $t->string('level_choice', 10)->default('student');      // student = students pick, leader = leaders place them
            });
        }

        Schema::create('group_levels', function (Blueprint $t) {
            $t->id();
            $t->morphs('groupable');
            $t->string('name', 80);
            $t->string('portion', 160)->nullable();     // e.g. "5 lines of hadda a week", "1 hizb"
            $t->string('teacher', 120)->nullable();
            $t->text('note')->nullable();
            $t->boolean('is_open')->default(true);      // students may choose it when joining
            $t->unsignedSmallInteger('position')->default(0);
            $t->timestamps();
        });

        foreach (['association_memberships', 'club_memberships'] as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->foreignId('level_id')->nullable()->constrained('group_levels')->nullOnDelete();
                $t->json('answers')->nullable();         // answers to join questions, as asked at the time
            });
        }

        Schema::create('meeting_schedules', function (Blueprint $t) {
            $t->id();
            $t->morphs('groupable');
            $t->string('title', 120);
            $t->json('days');                            // 0 = Sunday ... 6 = Saturday
            $t->string('time_mode', 10)->default('clock'); // clock | prayer
            $t->time('clock_time')->nullable();
            $t->string('prayer', 10)->nullable();        // fajr, dhuhr, asr, maghrib, isha
            $t->unsignedSmallInteger('offset_minutes')->default(0);
            $t->string('venue', 160)->nullable();
            $t->foreignId('level_id')->nullable()->constrained('group_levels')->nullOnDelete(); // null = everyone
            $t->boolean('is_active')->default(true);
            $t->unsignedSmallInteger('position')->default(0);
            $t->timestamps();
        });

        // One row per real date, created the first time attendance is taken or the date is cancelled.
        Schema::create('meetings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('meeting_schedule_id')->constrained()->cascadeOnDelete();
            $t->date('date');
            $t->string('status', 12)->default('held');  // held | cancelled
            $t->string('note', 300)->nullable();
            $t->timestamps();
            $t->unique(['meeting_schedule_id', 'date']);
        });

        Schema::create('attendances', function (Blueprint $t) {
            $t->id();
            $t->foreignId('meeting_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('level_id')->nullable()->constrained('group_levels')->nullOnDelete();
            $t->string('status', 10);                    // present | late | excused | absent
            $t->foreignId('marked_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->unique(['meeting_id', 'user_id']);
            $t->index(['user_id', 'status']);
        });

        Schema::create('group_details', function (Blueprint $t) {
            $t->id();
            $t->morphs('groupable');
            $t->string('title', 120);
            $t->text('body');
            $t->unsignedSmallInteger('position')->default(0);
            $t->timestamps();
        });

        Schema::create('join_questions', function (Blueprint $t) {
            $t->id();
            $t->morphs('groupable');
            $t->string('question', 200);
            $t->string('type', 10)->default('text');     // text | choice
            $t->json('options')->nullable();
            $t->boolean('required')->default(true);
            $t->unsignedSmallInteger('position')->default(0);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['association_memberships', 'club_memberships'] as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->dropConstrainedForeignId('level_id');
                $t->dropColumn('answers');
            });
        }
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('meetings');
        Schema::dropIfExists('meeting_schedules');
        Schema::dropIfExists('join_questions');
        Schema::dropIfExists('group_details');
        Schema::dropIfExists('group_levels');
        foreach (['associations', 'clubs'] as $table) {
            Schema::table($table, fn (Blueprint $t) => $t->dropColumn(['tools', 'level_label', 'level_choice']));
        }
    }
};

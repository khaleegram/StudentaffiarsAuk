<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('associations', function (Blueprint $t) {
            $t->string('type', 30)->default('general')->after('slug');   // union, faculty, department, religious, cultural, professional, general
            $t->string('short_name', 30)->nullable();
            $t->string('motto', 160)->nullable();
            $t->text('meeting_info')->nullable();
            $t->string('contact_email', 190)->nullable();
            $t->string('contact_phone', 30)->nullable();
            $t->unsignedSmallInteger('founded_year')->nullable();
            $t->string('status', 20)->default('active')->index();      // pending, active, suspended
            $t->string('join_policy', 20)->default('approval');          // open, approval, invite
            $t->foreignId('coordinator_id')->nullable()->constrained('users')->nullOnDelete();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('association_memberships', function (Blueprint $t) {
            $t->string('status', 20)->default('active')->after('is_executive'); // pending, active
            $t->timestamp('joined_at')->nullable();
        });

        Schema::create('clubs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('association_id')->nullable()->constrained()->nullOnDelete(); // null = independent club
            $t->string('name')->unique();
            $t->string('slug')->unique();
            $t->string('category', 30)->default('general');  // academic, sports, arts, tech, religious, community, social, general
            $t->text('description')->nullable();
            $t->string('motto', 160)->nullable();
            $t->text('meeting_info')->nullable();
            $t->string('contact_email', 190)->nullable();
            $t->string('contact_phone', 30)->nullable();
            $t->string('status', 20)->default('pending')->index();
            $t->string('join_policy', 20)->default('approval');
            $t->foreignId('coordinator_id')->nullable()->constrained('users')->nullOnDelete();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->foreignId('logo_file_id')->nullable();
            $t->timestamps();
        });

        Schema::create('club_memberships', function (Blueprint $t) {
            $t->id();
            $t->foreignId('club_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('position', 80)->default('member');
            $t->boolean('is_executive')->default(false);
            $t->string('status', 20)->default('active');
            $t->date('tenure_start')->nullable();
            $t->date('tenure_end')->nullable();
            $t->timestamp('joined_at')->nullable();
            $t->timestamps();
            $t->unique(['club_id', 'user_id']);
            $t->index(['user_id', 'is_executive']);
        });

        Schema::table('programmes', function (Blueprint $t) {
            $t->foreignId('club_id')->nullable()->after('association_id')->constrained()->nullOnDelete();
        });
        Schema::table('announcements', function (Blueprint $t) {
            $t->foreignId('club_id')->nullable()->after('association_id')->constrained()->cascadeOnDelete();
        });
        Schema::table('proposals', function (Blueprint $t) {
            $t->foreignId('association_id')->nullable()->change();
            $t->foreignId('club_id')->nullable()->after('association_id')->constrained()->cascadeOnDelete();
        });
        Schema::table('invitations', function (Blueprint $t) {
            $t->foreignId('club_id')->nullable()->after('association_id')->constrained()->nullOnDelete();
            $t->boolean('as_coordinator')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $t) {
            $t->dropConstrainedForeignId('club_id');
            $t->dropColumn('as_coordinator');
        });
        Schema::table('proposals', fn (Blueprint $t) => $t->dropConstrainedForeignId('club_id'));
        Schema::table('announcements', fn (Blueprint $t) => $t->dropConstrainedForeignId('club_id'));
        Schema::table('programmes', fn (Blueprint $t) => $t->dropConstrainedForeignId('club_id'));
        Schema::dropIfExists('club_memberships');
        Schema::dropIfExists('clubs');
        Schema::table('association_memberships', fn (Blueprint $t) => $t->dropColumn(['status', 'joined_at']));
        Schema::table('associations', function (Blueprint $t) {
            $t->dropConstrainedForeignId('created_by');
            $t->dropConstrainedForeignId('coordinator_id');
            $t->dropColumn(['type', 'short_name', 'motto', 'meeting_info', 'contact_email', 'contact_phone', 'founded_year', 'status', 'join_policy']);
        });
    }
};

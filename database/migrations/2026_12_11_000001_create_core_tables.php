<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('associations', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->string('slug')->unique();
            $t->text('description')->nullable();
            $t->foreignId('logo_file_id')->nullable();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        Schema::create('association_memberships', function (Blueprint $t) {
            $t->id();
            $t->foreignId('association_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('position', 80)->default('member');
            $t->boolean('is_executive')->default(false);
            $t->date('tenure_start')->nullable();
            $t->date('tenure_end')->nullable();
            $t->timestamps();
            $t->index(['user_id', 'is_executive']);
            $t->unique(['association_id', 'user_id', 'position']);
        });

        Schema::create('programmes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('association_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('coordinator_id')->nullable()->constrained('users')->nullOnDelete();
            $t->string('title');
            $t->text('description')->nullable();
            $t->string('venue')->nullable();
            $t->string('status', 20)->default('draft')->index(); // draft, open, closed, archived
            $t->unsignedInteger('capacity')->nullable();
            $t->unsignedInteger('fee_kobo')->default(0);
            $t->string('billing_period', 10)->nullable(); // null = one-time fee when joining; 'monthly' = recurring dues
            $t->dateTime('starts_at')->nullable();
            $t->dateTime('ends_at')->nullable();
            $t->foreignId('banner_file_id')->nullable();
            $t->timestamps();
            $t->index(['status', 'starts_at']);
        });

        Schema::create('sessions_schedule', function (Blueprint $t) {
            $t->id();
            $t->foreignId('programme_id')->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->string('venue')->nullable();
            $t->dateTime('starts_at');
            $t->dateTime('ends_at')->nullable();
            $t->text('notes')->nullable();
            $t->timestamps();
            $t->index(['programme_id', 'starts_at']);
        });

        Schema::create('registrations', function (Blueprint $t) {
            $t->id();
            $t->foreignId('programme_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('status', 20)->default('pending')->index(); // pending_payment, confirmed, cancelled
            $t->timestamps();
            $t->unique(['programme_id', 'user_id']);
        });

        Schema::create('payments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('registration_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('programme_id')->nullable()->constrained()->nullOnDelete();
            $t->string('period', 7)->nullable(); // 'YYYY-MM' for monthly dues, null for one-time fees
            $t->string('reference')->unique();
            $t->string('provider', 20)->default('paystack');
            $t->unsignedBigInteger('amount_kobo');
            $t->string('currency', 3)->default('NGN');
            $t->string('status', 20)->default('pending')->index(); // pending, success, failed
            $t->json('provider_payload')->nullable();
            $t->timestamp('verified_at')->nullable();
            $t->timestamps();
        });

        Schema::create('announcements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $t->foreignId('programme_id')->nullable()->constrained()->cascadeOnDelete();
            $t->foreignId('association_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->text('body');
            $t->string('audience', 20)->default('all'); // all, students, leaders, coordinators
            $t->timestamps();
            $t->index('created_at');
        });

        Schema::create('student_requests', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('type', 20)->default('request'); // request, complaint, feedback
            $t->string('subject');
            $t->text('body');
            $t->string('status', 20)->default('open')->index(); // open, in_review, resolved
            $t->text('response')->nullable();
            $t->foreignId('responded_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
        });

        Schema::create('proposals', function (Blueprint $t) {
            $t->id();
            $t->foreignId('association_id')->constrained()->cascadeOnDelete();
            $t->foreignId('submitted_by')->constrained('users')->cascadeOnDelete();
            $t->string('title');
            $t->text('summary');
            $t->string('status', 20)->default('submitted')->index(); // submitted, approved, rejected
            $t->text('review_note')->nullable();
            $t->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('reviewed_at')->nullable();
            $t->timestamps();
        });

        Schema::create('stored_files', function (Blueprint $t) {
            $t->id();
            $t->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $t->string('disk', 20)->default('r2');
            $t->string('path');
            $t->string('original_name');
            $t->string('mime', 100);
            $t->unsignedBigInteger('size');
            $t->boolean('is_public')->default(false);
            $t->nullableMorphs('attachable');
            $t->timestamps();
        });

        Schema::create('push_subscriptions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('endpoint_hash', 64)->unique();
            $t->text('endpoint');
            $t->string('p256dh');
            $t->string('auth');
            $t->string('user_agent')->nullable();
            $t->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('action', 80)->index();
            $t->nullableMorphs('subject');
            $t->json('meta')->nullable();
            $t->string('ip', 45)->nullable();
            $t->timestamp('created_at')->useCurrent();
        });

        // Laravel database notifications (in-app notification centre).
        Schema::create('notifications', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('type');
            $t->morphs('notifiable');
            $t->text('data');
            $t->timestamp('read_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['notifications', 'audit_logs', 'push_subscriptions', 'stored_files', 'proposals', 'student_requests', 'announcements', 'payments', 'registrations', 'sessions_schedule', 'programmes', 'association_memberships', 'associations'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};

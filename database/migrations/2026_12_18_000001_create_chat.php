<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One room per association and per club (kind 'group', membership comes from the group itself),
        // plus custom rooms Student Affairs creates and shares by link (kind 'custom', members listed below).
        Schema::create('chat_rooms', function (Blueprint $t) {
            $t->id();
            $t->string('kind', 10)->index();
            $t->nullableMorphs('groupable');
            $t->string('name', 120);
            $t->string('invite_token', 64)->nullable()->unique();
            $t->boolean('announcements_only')->default(false);
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->unique(['groupable_type', 'groupable_id']);
        });

        Schema::create('chat_room_members', function (Blueprint $t) {
            $t->foreignId('chat_room_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->timestamp('joined_at')->useCurrent();
            $t->primary(['chat_room_id', 'user_id']);
        });

        Schema::create('chat_messages', function (Blueprint $t) {
            $t->id();
            $t->foreignId('chat_room_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->text('body');
            $t->timestamp('deleted_at')->nullable();
            $t->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->index(['chat_room_id', 'id']);
        });

        Schema::create('chat_reads', function (Blueprint $t) {
            $t->foreignId('chat_room_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->unsignedBigInteger('last_message_id')->default(0);
            $t->primary(['chat_room_id', 'user_id']);
        });

        Schema::create('chat_mutes', function (Blueprint $t) {
            $t->foreignId('chat_room_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->timestamp('until');
            $t->foreignId('muted_by')->nullable()->constrained('users')->nullOnDelete();
            $t->primary(['chat_room_id', 'user_id']);
        });
    }

    public function down(): void
    {
        foreach (['chat_mutes', 'chat_reads', 'chat_messages', 'chat_room_members', 'chat_rooms'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};

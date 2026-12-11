<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_requests', function (Blueprint $t) {
            // Identity snapshot: stays correct on the record even if the profile changes later.
            $t->string('requester_name', 120)->nullable()->after('user_id');
            $t->string('requester_reg_no', 30)->nullable()->after('requester_name')->index();
            $t->string('category', 30)->default('other')->after('type');
            $t->string('priority', 10)->default('normal')->after('category');
            $t->string('contact_phone', 30)->nullable();
            $t->foreignId('programme_id')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('student_requests', function (Blueprint $t) {
            $t->dropConstrainedForeignId('programme_id');
            $t->dropColumn(['requester_name', 'requester_reg_no', 'category', 'priority', 'contact_phone']);
        });
    }
};

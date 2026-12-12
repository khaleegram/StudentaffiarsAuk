<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// Payment audit entries were written with subject_type "payment" instead of the model class,
// which made loading the activity log crash.
return new class extends Migration
{
    public function up(): void
    {
        DB::table('audit_logs')->where('subject_type', 'payment')->update(['subject_type' => App\Models\Payment::class]);
    }

    public function down(): void {}
};

<?php

use App\Models\{Association, Club};
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Joining a group no longer needs anyone's approval: groups that asked for it become open, and people who were
 * waiting are let in. On the live site the Quran Recitation Circle also moves under the MSS association.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['associations', 'clubs'] as $table) {
            DB::table($table)->where('join_policy', 'approval')->update(['join_policy' => 'open']);
        }
        foreach (['association_memberships', 'club_memberships'] as $table) {
            DB::table($table)->where('status', 'pending')->update(['status' => 'active', 'joined_at' => now()]);
        }

        if (app()->environment('production')) {
            $mss = Association::whereRaw('lower(slug) = ?', ['mss'])->orWhereRaw('lower(name) = ?', ['mss'])->first();
            $quran = Club::where('slug', 'quran-recitation-circle')->first();
            if ($mss && $quran) {
                $quran->update(['association_id' => $mss->id]);
            }
        }
    }

    public function down(): void {}
};

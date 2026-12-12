<?php

namespace Tests\Feature;

use App\Models\{AuditLog, Payment, Programme, Registration, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The admin home and activity log keep working whatever is in the audit log. */
class DashboardActivityTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_home_survives_payment_and_unknown_audit_entries(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('email', 'admin@example.test')->first();
        $student = User::where('email', 'student@example.test')->first();
        $prog = Programme::where('title', 'Coding Bootcamp')->first();
        $reg = Registration::where('user_id', $student->id)->where('programme_id', $prog->id)->first();
        $pay = Payment::create(['user_id' => $student->id, 'programme_id' => $prog->id, 'registration_id' => $reg?->id, 'reference' => 'SA-TEST1', 'amount_kobo' => 200000, 'status' => 'success']);

        // The old bad row (plain word instead of a class) and a normal payment row.
        AuditLog::create(['user_id' => $student->id, 'action' => 'payment.success', 'subject_type' => 'payment', 'subject_id' => $pay->id]);
        AuditLog::create(['user_id' => $student->id, 'action' => 'payment.success', 'subject_type' => $pay->getMorphClass(), 'subject_id' => $pay->id]);

        $this->actingAs($admin)->get('/dashboard')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->component('Dashboard')
            ->where('activity.0.title', 'Payment received')
            ->where('activity.0.sub', 'Coding Bootcamp'));
        $this->actingAs($admin)->get('/admin/audit')->assertOk();
    }

    public function test_student_home_shows_counts_and_latest_alerts(): void
    {
        $this->seed(DatabaseSeeder::class);
        $student = User::where('email', 'student@example.test')->first();
        $student->notify(new \App\Notifications\GenericNotification('Hello', 'World', '/announcements'));

        $this->actingAs($student)->get('/dashboard')->assertOk()->assertInertia(fn (Assert $p) => $p
            ->has('counts.programmes')->has('counts.requests')
            ->where('activity.0.title', 'Hello'));
    }
}

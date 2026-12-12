<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\{Association, AssociationMembership, Payment, Programme, Registration, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ProgrammeAndPaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.paystack.secret_key' => 'sk_test_secret']);
    }

    private function programme(array $o = []): Programme
    {
        return Programme::create(['title' => 'Coding Bootcamp', 'status' => 'open', 'fee_kobo' => 0, ...$o]);
    }

    public function test_student_joins_free_programme_and_is_confirmed(): void
    {
        $s = User::factory()->create();
        $p = $this->programme();

        $this->actingAs($s)->post("/programmes/{$p->id}/register")->assertSessionHas('success');
        $this->assertSame('confirmed', Registration::first()->status);
    }

    public function test_joining_twice_does_not_duplicate_and_capacity_is_enforced(): void
    {
        $p = $this->programme(['capacity' => 1]);
        [$a, $b] = User::factory()->count(2)->create();

        $this->actingAs($a)->post("/programmes/{$p->id}/register");
        $this->actingAs($a)->post("/programmes/{$p->id}/register");
        $this->actingAs($b)->post("/programmes/{$p->id}/register")->assertSessionHas('error');

        $this->assertSame(1, Registration::count());
    }

    public function test_draft_programmes_cannot_be_joined_or_seen_by_students(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['status' => 'draft']);

        $this->actingAs($s)->post("/programmes/{$p->id}/register")->assertForbidden();
        $this->actingAs($s)->get("/programmes/{$p->id}")->assertForbidden();
    }

    public function test_paid_programme_is_confirmed_only_after_server_side_verification(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['fee_kobo' => 200000]);

        $this->actingAs($s)->post("/programmes/{$p->id}/register");
        $this->assertSame('pending_payment', Registration::first()->status);

        Http::fake(['*/transaction/initialize' => Http::response(['status' => true, 'data' => ['authorization_url' => 'https://checkout.paystack.com/abc']])]);
        $this->actingAs($s)->withHeaders(['X-Inertia' => 'true'])->post("/programmes/{$p->id}/pay")->assertStatus(409)->assertHeader('X-Inertia-Location', 'https://checkout.paystack.com/abc');
        $payment = Payment::first();
        $this->assertSame('pending', $payment->status);
        $this->assertSame('pending_payment', Registration::first()->status, 'must not confirm before verification');

        Http::fake(['*/transaction/verify/*' => Http::response(['status' => true, 'data' => ['status' => 'success', 'amount' => 200000, 'currency' => 'NGN']])]);
        $this->flushHeaders();
        $this->actingAs($s)->get('/payments/callback?reference='.$payment->reference)->assertRedirect("/programmes/{$p->id}");

        $this->assertSame('success', $payment->fresh()->status);
        $this->assertSame('confirmed', Registration::first()->status);
    }

    public function test_underpayment_is_rejected(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['fee_kobo' => 200000]);
        $reg = Registration::create(['programme_id' => $p->id, 'user_id' => $s->id, 'status' => 'pending_payment']);
        $payment = Payment::create(['user_id' => $s->id, 'registration_id' => $reg->id, 'programme_id' => $p->id, 'reference' => 'SA-TEST', 'amount_kobo' => 200000]);

        Http::fake(['*/transaction/verify/*' => Http::response(['status' => true, 'data' => ['status' => 'success', 'amount' => 100, 'currency' => 'NGN']])]);
        $this->actingAs($s)->get('/payments/callback?reference=SA-TEST');

        $this->assertNotSame('success', $payment->fresh()->status);
        $this->assertSame('pending_payment', $reg->fresh()->status);
    }

    public function test_tapping_pay_again_uses_a_fresh_reference_and_an_older_attempt_still_settles(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['fee_kobo' => 10000]);
        $this->actingAs($s)->post("/programmes/{$p->id}/register");
        $sent = [];
        Http::fake(['*/transaction/initialize' => function ($r) use (&$sent) {
            $sent[] = $r['reference'];

            return Http::response(['status' => true, 'data' => ['authorization_url' => 'https://checkout.paystack.com/x']]);
        }]);

        // The student starts a payment, goes back without paying, then taps Pay again.
        $this->actingAs($s)->withHeaders(['X-Inertia' => 'true'])->post("/programmes/{$p->id}/pay")->assertStatus(409);
        $this->actingAs($s)->withHeaders(['X-Inertia' => 'true'])->post("/programmes/{$p->id}/pay")->assertStatus(409);
        $this->assertCount(2, $sent);
        $this->assertNotSame($sent[0], $sent[1], 'Paystack refuses a reference it has seen before');
        $this->assertSame(1, Payment::where('status', 'pending')->count());
        $this->assertSame('abandoned', Payment::where('reference', $sent[0])->value('status'));

        // They then pay through the FIRST checkout page. The webhook must still confirm them.
        Http::fake(['*/transaction/verify/*' => Http::response(['status' => true, 'data' => ['status' => 'success', 'amount' => 10000, 'currency' => 'NGN']])]);
        $body = json_encode(['event' => 'charge.success', 'data' => ['reference' => $sent[0]]]);
        $this->call('POST', '/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => hash_hmac('sha512', $body, 'sk_test_secret')], $body)->assertNoContent();
        $this->assertSame('confirmed', Registration::first()->status);
        $this->assertSame('success', Payment::where('reference', $sent[0])->value('status'));
    }

    public function test_checkout_can_be_limited_to_chosen_payment_channels(): void
    {
        config(['services.paystack.secret_key' => 'sk_test_secret', 'services.paystack.channels' => ['bank_transfer', 'bank']]);
        Http::fake(['*/transaction/initialize' => Http::response(['status' => true, 'data' => ['authorization_url' => 'https://checkout.paystack.com/abc']])]);
        app(\App\Services\PaystackService::class)->initialize('a@b.test', 10000, 'ref1', 'https://x.test/cb');
        Http::assertSent(fn ($r) => $r['channels'] === ['bank_transfer', 'bank']);

        config(['services.paystack.channels' => []]);
        app(\App\Services\PaystackService::class)->initialize('a@b.test', 10000, 'ref2', 'https://x.test/cb');
        Http::assertSent(fn ($r) => $r['reference'] === 'ref2' && ! isset($r['channels']));
    }

    public function test_webhook_accepts_a_signature_from_a_separate_webhook_secret(): void
    {
        config(['services.paystack.secret_key' => 'sk_test_secret', 'services.paystack.webhook_secret' => 'whsec_other']);
        $body = json_encode(['event' => 'ping', 'data' => ['reference' => 'none']]);
        $post = fn ($sig) => $this->call('POST', '/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => $sig], $body);
        $post(hash_hmac('sha512', $body, 'whsec_other'))->assertNoContent();
        $post(hash_hmac('sha512', $body, 'sk_test_secret'))->assertNoContent();
        $post(hash_hmac('sha512', $body, 'wrong'))->assertUnauthorized();
    }

    public function test_webhook_requires_valid_signature_and_is_idempotent(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['fee_kobo' => 50000]);
        $reg = Registration::create(['programme_id' => $p->id, 'user_id' => $s->id, 'status' => 'pending_payment']);
        Payment::create(['user_id' => $s->id, 'registration_id' => $reg->id, 'programme_id' => $p->id, 'reference' => 'SA-HOOK', 'amount_kobo' => 50000]);
        Http::fake(['*/transaction/verify/*' => Http::response(['status' => true, 'data' => ['status' => 'success', 'amount' => 50000, 'currency' => 'NGN']])]);

        $body = json_encode(['event' => 'charge.success', 'data' => ['reference' => 'SA-HOOK']]);
        $this->call('POST', '/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => 'bad'], $body)->assertUnauthorized();
        $this->assertSame('pending_payment', $reg->fresh()->status);

        $sig = hash_hmac('sha512', $body, 'sk_test_secret');
        for ($i = 0; $i < 2; $i++) {
            $this->call('POST', '/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => $sig], $body)->assertNoContent();
        }
        $this->assertSame('confirmed', $reg->fresh()->status);
        $this->assertSame(1, Payment::where('status', 'success')->count());
    }

    public function test_monthly_dues_appear_on_dashboard_until_paid_this_month(): void
    {
        $s = User::factory()->create();
        $p = $this->programme(['fee_kobo' => 50000, 'billing_period' => 'monthly']);
        $reg = Registration::create(['programme_id' => $p->id, 'user_id' => $s->id, 'status' => 'confirmed']);

        $this->actingAs($s)->get('/dashboard')->assertInertia(fn ($pg) => $pg->has('dues', 1));

        Payment::create(['user_id' => $s->id, 'registration_id' => $reg->id, 'programme_id' => $p->id, 'period' => now()->format('Y-m'), 'reference' => 'SA-M', 'amount_kobo' => 50000, 'status' => 'success']);
        $this->actingAs($s)->get('/dashboard')->assertInertia(fn ($pg) => $pg->has('dues', 0));
    }

    public function test_no_dues_banner_when_nothing_owed(): void
    {
        $s = User::factory()->create();
        $this->actingAs($s)->get('/dashboard')->assertInertia(fn ($pg) => $pg->has('dues', 0));
    }

    public function test_leaders_can_only_manage_their_own_associations_and_cannot_publish(): void
    {
        $leader = User::factory()->create(['role' => Role::Leader]);
        $mine = Association::create(['name' => 'Mine', 'slug' => 'mine']);
        $other = Association::create(['name' => 'Other', 'slug' => 'other']);
        AssociationMembership::create(['association_id' => $mine->id, 'user_id' => $leader->id, 'position' => 'President', 'is_executive' => true]);

        $this->actingAs($leader)->post('/programmes', ['title' => 'X', 'association_id' => $other->id])->assertForbidden();
        $this->actingAs($leader)->post('/programmes', ['title' => 'Y', 'association_id' => $mine->id, 'status' => 'open'])->assertRedirect();

        $this->assertSame('draft', Programme::where('title', 'Y')->first()->status);
    }

    public function test_coordinator_manages_only_assigned_programmes(): void
    {
        $c = User::factory()->create(['role' => Role::Coordinator]);
        $mine = $this->programme(['coordinator_id' => $c->id]);
        $other = $this->programme(['title' => 'Other']);

        $this->actingAs($c)->get("/programmes/{$mine->id}/participants")->assertOk();
        $this->actingAs($c)->get("/programmes/{$other->id}/participants")->assertForbidden();
        $this->actingAs($c)->get("/programmes/{$other->id}/edit")->assertForbidden();
    }

    public function test_students_cannot_reach_admin_or_manage_pages(): void
    {
        $s = User::factory()->create();
        foreach (['/admin', '/admin/users', '/admin/reports', '/admin/audit', '/proposals', '/programmes/create'] as $url) {
            $this->actingAs($s)->get($url)->assertForbidden();
        }
    }
}

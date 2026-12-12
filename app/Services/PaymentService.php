<?php

namespace App\Services;

use App\Models\{AuditLog, Payment, Programme, Registration, User};
use App\Notifications\GenericNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentService
{
    public function __construct(private PaystackService $paystack) {}

    /** The billing period a payment covers right now: 'YYYY-MM' for monthly dues, null for one-time fees. */
    public static function currentPeriod(Programme $p): ?string
    {
        return $p->isMonthly() ? now()->format('Y-m') : null;
    }

    /** Create (or reuse) a pending payment and return the provider checkout URL. */
    public function start(User $user, Registration $reg): string
    {
        $programme = $reg->programme;
        $period = self::currentPeriod($programme);

        // Paystack remembers every reference it has seen and refuses to start the same one twice.
        // So each tap on "Pay" gets a fresh reference. Earlier unpaid attempts are kept (marked abandoned) so that,
        // if one of those checkout pages is paid later, the webhook can still find it and confirm the registration.
        $payment = DB::transaction(function () use ($user, $reg, $programme, $period) {
            Payment::where('registration_id', $reg->id)->where('period', $period)->where('status', 'pending')->lockForUpdate()->update(['status' => 'abandoned']);

            return Payment::create([
                'user_id' => $user->id, 'registration_id' => $reg->id, 'programme_id' => $programme->id, 'period' => $period,
                'reference' => 'SA-'.strtoupper(Str::random(14)), 'amount_kobo' => $programme->fee_kobo,
            ]);
        });

        return $this->paystack->initialize($user->email, $payment->amount_kobo, $payment->reference, route('payments.callback'), [
            'programme' => $programme->title, 'payment_id' => $payment->id,
        ]);
    }

    /** Verify with the provider and settle. Idempotent: safe to call from both the callback and the webhook. */
    public function settle(string $reference): ?Payment
    {
        $payment = Payment::where('reference', $reference)->first();
        if (! $payment) {
            return null;
        }
        if ($payment->status === 'success') {
            return $payment;
        }

        $data = $this->paystack->verify($reference);
        if ($data === null) {
            return $payment; // could not verify right now; stays pending
        }

        return DB::transaction(function () use ($payment, $data) {
            $payment = Payment::whereKey($payment->id)->lockForUpdate()->first();
            if ($payment->status === 'success') {
                return $payment;
            }

            $paid = ($data['status'] ?? null) === 'success'
                && (int) ($data['amount'] ?? 0) === (int) $payment->amount_kobo
                && ($data['currency'] ?? 'NGN') === $payment->currency;

            $payment->update([
                'status' => $paid ? 'success' : (in_array($data['status'] ?? '', ['abandoned', 'pending', 'ongoing'], true) ? ($payment->status === 'abandoned' ? 'abandoned' : 'pending') : 'failed'),
                'provider_payload' => ['status' => $data['status'] ?? null, 'channel' => $data['channel'] ?? null, 'paid_at' => $data['paid_at'] ?? null],
                'verified_at' => $paid ? now() : null,
            ]);

            if ($paid && $payment->registration_id) {
                Registration::whereKey($payment->registration_id)->update(['status' => 'confirmed']);
                $payment->user->notify(new GenericNotification('Payment received', 'Your payment for '.$payment->programme?->title.' was successful.', '/programmes/'.$payment->programme_id));
                AuditLog::create(['user_id' => $payment->user_id, 'action' => 'payment.success', 'subject_type' => $payment->getMorphClass(), 'subject_id' => $payment->id, 'meta' => ['amount_kobo' => $payment->amount_kobo]]);
            }

            return $payment;
        });
    }

    /** Amounts a student currently owes: unpaid joining fees and this month's unpaid dues. */
    public function duesFor(User $user): array
    {
        $dues = [];
        $regs = Registration::with('programme')->where('user_id', $user->id)->whereIn('status', ['pending_payment', 'confirmed'])->get();
        foreach ($regs as $r) {
            $p = $r->programme;
            if (! $p || ! $p->isPaid() || $p->status === 'archived') {
                continue;
            }
            $fee = '₦'.number_format($p->fee_kobo / 100);
            if ($r->status === 'pending_payment') {
                $dues[] = ['id' => 'r'.$r->id, 'text' => "Pay {$fee} to confirm your {$p->title} place.", 'href' => "/programmes/{$p->id}"];
            } elseif ($p->isMonthly()) {
                $paid = Payment::where('registration_id', $r->id)->where('period', now()->format('Y-m'))->where('status', 'success')->exists();
                if (! $paid) {
                    $dues[] = ['id' => 'm'.$r->id, 'text' => "{$p->title} monthly dues ({$fee}) for ".now()->format('F').' are due.', 'href' => "/programmes/{$p->id}"];
                }
            }
        }

        return $dues;
    }
}

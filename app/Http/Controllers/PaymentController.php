<?php

namespace App\Http\Controllers;

use App\Models\{Programme, Registration};
use App\Services\PaymentService;
use App\Services\PaystackService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentController extends Controller
{
    public function __construct(private PaymentService $payments) {}

    /** Student taps "Pay": create a transaction server-side, then send them to the provider checkout. */
    public function start(Request $request, Programme $programme)
    {
        $reg = Registration::where('programme_id', $programme->id)->where('user_id', $request->user()->id)->whereIn('status', ['pending_payment', 'confirmed'])->firstOrFail();
        abort_unless($programme->isPaid(), 422);

        return Inertia::location($this->payments->start($request->user(), $reg->setRelation('programme', $programme)));
    }

    /** Provider redirects the student back here. We never trust the redirect: we verify with the provider. */
    public function callback(Request $request)
    {
        $payment = $this->payments->settle((string) ($request->query('reference') ?? $request->query('trxref')));
        abort_unless($payment && $payment->user_id === $request->user()->id, 404);

        $msg = match ($payment->status) {
            'success' => ['success', 'Payment successful. Your place is confirmed.'],
            'pending' => ['error', 'We have not received your payment yet. If you were charged, it will update shortly.'],
            default => ['error', 'The payment did not go through. You have not been charged. Please try again.'],
        };

        return redirect("/programmes/{$payment->programme_id}")->with(...$msg);
    }

    /** Provider webhook: signature checked, then settled through the same verified path. */
    public function webhook(Request $request, PaystackService $paystack)
    {
        abort_unless($paystack->validSignature($request->getContent(), $request->header('x-paystack-signature')), 401);

        if ($request->input('event') === 'charge.success' && ($ref = $request->input('data.reference'))) {
            $this->payments->settle($ref);
        }

        return response()->noContent();
    }
}

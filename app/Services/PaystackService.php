<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class PaystackService
{
    private function client()
    {
        return Http::withToken((string) config('services.paystack.secret_key'))
            ->baseUrl(config('services.paystack.base_url'))
            ->acceptJson()->timeout(20)->retry(2, 300, throw: false);
    }

    /** @return string authorization_url */
    public function initialize(string $email, int $amountKobo, string $reference, string $callbackUrl, array $metadata = []): string
    {
        $channels = config('services.paystack.channels');
        $res = $this->client()->post('/transaction/initialize', array_filter([
            'email' => $email, 'amount' => $amountKobo, 'reference' => $reference,
            'callback_url' => $callbackUrl, 'currency' => 'NGN', 'metadata' => $metadata,
            'channels' => $channels ?: null,
        ], fn ($v) => $v !== null));
        abort_unless($res->successful() && $res->json('status') === true, 502, 'Payment provider is unavailable. Please try again.');

        return $res->json('data.authorization_url');
    }

    /** Returns provider data for the transaction, or null if it could not be verified. */
    public function verify(string $reference): ?array
    {
        $res = $this->client()->get('/transaction/verify/'.rawurlencode($reference));

        return $res->successful() && $res->json('status') === true ? $res->json('data') : null;
    }

    /** A webhook is genuine if it is signed with the webhook secret or the secret key (whichever Paystack used). */
    public function validSignature(string $payload, ?string $signature): bool
    {
        if (! $signature) {
            return false;
        }
        $secrets = array_filter([(string) config('services.paystack.webhook_secret'), (string) config('services.paystack.secret_key')]);
        foreach ($secrets as $secret) {
            if (hash_equals(hash_hmac('sha512', $payload, $secret), $signature)) {
                return true;
            }
        }

        return false;
    }
}

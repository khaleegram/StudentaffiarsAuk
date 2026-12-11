<?php

namespace App\Notifications\Channels;

use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

class WebPushChannel
{
    public function send(object $notifiable, Notification $notification): void
    {
        $vapid = config('webpush.vapid');
        if (! $vapid['public_key'] || ! $vapid['private_key']) {
            return;
        }
        $subs = $notifiable->pushSubscriptions()->get();
        if ($subs->isEmpty()) {
            return;
        }

        $data = $notification->toArray($notifiable);
        $payload = json_encode(['title' => $data['title'], 'body' => $data['body'], 'url' => $data['url']]);
        $webPush = new WebPush(['VAPID' => ['subject' => $vapid['subject'], 'publicKey' => $vapid['public_key'], 'privateKey' => $vapid['private_key']]]);

        foreach ($subs as $s) {
            $webPush->queueNotification(Subscription::create(['endpoint' => $s->endpoint, 'publicKey' => $s->p256dh, 'authToken' => $s->auth]), $payload);
        }

        try {
            foreach ($webPush->flush() as $report) {
                if ($report->isSubscriptionExpired()) {
                    $notifiable->pushSubscriptions()->where('endpoint_hash', hash('sha256', $report->getEndpoint()))->delete();
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Web push failed: '.$e->getMessage());
        }
    }
}

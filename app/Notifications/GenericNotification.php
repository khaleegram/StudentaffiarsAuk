<?php

namespace App\Notifications;

use App\Notifications\Channels\WebPushChannel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** In-app notification (always stored) plus Web Push (best effort). The notification centre is the source of truth. */
class GenericNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $title, public string $body, public string $url = '/notifications') {}

    public function via(object $notifiable): array
    {
        // Email as a third route when a real mailer is configured (the in-app centre stays the source of truth).
        return config('mail.default') === 'log' ? ['database', WebPushChannel::class] : ['database', WebPushChannel::class, 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)->subject($this->title)->view('mail.notification', ['title' => $this->title, 'body' => $this->body, 'name' => $notifiable->name, 'link' => url($this->url)]);
    }

    public function toArray(object $notifiable): array
    {
        return ['title' => $this->title, 'body' => $this->body, 'url' => $this->url];
    }
}

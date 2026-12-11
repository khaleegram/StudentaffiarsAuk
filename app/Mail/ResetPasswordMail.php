<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\{Content, Envelope};

class ResetPasswordMail extends Mailable
{
    public function __construct(public string $name, public string $link) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Reset your AUK Student Affairs password');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.reset');
    }
}

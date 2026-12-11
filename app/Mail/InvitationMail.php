<?php

namespace App\Mail;

use App\Models\Invitation;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\{Content, Envelope};

class InvitationMail extends Mailable
{
    public function __construct(public Invitation $invitation, public string $link) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'You are invited to AUK Student Affairs');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.invitation');
    }
}

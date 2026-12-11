<?php

namespace Tests\Feature;

use App\Mail\ResetPasswordMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\{Hash, Mail};
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_full_reset_flow(): void
    {
        Mail::fake();
        $u = User::factory()->create(['email' => 'a@example.test']);
        $this->post('/forgot-password', ['email' => 'a@example.test'])->assertSessionHas('success');
        $link = null;
        Mail::assertSent(ResetPasswordMail::class, function ($m) use (&$link) { $link = $m->link; return true; });
        $token = basename(parse_url($link, PHP_URL_PATH));
        $this->get($link)->assertOk();
        $this->post('/reset-password', ['token' => $token, 'email' => 'a@example.test', 'password' => 'brand-new-pass', 'password_confirmation' => 'brand-new-pass'])->assertRedirect('/login');
        $this->assertTrue(Hash::check('brand-new-pass', $u->fresh()->password));
    }

    public function test_unknown_email_gets_same_answer_and_no_mail(): void
    {
        Mail::fake();
        $this->post('/forgot-password', ['email' => 'nobody@example.test'])->assertSessionHas('success');
        Mail::assertNothingSent();
    }
}

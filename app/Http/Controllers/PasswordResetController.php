<?php

namespace App\Http\Controllers;

use App\Mail\ResetPasswordMail;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Mail, Password};
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Inertia\Inertia;

class PasswordResetController extends Controller
{
    public function request()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function email(Request $request)
    {
        $data = $request->validate(['email' => 'required|email']);

        try {
            Password::sendResetLink($data, function ($user, $token) {
                if ($user->is_active ?? true) {
                    Mail::to($user->email)->send(new ResetPasswordMail($user->name, url('/reset-password/'.$token.'?email='.urlencode($user->email))));
                }
            });
        } catch (\Throwable $e) {
            report($e);
        }

        // Same answer whether or not the account exists, so emails cannot be probed.
        return back()->with('success', 'If that email has an account, a reset link is on its way. Check your inbox and spam.');
    }

    public function form(Request $request, string $token)
    {
        return Inertia::render('Auth/ResetPassword', ['token' => $token, 'email' => (string) $request->query('email')]);
    }

    public function update(Request $request)
    {
        $data = $request->validate(['token' => 'required', 'email' => 'required|email', 'password' => ['required', 'confirmed', PasswordRule::min(8)]]);

        $status = Password::reset($data, function ($user, $password) {
            $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
            event(new PasswordReset($user));
        });

        return $status === Password::PasswordReset
            ? redirect('/login')->with('success', 'Password changed. Sign in with your new password.')
            : back()->withErrors(['email' => 'This reset link is invalid or has expired. Please request a new one.']);
    }
}

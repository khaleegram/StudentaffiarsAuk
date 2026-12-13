<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $user->role->value] : null,
            ],
            'unreadNotifications' => $user ? $user->unreadNotifications()->count() : 0,
            'unreadChats' => $user ? app(\App\Services\ChatService::class)->unreadFor($user) : 0,
            'vapidPublicKey' => config('webpush.vapid.public_key'),
            'quranAudio' => config('quran.audio'),
            'flash' => ['success' => fn () => $request->session()->get('success'), 'error' => fn () => $request->session()->get('error')],
        ];
    }
}

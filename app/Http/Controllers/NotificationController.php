<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $items = $request->user()->notifications()->latest()->paginate(20)->through(fn ($n) => [
            'id' => $n->id, 'title' => $n->data['title'] ?? '', 'body' => $n->data['body'] ?? '', 'url' => $n->data['url'] ?? '/notifications',
            'read' => $n->read_at !== null, 'when' => $n->created_at->diffForHumans(),
        ]);

        return Inertia::render('Notifications/Index', ['notifications' => $items]);
    }

    public function read(Request $request, string $id)
    {
        $n = $request->user()->notifications()->findOrFail($id);
        $n->markAsRead();

        return redirect($n->data['url'] ?? '/notifications');
    }

    public function readAll(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    }

    public function subscribe(Request $request)
    {
        $d = $request->validate(['endpoint' => 'required|url|max:1000', 'keys.p256dh' => 'required|string', 'keys.auth' => 'required|string']);
        // A device belongs to whoever is signed in on it right now: take it over from any earlier account.
        \App\Models\PushSubscription::updateOrCreate(
            ['endpoint_hash' => hash('sha256', $d['endpoint'])],
            ['user_id' => $request->user()->id, 'endpoint' => $d['endpoint'], 'p256dh' => $d['keys']['p256dh'], 'auth' => $d['keys']['auth'], 'user_agent' => substr((string) $request->userAgent(), 0, 250)]
        );

        return response()->json(['ok' => true]);
    }

    public function unsubscribe(Request $request)
    {
        $endpoint = $request->validate(['endpoint' => 'required|string'])['endpoint'];
        $request->user()->pushSubscriptions()->where('endpoint_hash', hash('sha256', $endpoint))->delete();

        return response()->json(['ok' => true]);
    }
}

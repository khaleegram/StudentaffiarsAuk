<?php

namespace App\Http\Controllers;

use App\Models\{AuditLog, ChatRoom};
use Illuminate\Http\Request;
use Illuminate\Support\{Str};
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/** Student Affairs makes custom chat rooms and shares a link for people to join. */
class AdminChatController extends Controller
{
    public function index()
    {
        $counts = DB::table('chat_room_members')->groupBy('chat_room_id')->selectRaw('chat_room_id as id, count(*) as n')->pluck('n', 'id');

        return Inertia::render('Admin/Chats', [
            'rooms' => ChatRoom::where('kind', 'custom')->latest()->get()->map(fn ($r) => [
                'id' => $r->id, 'name' => $r->name, 'members' => $counts[$r->id] ?? 0, 'link' => url("/chat/join/{$r->invite_token}"), 'announcements_only' => $r->announcements_only,
            ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:120']);
        $room = ChatRoom::create(['kind' => 'custom', 'name' => trim($data['name']), 'invite_token' => Str::random(40), 'created_by' => $request->user()->id]);
        AuditLog::record('chat.created', $room);

        return back()->with('success', 'Chat created. Copy its link and share it.');
    }

    /** A new link. The old one stops working; people already in stay in. */
    public function link(ChatRoom $room)
    {
        abort_unless($room->kind === 'custom', 404);
        $room->update(['invite_token' => Str::random(40)]);
        AuditLog::record('chat.link_renewed', $room);

        return back()->with('success', 'New link made. The old one no longer works.');
    }

    public function destroy(ChatRoom $room)
    {
        abort_unless($room->kind === 'custom', 404);
        AuditLog::record('chat.deleted', $room, ['name' => $room->name]);
        $room->delete();

        return back()->with('success', 'Chat deleted.');
    }
}

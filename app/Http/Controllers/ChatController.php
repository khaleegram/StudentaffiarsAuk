<?php

namespace App\Http\Controllers;

use App\Models\{AuditLog, ChatMessage, ChatRoom};
use App\Services\{ChatService, GroupService};
use Illuminate\Http\{JsonResponse, Request};
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ChatController extends Controller
{
    public function __construct(private ChatService $chat) {}

    private function room(Request $request, ChatRoom $room): ChatRoom
    {
        abort_unless($this->chat->canAccess($request->user(), $room), 403);

        return $room->loadMissing('groupable');
    }

    /** The Inbox's Chats tab: every room I am in, newest activity first. */
    public function index(Request $request)
    {
        $u = $request->user();
        $unread = $this->chat->unreadByRoom($u);
        $rooms = $this->chat->roomsFor($u)->map(function (ChatRoom $r) use ($unread) {
            $last = $r->messages()->with('user:id,name')->latest('id')->first();
            $g = $r->groupable;

            return [
                'id' => $r->id, 'name' => $r->title(), 'logo' => $r->isGroup() ? $g?->logoUrl() : null,
                'label' => $r->isGroup() ? ($g instanceof \App\Models\Club ? 'Club chat' : 'Association chat') : 'Group chat',
                'last' => $last ? ['text' => $last->deleted_at ? 'Message removed' : $last->body, 'by' => $last->user?->name, 'at' => $last->created_at->toIso8601String()] : null,
                'unread' => $unread[$r->id] ?? 0,
            ];
        })->sortByDesc(fn ($r) => $r['last']['at'] ?? '')->values();

        return Inertia::render('Chat/Index', ['rooms' => $rooms]);
    }

    public function show(Request $request, ChatRoom $room)
    {
        $u = $request->user();
        $room = $this->room($request, $room);
        $messages = $room->messages()->with('user:id,name')->latest('id')->limit(60)->get()->reverse()->values();
        $this->chat->markRead($u, $room);
        $g = $room->groupable;
        $members = $room->isGroup() ? ($g ? GroupService::memberCount($g) : 0) : DB::table('chat_room_members')->where('chat_room_id', $room->id)->count();

        return Inertia::render('Chat/Room', [
            'room' => [
                'id' => $room->id, 'name' => $room->title(), 'custom' => ! $room->isGroup(), 'announcements_only' => $room->announcements_only, 'members' => $members,
                'group_url' => $room->isGroup() && $g ? GroupService::url($g) : null,
            ],
            'me' => $u->id,
            'messages' => $messages->map(fn ($m) => $this->chat->present($m)),
            'canModerate' => $this->chat->canModerate($u, $room),
            'cannotPost' => $this->chat->whyCannotPost($u, $room),
        ]);
    }

    /** Polled by an open chat: anything newer than ?after=, plus ids removed lately. */
    public function messages(Request $request, ChatRoom $room): JsonResponse
    {
        $u = $request->user();
        $room = $this->room($request, $room);
        $after = (int) $request->query('after', 0);
        $new = $room->messages()->with('user:id,name')->where('id', '>', $after)->orderBy('id')->limit(100)->get();
        if ($new->isNotEmpty()) {
            $this->chat->markRead($u, $room);
        }

        return response()->json([
            'messages' => $new->map(fn ($m) => $this->chat->present($m))->values(),
            'removed' => $this->chat->recentlyRemoved($room),
            'cannotPost' => $this->chat->whyCannotPost($u, $room),
            'announcements_only' => $room->announcements_only,
        ]);
    }

    public function send(Request $request, ChatRoom $room): JsonResponse
    {
        $u = $request->user();
        $room = $this->room($request, $room);
        if ($why = $this->chat->whyCannotPost($u, $room)) {
            return response()->json(['error' => $why], 403);
        }
        $data = $request->validate(['body' => 'required|string|max:1000']);
        $body = trim($data['body']);
        abort_if($body === '', 422);
        $m = $room->messages()->create(['user_id' => $u->id, 'body' => $body]);
        $m->setRelation('user', $u);
        $this->chat->markRead($u, $room);

        return response()->json(['message' => $this->chat->present($m)], 201);
    }

    /** The author or a moderator removes a message. It stays in the database, marked removed. */
    public function destroy(Request $request, ChatMessage $message)
    {
        $u = $request->user();
        $room = $this->room($request, $message->room);
        $mine = $message->user_id === $u->id;
        abort_unless($mine || $this->chat->canModerate($u, $room), 403);
        $message->update(['deleted_at' => now(), 'deleted_by' => $u->id]);
        if (! $mine) {
            AuditLog::record('chat.message_removed', $room, ['message' => $message->id, 'author' => $message->user_id]);
        }

        return response()->json(['ok' => true]);
    }

    public function mute(Request $request, ChatRoom $room)
    {
        $u = $request->user();
        $room = $this->room($request, $room);
        abort_unless($this->chat->canModerate($u, $room), 403);
        $data = $request->validate(['user_id' => 'required|integer|exists:users,id']);
        $target = \App\Models\User::findOrFail($data['user_id']);
        abort_if($target->id === $u->id || $this->chat->canModerate($target, $room), 422, 'Leaders cannot be muted.');
        DB::table('chat_mutes')->upsert([['chat_room_id' => $room->id, 'user_id' => $target->id, 'until' => now()->addHours(ChatService::MUTE_HOURS), 'muted_by' => $u->id]], ['chat_room_id', 'user_id'], ['until', 'muted_by']);
        AuditLog::record('chat.member_muted', $room, ['user' => $target->id]);

        return response()->json(['ok' => true]);
    }

    public function announcements(Request $request, ChatRoom $room)
    {
        $room = $this->room($request, $room);
        abort_unless($this->chat->canModerate($request->user(), $room), 403);
        $on = $request->boolean('on');
        $room->update(['announcements_only' => $on]);
        AuditLog::record('chat.announcements_only', $room, ['on' => $on]);

        return back()->with('success', $on ? 'Only leaders can post now.' : 'Everyone can post again.');
    }

    /** Leave a custom chat. Group chats are left by leaving the group. */
    public function leave(Request $request, ChatRoom $room)
    {
        abort_if($room->isGroup(), 422, 'Leave the group to leave its chat.');
        DB::table('chat_room_members')->where(['chat_room_id' => $room->id, 'user_id' => $request->user()->id])->delete();

        return redirect('/chat')->with('success', 'You left the chat.');
    }

    public function joinForm(Request $request, string $token)
    {
        $room = ChatRoom::where('kind', 'custom')->where('invite_token', $token)->firstOrFail();
        if ($this->chat->canAccess($request->user(), $room)) {
            return redirect("/chat/{$room->id}");
        }

        return Inertia::render('Chat/Join', ['room' => ['name' => $room->name, 'members' => DB::table('chat_room_members')->where('chat_room_id', $room->id)->count()], 'token' => $token]);
    }

    public function join(Request $request, string $token)
    {
        $room = ChatRoom::where('kind', 'custom')->where('invite_token', $token)->firstOrFail();
        DB::table('chat_room_members')->insertOrIgnore(['chat_room_id' => $room->id, 'user_id' => $request->user()->id, 'joined_at' => now()]);

        return redirect("/chat/{$room->id}")->with('success', "You joined {$room->name}.");
    }
}

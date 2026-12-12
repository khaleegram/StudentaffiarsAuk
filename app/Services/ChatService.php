<?php

namespace App\Services;

use App\Models\{Association, ChatMessage, ChatRoom, Club, User};
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Group chat. A room exists for every association and club; who is in it is decided by the group itself
 * (active members, leaders, coordinator, Student Affairs), so joining or leaving a group joins or leaves its chat.
 * Student Affairs can also make custom rooms and share an invite link.
 */
class ChatService
{
    public const MUTE_HOURS = 24;

    public static function roomForGroup(Model $group): ChatRoom
    {
        return ChatRoom::firstOrCreate(['groupable_type' => $group->getMorphClass(), 'groupable_id' => $group->id], ['kind' => 'group', 'name' => $group->name]);
    }

    /** Active groups this person is in or runs (members, leaders, coordinators, leaders of a club's association). */
    private static function groupsOf(User $u): Collection
    {
        if ($u->isAdmin()) {
            return Association::where('status', 'active')->get()->concat(Club::where('status', 'active')->get());
        }

        return GroupService::memberships($u)->map(fn ($p) => $p[0])->concat(GroupService::managedGroups($u))->unique(fn ($g) => $g->getMorphClass().$g->id)->values();
    }

    /** Rooms the person can open, creating a group's room the first time it is needed. */
    public function roomsFor(User $u): Collection
    {
        $rooms = self::groupsOf($u)->map(fn ($g) => self::roomForGroup($g)->setRelation('groupable', $g));
        $custom = $u->isAdmin() ? ChatRoom::where('kind', 'custom')->get()
            : ChatRoom::where('kind', 'custom')->whereIn('id', DB::table('chat_room_members')->where('user_id', $u->id)->pluck('chat_room_id'))->get();

        return $rooms->concat($custom)->values();
    }

    public function canAccess(User $u, ChatRoom $room): bool
    {
        if ($u->isAdmin()) {
            return true;
        }
        if (! $room->isGroup()) {
            return DB::table('chat_room_members')->where(['chat_room_id' => $room->id, 'user_id' => $u->id])->exists();
        }
        $g = $room->groupable;

        return $g && $g->isActive() && (GroupService::memberships($u)->contains(fn ($p) => $p[0]->is($g)) || $u->canManageGroup($g));
    }

    public function canModerate(User $u, ChatRoom $room): bool
    {
        return $u->isAdmin() || ($room->isGroup() && $room->groupable && $u->canManageGroup($room->groupable));
    }

    public function mutedUntil(User $u, ChatRoom $room): ?\Illuminate\Support\Carbon
    {
        $until = DB::table('chat_mutes')->where(['chat_room_id' => $room->id, 'user_id' => $u->id])->value('until');

        return $until && now()->lt($until) ? \Illuminate\Support\Carbon::parse($until) : null;
    }

    /** Null when the person may post, otherwise the reason in plain words. */
    public function whyCannotPost(User $u, ChatRoom $room): ?string
    {
        if (! $this->canAccess($u, $room)) {
            return 'You are not in this chat.';
        }
        if ($this->mutedUntil($u, $room)) {
            return 'You are muted for a while. You can read, but not send.';
        }
        if ($room->announcements_only && ! $this->canModerate($u, $room)) {
            return 'Only leaders can post in this chat.';
        }

        return null;
    }

    public function present(ChatMessage $m): array
    {
        return [
            'id' => $m->id, 'user_id' => $m->user_id, 'name' => $m->user?->name ?? 'Someone', 'at' => $m->created_at->toIso8601String(),
            'body' => $m->deleted_at ? null : $m->body, 'removed' => $m->deleted_at !== null,
        ];
    }

    /** Message ids that were removed lately, so open chats can drop them. */
    public function recentlyRemoved(ChatRoom $room): array
    {
        return $room->messages()->whereNotNull('deleted_at')->latest('id')->limit(50)->pluck('id')->all();
    }

    public function markRead(User $u, ChatRoom $room): void
    {
        $last = (int) $room->messages()->max('id');
        DB::table('chat_reads')->upsert([['chat_room_id' => $room->id, 'user_id' => $u->id, 'last_message_id' => $last]], ['chat_room_id', 'user_id'], ['last_message_id']);
    }

    /** Unread counts per room id for the rooms the person can see. Read only, so it is cheap to call on every page. */
    public function unreadByRoom(User $u): array
    {
        $ids = $this->visibleRoomIds($u);
        if (! $ids) {
            return [];
        }

        return DB::table('chat_messages as m')
            ->leftJoin('chat_reads as r', fn ($j) => $j->on('r.chat_room_id', '=', 'm.chat_room_id')->where('r.user_id', $u->id))
            ->whereIn('m.chat_room_id', $ids)->where('m.user_id', '!=', $u->id)->whereNull('m.deleted_at')
            ->whereRaw('m.id > coalesce(r.last_message_id, 0)')
            ->groupBy('m.chat_room_id')->selectRaw('m.chat_room_id as room, count(*) as n')->pluck('n', 'room')->all();
    }

    public function unreadFor(User $u): int
    {
        return (int) array_sum($this->unreadByRoom($u));
    }

    /** Room ids already created for the person's groups, without creating any. */
    private function visibleRoomIds(User $u): array
    {
        if ($u->isAdmin()) {
            return ChatRoom::pluck('id')->all();
        }
        $groups = self::groupsOf($u);
        $q = ChatRoom::query()->where('kind', 'group')->where(function ($w) use ($groups) {
            $w->whereRaw('1 = 0');
            foreach ($groups as $g) {
                $w->orWhere(fn ($x) => $x->where('groupable_type', $g->getMorphClass())->where('groupable_id', $g->id));
            }
        });

        return $q->pluck('id')->merge(DB::table('chat_room_members')->where('user_id', $u->id)->pluck('chat_room_id'))->unique()->values()->all();
    }
}

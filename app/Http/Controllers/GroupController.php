<?php

namespace App\Http\Controllers;

use App\Models\{Association, AssociationMembership, Club, ClubMembership, Programme};
use App\Services\GroupService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GroupController extends Controller
{
    private function myStatuses($u): array
    {
        return [
            'associations' => AssociationMembership::where('user_id', $u->id)->pluck('status', 'association_id')->all(),
            'clubs' => ClubMembership::where('user_id', $u->id)->pluck('status', 'club_id')->all(),
        ];
    }

    private function card($g, array $mine, string $kind): array
    {
        return [
            'id' => $g->id, 'kind' => $kind, 'name' => $g->name, 'short' => $g->short_name ?? null, 'motto' => $g->motto,
            'about' => \Illuminate\Support\Str::limit((string) $g->description, 110),
            'label' => $kind === 'clubs' ? (Club::CATEGORIES[$g->category] ?? 'Club') : (Association::TYPES[$g->type] ?? 'Association'),
            'parent' => $kind === 'clubs' ? $g->association?->name : null,
            'members' => $g->members_count ?? 0, 'logo' => $g->logoUrl(), 'mine' => $mine[$kind][$g->id] ?? null,
        ];
    }

    public function index(Request $request)
    {
        $u = $request->user();
        $tab = $request->query('tab') === 'clubs' ? 'clubs' : 'associations';
        $q = trim((string) $request->query('q'));
        $filter = (string) $request->query('filter');
        $mine = $this->myStatuses($u);

        $base = ($tab === 'clubs' ? Club::with('association:id,name') : Association::query())
            ->where('status', 'active')
            ->withCount(['memberships as members_count' => fn ($m) => $m->where('status', 'active')])
            ->when($q, fn ($w) => $w->where(fn ($x) => $x->where('name', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%")))
            ->when($filter, fn ($w) => $w->where($tab === 'clubs' ? 'category' : 'type', $filter))
            ->orderBy('name');

        return Inertia::render('Groups/Index', [
            'tab' => $tab, 'q' => $q, 'filter' => $filter,
            'items' => $base->paginate(12)->withQueryString()->through(fn ($g) => $this->card($g, $mine, $tab)),
            'filters' => $tab === 'clubs' ? Club::CATEGORIES : Association::TYPES,
            'canCreateClub' => $u->isAdmin() || in_array($u->role->value, ['student', 'leader'], true),
        ]);
    }

    public function show(Request $request, string $kind, int $id)
    {
        $u = $request->user();
        $g = GroupService::resolve($kind, $id);
        $manage = $u->canManageGroup($g);
        // Groups still waiting for approval are only visible to their leaders, their creator and admins.
        abort_unless($g->isActive() || $manage || $g->created_by === $u->id, 404);

        $membership = $g->memberships()->where('user_id', $u->id)->first();
        $programmeQ = Programme::whereIn('status', ['open', 'closed'])->where($kind === 'clubs' ? 'club_id' : 'association_id', $g->id)->orderBy('starts_at');
        $isClub = $kind === 'clubs';

        return Inertia::render('Groups/Show', [
            'kind' => $kind,
            'group' => [
                'id' => $g->id, 'name' => $g->name, 'short' => $g->short_name ?? null, 'motto' => $g->motto, 'about' => $g->description, 'status' => $g->status,
                'label' => $isClub ? (Club::CATEGORIES[$g->category] ?? 'Club') : (Association::TYPES[$g->type] ?? 'Association'),
                'meeting' => $g->meeting_info, 'email' => $g->contact_email, 'phone' => $g->contact_phone, 'founded' => $g->founded_year ?? null,
                'logo' => $g->logoUrl(), 'join_policy' => $g->join_policy, 'join_label' => $g::JOIN_POLICIES[$g->join_policy] ?? '',
                'members' => GroupService::memberCount($g),
                'parent' => $isClub && $g->association ? ['id' => $g->association->id, 'name' => $g->association->name] : null,
                'coordinator' => $g->coordinator?->name,
            ],
            'leaders' => $g->executives()->orderBy('id')->get()->map(fn ($m) => ['id' => $m->id, 'name' => $m->user->name, 'position' => $m->position]),
            'clubs' => $isClub ? [] : $g->clubs()->where('status', 'active')->withCount(['memberships as members_count' => fn ($m) => $m->where('status', 'active')])->orderBy('name')->get()->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'members' => $c->members_count, 'label' => Club::CATEGORIES[$c->category] ?? 'Club']),
            'programmes' => $programmeQ->limit(6)->get(['id', 'title', 'starts_at', 'fee_kobo', 'billing_period'])->map(fn ($p) => ['id' => $p->id, 'title' => $p->title, 'when' => $p->starts_at?->format('D, j M') ?? 'Date to be announced']),
            'mine' => $membership ? ['status' => $membership->status, 'position' => $membership->position, 'executive' => (bool) $membership->is_executive] : null,
            'canManage' => $manage,
        ]);
    }

    public function join(Request $request, string $kind, int $id)
    {
        $u = $request->user();
        $g = GroupService::resolve($kind, $id);
        abort_unless($g->isActive(), 404);
        if ($g->memberships()->where('user_id', $u->id)->exists()) {
            return back()->with('success', 'You are already part of this group.');
        }
        abort_if($g->join_policy === 'invite', 403, 'This group is by invitation only.');

        $open = $g->join_policy === 'open';
        $g->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => $open ? 'active' : 'pending', 'joined_at' => $open ? now() : null]);
        if (! $open) {
            GroupService::notifyExecutives($g, 'New join request', "{$u->name} ({$u->student_id}) wants to join {$g->name}.");
        }

        return back()->with('success', $open ? "Welcome to {$g->name}!" : 'Request sent. The leaders will approve it soon.');
    }

    public function leave(Request $request, string $kind, int $id)
    {
        $u = $request->user();
        $g = GroupService::resolve($kind, $id);
        $m = $g->memberships()->where('user_id', $u->id)->firstOrFail();
        if ($m->is_executive && $m->status === 'active' && $g->memberships()->where('is_executive', true)->where('status', 'active')->count() <= 1) {
            return back()->with('error', 'You are the only leader. Make someone else a leader before you leave.');
        }
        $m->delete();
        $u->refresh()->syncLeaderRole();

        return back()->with('success', 'You have left the group.');
    }
}

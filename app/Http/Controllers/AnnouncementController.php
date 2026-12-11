<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\{Announcement, Association, AssociationMembership, AuditLog, Programme, Registration, User};
use App\Notifications\GenericNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;

class AnnouncementController extends Controller
{
    public function index(Request $request)
    {
        $u = $request->user();
        $rows = Announcement::visibleTo($u)->with('author:id,name', 'programme:id,title', 'association:id,name')->latest()->paginate(15)
            ->through(fn ($a) => $this->row($a));

        return Inertia::render('Announcements/Index', ['announcements' => $rows, 'canPost' => $this->canPost($u)]);
    }

    private function row(Announcement $a): array
    {
        return ['id' => $a->id, 'title' => $a->title, 'body' => $a->body, 'author' => $a->author->name, 'when' => $a->created_at->diffForHumans(),
            'target' => $a->programme?->title ?? $a->association?->name ?? ($a->audience === 'all' ? 'Everyone' : ucfirst($a->audience))];
    }

    private function canPost(User $u): bool
    {
        return $u->isAdmin() || $u->hasRole(Role::Coordinator) || ($u->hasRole(Role::Leader) && $u->executiveAssociationIds() !== []);
    }

    public function show(Request $request, int $id)
    {
        $a = Announcement::visibleTo($request->user())->with('author:id,name', 'programme:id,title', 'association:id,name')->findOrFail($id);

        return Inertia::render('Announcements/Show', ['announcement' => $this->row($a)]);
    }

    public function create(Request $request)
    {
        $u = $request->user();
        abort_unless($this->canPost($u), 403);

        return Inertia::render('Announcements/Create', $this->targets($u));
    }

    /** Where the current user is allowed to post to. */
    private function targets(User $u): array
    {
        if ($u->isAdmin()) {
            return ['programmes' => Programme::orderBy('title')->get(['id', 'title']), 'associations' => Association::orderBy('name')->get(['id', 'name']), 'audiences' => true];
        }
        if ($u->hasRole(Role::Coordinator)) {
            return ['programmes' => Programme::where('coordinator_id', $u->id)->orderBy('title')->get(['id', 'title']), 'associations' => [], 'audiences' => false];
        }

        return [
            'programmes' => Programme::whereIn('association_id', $u->executiveAssociationIds())->orderBy('title')->get(['id', 'title']),
            'associations' => Association::whereIn('id', $u->executiveAssociationIds())->get(['id', 'name']), 'audiences' => false,
        ];
    }

    public function store(Request $request)
    {
        $u = $request->user();
        abort_unless($this->canPost($u), 403);
        $data = $request->validate([
            'title' => 'required|string|max:150', 'body' => 'required|string|max:5000',
            'audience' => 'nullable|in:all,students,leaders,coordinators', 'programme_id' => 'nullable|exists:programmes,id', 'association_id' => 'nullable|exists:associations,id',
        ]);
        $data['audience'] = $data['audience'] ?? 'all';

        // Authorisation of the target.
        if (! $u->isAdmin()) {
            $allowedProgrammes = $this->targets($u)['programmes']->pluck('id')->all();
            $allowedAssocs = collect($this->targets($u)['associations'])->pluck('id')->all();
            abort_unless(
                (! empty($data['programme_id']) && in_array((int) $data['programme_id'], $allowedProgrammes, true))
                || (! empty($data['association_id']) && in_array((int) $data['association_id'], $allowedAssocs, true)),
                403
            );
            $data['audience'] = 'all';
        }

        $a = Announcement::create([...$data, 'author_id' => $u->id]);
        Notification::send($this->recipients($a)->where('id', '!=', $u->id), new GenericNotification($a->title, str($a->body)->limit(120)->toString(), "/announcements/{$a->id}"));
        AuditLog::record('announcement.posted', $a);

        return redirect('/announcements')->with('success', 'Announcement sent.');
    }

    private function recipients(Announcement $a)
    {
        if ($a->programme_id) {
            return User::whereIn('id', Registration::where('programme_id', $a->programme_id)->whereIn('status', ['confirmed', 'pending_payment'])->pluck('user_id'))->where('is_active', true)->get();
        }
        if ($a->association_id) {
            return User::whereIn('id', AssociationMembership::where('association_id', $a->association_id)->pluck('user_id'))->where('is_active', true)->get();
        }
        $q = User::where('is_active', true);
        if ($role = Announcement::AUDIENCE_ROLE[$a->audience] ?? null) {
            $q->where('role', $role);
        }

        return $q->get();
    }
}

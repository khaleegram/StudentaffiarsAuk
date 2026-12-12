<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\{Announcement, Association, AuditLog, Programme, ProgrammeSession, Proposal, Registration, StudentRequest, User};
use App\Services\{GroupService, PaymentService};
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request, PaymentService $payments)
    {
        $u = $request->user();
        $props = ['role' => $u->role->value, 'dues' => [], 'news' => $this->news($u), 'activity' => $u->role === Role::Admin ? $this->adminActivity() : $this->alerts($u),
            'me' => ['name' => $u->name, 'reg' => $u->student_id]];

        switch ($u->role) {
            case Role::Student:
                $props['dues'] = $payments->duesFor($u);
                $props['next'] = $this->nextSession($u);
                $props['programmes'] = Registration::with('programme:id,title,starts_at,fee_kobo,billing_period')->where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->latest()->limit(5)->get()
                    ->map(fn ($r) => ['id' => $r->programme_id, 'title' => $r->programme->title, 'meta' => $r->programme->starts_at?->format('D, j M · g:i A') ?? 'Date to be announced', 'status' => $r->status]);
                $props['unread'] = $u->unreadNotifications()->count();
                $props['groups'] = $u->memberships()->where('status', 'active')->count() + $u->clubMemberships()->where('status', 'active')->count();
                $props['meetings'] = GroupService::upcomingMeetings($u);
                $props['counts'] = [
                    'programmes' => Registration::where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->count(),
                    'groups' => $props['groups'],
                    'requests' => StudentRequest::where('user_id', $u->id)->whereIn('status', ['open', 'in_review'])->count(),
                    'unread' => $props['unread'],
                ];
                break;
            case Role::Leader:
                $aIds = $u->executiveAssociationIds();
                $cIds = $u->executiveClubIds();
                $mine = fn () => Programme::where(fn ($w) => $w->whereIn('club_id', $cIds)->orWhere(fn ($x) => $x->whereNull('club_id')->whereIn('association_id', $aIds)));
                $props['programmes'] = $mine()->latest()->limit(5)->get(['id', 'title', 'status']);
                $props['counts'] = [
                    'proposals_pending' => Proposal::where(fn ($w) => $w->whereIn('association_id', $aIds)->orWhereIn('club_id', $cIds))->where('status', 'submitted')->count(),
                    'programmes' => $mine()->count(), 'groups' => count($aIds) + count($cIds),
                    'join_requests' => \App\Models\AssociationMembership::whereIn('association_id', $aIds)->where('status', 'pending')->count() + \App\Models\ClubMembership::whereIn('club_id', $cIds)->where('status', 'pending')->count(),
                ];
                $props['dues'] = $payments->duesFor($u);
                $props['meetings'] = GroupService::upcomingMeetings($u);
                $props['attendanceToday'] = GroupService::attendanceToday($u);
                $props['canStartClub'] = $aIds !== [];
                $props['me']['leads'] = collect(GroupService::managedGroups($u))->pluck('name')->all();
                break;
            case Role::Coordinator:
                $mine = Programme::where('coordinator_id', $u->id);
                $props['programmes'] = (clone $mine)->withCount(['registrations as taken' => fn ($r) => $r->whereIn('status', ['confirmed', 'pending_payment'])])->latest()->limit(8)->get(['id', 'title', 'status']);
                $props['next'] = $this->nextSession($u);
                $props['attendanceToday'] = GroupService::attendanceToday($u);
                $props['counts'] = ['programmes' => (clone $mine)->count(), 'participants' => Registration::whereIn('programme_id', (clone $mine)->select('id'))->where('status', 'confirmed')->count()];
                break;
            case Role::Admin:
                $props['counts'] = ['students' => User::where('role', Role::Student)->count(), 'programmes' => Programme::count(), 'pending_proposals' => Proposal::where('status', 'submitted')->count(), 'pending_groups' => \App\Models\Club::where('status', 'pending')->count(), 'open_requests' => StudentRequest::where('status', 'open')->count()];
                $props['proposals'] = Proposal::with('association:id,name')->where('status', 'submitted')->latest()->limit(4)->get()->map(fn ($p) => ['id' => $p->id, 'title' => $p->title, 'meta' => $p->association->name]);
                $props['requests'] = StudentRequest::with('user:id,name')->where('status', 'open')->latest()->limit(4)->get()->map(fn ($r) => ['id' => $r->id, 'title' => $r->subject, 'meta' => $r->user->name.' · '.ucfirst($r->type)]);
                break;
        }

        return Inertia::render('Dashboard', $props);
    }

    private function nextSession(User $u): ?array
    {
        $ids = Registration::where('user_id', $u->id)->where('status', 'confirmed')->pluck('programme_id')->merge(Programme::where('coordinator_id', $u->id)->pluck('id'));
        $s = ProgrammeSession::with('programme:id,title')->whereIn('programme_id', $ids)->where('starts_at', '>=', now())->orderBy('starts_at')->first();

        return $s ? ['id' => $s->programme_id, 'title' => $s->programme->title.' · '.$s->title, 'when' => ($s->starts_at->isToday() ? 'Today' : $s->starts_at->format('D, j M')).', '.$s->starts_at->format('g:i A'), 'where' => $s->venue, 'programme' => $s->programme->title, 'session' => $s->title, 'date' => $s->starts_at->toDateString()] : null;
    }

    /** The person's latest in-app alerts, newest first. */
    private function alerts(User $u): array
    {
        return $u->notifications()->latest()->limit(3)->get()->map(fn ($n) => [
            'title' => $n->data['title'] ?? 'Alert', 'sub' => $n->data['body'] ?? '', 'url' => $n->data['url'] ?? '/notifications',
            'when' => $this->shortDate($n->created_at), 'icon' => 'bell', 'fresh' => $n->read_at === null,
        ])->all();
    }

    /** Recent administrative actions, in plain words. */
    private function adminActivity(): array
    {
        $labels = [
            'programme.created' => ['New programme created', 'grid'], 'programme.updated' => ['Programme updated', 'grid'],
            'club.created' => ['Club created', 'users'], 'association.created' => ['Association created', 'users'],
            'proposal.approved' => ['Proposal approved', 'file'], 'proposal.rejected' => ['Proposal not approved', 'file'],
            'request.responded' => ['Request answered', 'chat'], 'invite.sent' => ['Invitation sent', 'mail'], 'invite.accepted' => ['Invitation accepted', 'mail'],
            'user.created' => ['Account created', 'user'], 'user.updated' => ['Account updated', 'user'], 'coordinator.appointed' => ['Coordinator appointed', 'shield'],
            'membership.saved' => ['Leadership updated', 'users'], 'membership.removed' => ['Member removed', 'users'],
            'payment.success' => ['Payment received', 'wallet'],
        ];
        $suffix = ['status' => 'Group status changed', 'tools' => 'Club tools changed', 'leader_added' => 'Leader added', 'coordinator' => 'Coordinator assigned', 'meeting' => 'Meeting cancelled', 'leadership' => 'Leadership changed', 'updated' => 'Group details updated'];

        return AuditLog::latest('created_at')->latest('id')->limit(4)->get()->map(function ($l) use ($labels, $suffix) {
            $end = substr(strrchr($l->action, '.') ?: '', 1);
            [$title, $icon] = $labels[$l->action] ?? [$suffix[$end] ?? ucfirst(str_replace(['.', '_'], ' ', $l->action)), 'users'];
            $s = $l->safeSubject();
            if ($s instanceof \App\Models\Payment) {
                $s = $s->programme;
            }
            $name = $s?->title ?? $s?->name ?? $s?->subject ?? ($l->meta['email'] ?? null) ?? $s?->email;

            return ['title' => $title, 'sub' => $name ?? '', 'url' => '/admin/audit', 'when' => $this->shortDate($l->created_at), 'icon' => $icon, 'fresh' => false];
        })->all();
    }

    private function shortDate($at): string
    {
        return $at->isToday() ? 'Today' : ($at->isYesterday() ? 'Yesterday' : $at->format($at->isCurrentYear() ? 'j M' : 'j M Y'));
    }

    private function news(User $u)
    {
        return Announcement::visibleTo($u)->with('author:id,name')->latest()->limit(3)->get()->map(fn ($a) => ['id' => $a->id, 'title' => $a->title, 'meta' => $a->author->name.' · '.$a->created_at->diffForHumans()]);
    }
}

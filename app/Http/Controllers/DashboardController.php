<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\{Association, AssociationMembership, ClubMembership, Programme, Proposal, Registration, StudentRequest, User};
use App\Services\{GroupService, PaymentService};
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request, PaymentService $payments)
    {
        if (! $request->user()) {
            $guest = $this->viewer($request);

            return Inertia::render('Dashboard', ['role' => 'guest'] + $this->discover($guest) + ['joined' => [], 'finish' => [], 'dues' => []]);
        }
        $u = $request->user();
        $props = ['role' => $u->role->value];

        switch ($u->role) {
            case Role::Student:
                $props += $this->discover($u) + ['joined' => $this->joined($u), 'finish' => $this->finish($u, $payments), 'dues' => $payments->duesFor($u)];
                break;
            case Role::Leader:
                $groups = GroupService::managedGroups($u);
                $props['groups'] = $groups->map(fn ($g) => $this->groupCard($g, true))->values();
                $props['programmes'] = $this->programmeRows($this->groupProgrammes($groups)->latest()->limit(8));
                $props['requests'] = $groups->flatMap(fn ($g) => $g->memberships()->where('status', 'pending')->with('user:id,name,student_id')->latest()->limit(5)->get()
                    ->map(fn ($m) => ['id' => $m->id, 'name' => $m->user->name, 'reg' => $m->user->student_id, 'group' => $g->name,
                        'base' => '/groups/'.($g instanceof \App\Models\Club ? 'clubs' : 'associations').'/'.$g->id]))->take(8)->values();
                $props['attendanceToday'] = GroupService::attendanceToday($u);
                $props['canStartClub'] = $u->executiveAssociationIds() !== [];
                $props['canCreate'] = $u->can('create', Programme::class);
                $props['dues'] = $payments->duesFor($u);
                break;
            case Role::Coordinator:
                $props['programmes'] = $this->programmeRows(Programme::where('coordinator_id', $u->id)->latest()->limit(12));
                $props['groups'] = GroupService::managedGroups($u)->map(fn ($g) => $this->groupCard($g, true))->values();
                $props['attendanceToday'] = GroupService::attendanceToday($u);
                $props['canCreate'] = $u->can('create', Programme::class);
                break;
            case Role::Admin:
                $props['totals'] = [
                    'associations' => Association::where('status', 'active')->count(),
                    'clubs' => \App\Models\Club::where('status', 'active')->count(),
                    'open' => Programme::where('status', 'open')->count(),
                    'joined' => AssociationMembership::where('status', 'active')->count() + ClubMembership::where('status', 'active')->count()
                        + Registration::where('status', 'confirmed')->count(),
                ];
                $props['waiting'] = [
                    'clubs' => \App\Models\Club::where('status', 'pending')->latest()->limit(5)->get(['id', 'name', 'created_at'])
                        ->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'when' => $c->created_at->diffForHumans()]),
                    'proposals' => Proposal::with('association:id,name')->where('status', 'submitted')->latest()->limit(5)->get()
                        ->map(fn ($p) => ['id' => $p->id, 'name' => $p->title, 'by' => $p->association?->name, 'when' => $p->created_at->diffForHumans()]),
                    'requests' => StudentRequest::whereIn('status', ['open', 'in_review'])->count(),
                ];
                $props['programmes'] = $this->programmeRows(Programme::query()->orderByRaw("status = 'open' desc")->orderByRaw('starts_at is null')->orderBy('starts_at')->limit(8));
                $members = ['memberships as members_count' => fn ($m) => $m->where('status', 'active')];
                $props['associations'] = Association::where('status', 'active')->withCount($members)->withCount('clubs')
                    ->orderByDesc('members_count')->orderBy('name')->limit(12)->get()
                    ->map(fn ($a) => $this->groupCard($a) + ['clubs' => $a->clubs_count]);
                $props['associationTypes'] = $this->kinds(Association::class, 'type', Association::TYPES);
                $props['clubs'] = \App\Models\Club::where('status', 'active')->with('association:id,name')->withCount($members)
                    ->orderByDesc('members_count')->orderBy('name')->limit(8)->get()->map(fn ($c) => $this->groupCard($c));
                $props['clubKinds'] = $this->kinds(\App\Models\Club::class, 'category', \App\Models\Club::CATEGORIES);
                $props['clubCount'] = \App\Models\Club::where('status', 'active')->count();
                break;
        }

        return Inertia::render('Dashboard', $props);
    }

    /** What a student can join: open programmes they are not in, plus associations and clubs. */
    private function discover(User $u): array
    {
        $taken = Registration::where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->pluck('programme_id');
        $open = Programme::with('association:id,name', 'club:id,name')->where('status', 'open')->whereNotIn('id', $taken)
            ->withCount(['registrations as taken' => fn ($r) => $r->whereIn('status', ['confirmed', 'pending_payment'])])
            ->orderByRaw('starts_at is null')->orderBy('starts_at');
        $mine = [
            'associations' => AssociationMembership::where('user_id', $u->id)->pluck('status', 'association_id')->all(),
            'clubs' => ClubMembership::where('user_id', $u->id)->pluck('status', 'club_id')->all(),
        ];
        // Groups the student already belongs to are listed under "You've joined", not here.
        $in = fn (string $kind) => array_keys(array_filter($mine[$kind], fn ($st) => $st === 'active'));
        $groups = fn ($q, string $kind) => $q->where('status', 'active')->whereNotIn('id', $in($kind))
            ->withCount(['memberships as members_count' => fn ($m) => $m->where('status', 'active')])
            ->orderByDesc('members_count')->orderBy('name')->limit(6)->get()
            ->map(fn ($g) => $this->groupCard($g) + ['mine' => $mine[$kind][$g->id] ?? null]);

        return [
            'open' => (clone $open)->limit(10)->get()->map(fn ($p) => $this->programmeCard($p)),
            'openCount' => (clone $open)->count(),
            'associations' => $groups(Association::query(), 'associations'),
            'associationCount' => Association::where('status', 'active')->whereNotIn('id', $in('associations'))->count(),
            'clubs' => $groups(\App\Models\Club::with('association:id,name'), 'clubs'),
            'associationTypes' => $this->kinds(Association::class, 'type', Association::TYPES),
            'clubKinds' => $this->kinds(\App\Models\Club::class, 'category', \App\Models\Club::CATEGORIES),
            'clubCount' => \App\Models\Club::where('status', 'active')->whereNotIn('id', $in('clubs'))->count(),
        ];
    }

    /** Everything the student has joined: programmes and groups. */
    private function joined(User $u): array
    {
        $programmes = Registration::with('programme.association:id,name', 'programme.club:id,name')->where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->latest()->get()
            ->filter(fn ($r) => $r->programme)->map(fn ($r) => [
                'href' => "/programmes/{$r->programme_id}", 'name' => $r->programme->title, 'logo' => null, 'kind' => 'Programme',
                'sub' => ($r->programme->club ?? $r->programme->association)?->name, 'status' => $r->status === 'confirmed' ? 'Registered' : 'Payment needed',
            ]);
        $groups = GroupService::memberships($u)->map(fn ($p) => [
            'href' => '/groups/'.($p[0] instanceof \App\Models\Club ? 'clubs' : 'associations').'/'.$p[0]->id, 'name' => $p[0]->name, 'logo' => $p[0]->logoUrl(),
            'kind' => $p[0] instanceof \App\Models\Club ? 'Club' : 'Association', 'sub' => $p[1]->is_executive ? $p[1]->position : ($p[1]->level?->name ?? null),
            'status' => $p[1]->is_executive ? 'Leader' : 'Member',
        ]);

        return $groups->concat($programmes)->values()->all();
    }

    /** Joins that are not finished yet: unpaid places and requests waiting for leaders. */
    private function finish(User $u, PaymentService $payments): array
    {
        $unpaid = collect($payments->duesFor($u))->map(fn ($d) => ['href' => $d['href'], 'text' => $d['text'], 'action' => 'Pay']);
        $waiting = $u->memberships()->where('status', 'pending')->with('association:id,name')->get()
            ->map(fn ($m) => ['href' => "/groups/associations/{$m->association_id}", 'text' => "Request to join {$m->association?->name} sent. Waiting for its leaders.", 'action' => null])
            ->concat($u->clubMemberships()->where('status', 'pending')->with('club:id,name')->get()
                ->map(fn ($m) => ['href' => "/groups/clubs/{$m->club_id}", 'text' => "Request to join {$m->club?->name} sent. Waiting for its leaders.", 'action' => null]));

        return $unpaid->concat($waiting)->values()->all();
    }

    private function programmeCard(Programme $p): array
    {
        return [
            'id' => $p->id, 'title' => $p->title, 'by' => ($p->club ?? $p->association)?->name ?? 'Student Affairs',
            'when' => $p->starts_at?->format('D j M'), 'fee_kobo' => $p->fee_kobo, 'billing_period' => $p->billing_period,
            'banner' => $p->banner_file_id ? "/files/{$p->banner_file_id}" : null,
            'spots_left' => $p->capacity !== null ? max(0, $p->capacity - ($p->taken ?? 0)) : null,
        ];
    }

    /** Programmes with how many have registered, for the people who run them. */
    private function programmeRows($query): array
    {
        return $query->with('association:id,name', 'club:id,name')
            ->withCount(['registrations as taken' => fn ($r) => $r->whereIn('status', ['confirmed', 'pending_payment'])])
            ->get()->map(fn ($p) => [
                'id' => $p->id, 'title' => $p->title, 'status' => $p->status, 'by' => ($p->club ?? $p->association)?->name ?? 'Student Affairs',
                'when' => $p->starts_at?->format('D j M'), 'day' => $p->starts_at?->format('j'), 'mon' => $p->starts_at?->format('M'), 'taken' => $p->taken, 'capacity' => $p->capacity,
            ])->all();
    }

    /** When a club meets, in words: its regular meeting if it has one, otherwise what its leaders wrote. */
    private function meets($club): ?string
    {
        if ($club->hasTool('meetings') && ($s = $club->schedules()->where('is_active', true)->first())) {
            return $s->summary(false);
        }

        return $club->meeting_info ? \Illuminate\Support\Str::limit(strtok($club->meeting_info, "\n"), 40) : null;
    }

    /** The kinds that exist (association types or club interests), with how many of each. */
    private function kinds($model, string $column, array $labels): array
    {
        return $model::where('status', 'active')->selectRaw("{$column} as k, count(*) as n")->groupBy($column)->orderByDesc('n')->get()
            ->map(fn ($r) => ['key' => $r->k, 'label' => $labels[$r->k] ?? ucfirst((string) $r->k), 'count' => $r->n])->all();
    }

    private function groupProgrammes($groups)
    {
        $aIds = $groups->filter(fn ($g) => $g instanceof Association)->pluck('id');
        $cIds = $groups->filter(fn ($g) => $g instanceof \App\Models\Club)->pluck('id');

        return Programme::where(fn ($w) => $w->whereIn('club_id', $cIds)->orWhere(fn ($x) => $x->whereNull('club_id')->whereIn('association_id', $aIds)));
    }

    /** An association or club as the home screen shows it. */
    private function groupCard($g, bool $manage = false): array
    {
        $isClub = $g instanceof \App\Models\Club;
        $kind = $isClub ? 'clubs' : 'associations';

        return [
            'id' => $g->id, 'kind' => $kind, 'href' => "/groups/{$kind}/{$g->id}", 'name' => $g->name, 'logo' => $g->logoUrl(),
            'label' => $isClub ? (\App\Models\Club::CATEGORIES[$g->category] ?? 'Club') : (Association::TYPES[$g->type] ?? 'Association'),
            'parent' => $isClub ? $g->association?->name : null,
            'members' => $g->members_count ?? GroupService::memberCount($g),
            'key' => $isClub ? $g->category : $g->type,
            'about' => \Illuminate\Support\Str::limit((string) $g->description, 90),
            'meets' => $isClub ? $this->meets($g) : null,
        ] + ($manage ? ['pending' => $g->memberships()->where('status', 'pending')->count(), 'status' => $g->status] : []);
    }
}

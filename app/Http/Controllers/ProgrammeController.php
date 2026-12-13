<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\{Association, AuditLog, Payment, Programme, ProgrammeSession, Registration, User};
use App\Notifications\GenericNotification;
use App\Services\FileService;
use App\Services\PaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ProgrammeController extends Controller
{
    public function index(Request $request)
    {
        $u = $this->viewer($request);
        $q = Programme::query()->with('association:id,name', 'club:id,name')->withCount(['registrations as taken' => fn ($r) => $r->whereIn('status', ['confirmed', 'pending_payment'])]);

        $scope = $u->exists ? $request->query('scope', 'all') : 'all';
        if ($scope === 'mine') {
            $q->where(fn ($w) => $w->whereHas('registrations', fn ($r) => $r->where('user_id', $u->id))->orWhere('coordinator_id', $u->id)
                ->orWhere(fn ($g) => $g->whereNull('club_id')->whereIn('association_id', $u->executiveAssociationIds()))->orWhereIn('club_id', $u->executiveClubIds()));
        } elseif (! $u->isAdmin()) {
            $q->where(fn ($w) => $w->whereIn('status', ['open', 'closed'])
                ->orWhere('coordinator_id', $u->id)->orWhere(fn ($g) => $g->whereNull('club_id')->whereIn('association_id', $u->executiveAssociationIds()))->orWhereIn('club_id', $u->executiveClubIds()));
        }
        if ($s = trim((string) $request->query('q'))) {
            $q->where('title', 'like', "%{$s}%");
        }
        $q->orderByRaw("status = 'open' desc")->orderBy('starts_at');

        $myIds = Registration::where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->pluck('status', 'programme_id');

        return Inertia::render('Programmes/Index', [
            'programmes' => $q->paginate(12)->withQueryString()->through(fn ($p) => $this->card($p, $myIds[$p->id] ?? null)),
            'filters' => ['q' => $s ?? '', 'scope' => $scope],
            'canCreate' => $u->can('create', Programme::class),
        ]);
    }

    private function card(Programme $p, ?string $myStatus = null): array
    {
        return [
            'id' => $p->id, 'title' => $p->title, 'status' => $p->status, 'association' => ($p->club ?? $p->association)?->name,
            'starts_at' => $p->starts_at?->format('D, j M · g:i A'), 'fee_kobo' => $p->fee_kobo, 'billing_period' => $p->billing_period,
            'banner' => $p->banner_file_id ? "/files/{$p->banner_file_id}" : null,
            'spots_left' => $p->capacity !== null ? max(0, $p->capacity - ($p->taken ?? 0)) : null, 'my_status' => $myStatus,
        ];
    }

    public function show(Request $request, Programme $programme)
    {
        $u = $this->viewer($request);
        abort_unless($this->viewerCan($request, 'view', $programme), 403);
        $programme->load(['association:id,name', 'club:id,name', 'coordinator:id,name', 'sessions']);
        $reg = Registration::where('programme_id', $programme->id)->where('user_id', $u->id)->first();
        $period = PaymentService::currentPeriod($programme);
        $paidThisPeriod = $reg && $programme->isPaid() && Payment::where('registration_id', $reg->id)->where('period', $period)->where('status', 'success')->exists();
        $manage = $u->can('manage', $programme);

        return Inertia::render('Programmes/Show', [
            'programme' => [
                ...$this->card($programme->loadCount(['registrations as taken' => fn ($r) => $r->whereIn('status', ['confirmed', 'pending_payment'])])),
                'description' => $programme->description, 'venue' => $programme->venue, 'coordinator' => $programme->coordinator?->name,
                'ends_at' => $programme->ends_at?->format('D, j M · g:i A'), 'capacity' => $programme->capacity,
                'sessions' => $programme->sessions->map(fn ($s) => ['id' => $s->id, 'title' => $s->title, 'venue' => $s->venue, 'notes' => $s->notes,
                    'when' => $s->starts_at->format('D, j M · g:i A'), 'past' => $s->starts_at->isPast()]),
            ],
            'registration' => $reg ? ['status' => $reg->status, 'paid_this_period' => $paidThisPeriod] : null,
            'canManage' => $manage,
            'canRegister' => $programme->status === 'open' && $u->hasRole(Role::Student, Role::Leader, Role::Coordinator, Role::Admin),
            'participantCount' => $manage ? $programme->registrations()->whereIn('status', ['confirmed', 'pending_payment'])->count() : null,
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', Programme::class);

        return Inertia::render('Programmes/Form', ['programme' => null, ...$this->formOptions($request->user())]);
    }

    public function edit(Request $request, Programme $programme)
    {
        $this->authorize('manage', $programme);

        return Inertia::render('Programmes/Form', [
            'programme' => [...$programme->only(['id', 'title', 'description', 'venue', 'status', 'capacity', 'billing_period', 'association_id', 'club_id', 'coordinator_id']),
                'fee' => $programme->fee_kobo / 100, 'starts_at' => $programme->starts_at?->format('Y-m-d\TH:i'), 'ends_at' => $programme->ends_at?->format('Y-m-d\TH:i'),
                'banner' => $programme->banner_file_id ? "/files/{$programme->banner_file_id}" : null],
            ...$this->formOptions($request->user()),
        ]);
    }

    private function formOptions(User $u): array
    {
        $groups = collect();
        $a = $u->isAdmin() ? Association::where('status', 'active')->orderBy('name')->get() : Association::whereIn('id', array_merge($u->executiveAssociationIds(), $u->coordinatedGroups()['associations']))->get();
        $c = $u->isAdmin() ? \App\Models\Club::where('status', 'active')->orderBy('name')->get() : \App\Models\Club::whereIn('id', array_merge($u->executiveClubIds(), $u->coordinatedGroups()['clubs']))->get();
        $groups = $a->map(fn ($g) => ['value' => "association:{$g->id}", 'name' => $g->name.' (association)'])->merge($c->map(fn ($g) => ['value' => "club:{$g->id}", 'name' => $g->name.' (club)']))->values();

        return [
            'groups' => $groups,
            'coordinators' => $u->isAdmin() ? User::where('role', Role::Coordinator)->orderBy('name')->get(['id', 'name']) : [],
            'canPublish' => ! $u->hasRole(Role::Leader),
        ];
    }

    public function store(Request $request)
    {
        $this->authorize('create', Programme::class);
        $data = $this->validated($request);
        $programme = DB::transaction(function () use ($request, $data) {
            $p = Programme::create($data);
            $this->saveBanner($request, $p);

            return $p;
        });
        AuditLog::record('programme.created', $programme);

        return redirect("/programmes/{$programme->id}")->with('success', 'Programme created.');
    }

    public function update(Request $request, Programme $programme)
    {
        $this->authorize('manage', $programme);
        $data = $this->validated($request, $programme);
        $programme->update($data);
        $this->saveBanner($request, $programme);
        AuditLog::record('programme.updated', $programme);

        return redirect("/programmes/{$programme->id}")->with('success', 'Programme saved.');
    }

    private function validated(Request $request, ?Programme $existing = null): array
    {
        $u = $request->user();
        $v = $request->validate([
            'title' => 'required|string|max:150', 'description' => 'nullable|string|max:5000', 'venue' => 'nullable|string|max:150',
            'status' => 'nullable|in:draft,open,closed,archived', 'capacity' => 'nullable|integer|min:1|max:100000',
            'fee' => 'nullable|numeric|min:0|max:10000000', 'billing_period' => 'nullable|in:monthly',
            'starts_at' => 'nullable|date', 'ends_at' => 'nullable|date|after_or_equal:starts_at',
            'association_id' => 'nullable|exists:associations,id', 'club_id' => 'nullable|exists:clubs,id', 'coordinator_id' => 'nullable|exists:users,id',
            'banner' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        // A programme belongs to one club OR one association. Club programmes are not managed by the parent association.
        if (! empty($v['club_id'])) {
            $v['association_id'] = null;
        }
        // Leaders and group coordinators can only use their own groups, and cannot publish.
        if ($u->hasRole(Role::Leader)) {
            $ok = ! empty($v['club_id']) ? in_array((int) $v['club_id'], $u->executiveClubIds(), true) : in_array((int) ($v['association_id'] ?? 0), $u->executiveAssociationIds(), true);
            abort_unless($ok, 403);
            $v['status'] = $existing?->status ?? 'draft';
            unset($v['coordinator_id']);
        } elseif ($u->hasRole(Role::Coordinator)) {
            $g = $u->coordinatedGroups();
            if ($existing) {
                unset($v['association_id'], $v['club_id']);
            } else {
                $ok = ! empty($v['club_id']) ? in_array((int) $v['club_id'], $g['clubs'], true) : in_array((int) ($v['association_id'] ?? 0), $g['associations'], true);
                abort_unless($ok, 403);
                $v['coordinator_id'] = $u->id;
            }
            $v['status'] = $existing?->status ?? 'draft';
            unset($v['coordinator_id_input']);
        } elseif (! empty($v['coordinator_id'])) {
            abort_unless(User::whereKey($v['coordinator_id'])->where('role', Role::Coordinator)->exists(), 422);
        }

        $v['fee_kobo'] = (int) round(((float) ($v['fee'] ?? 0)) * 100);
        $v['billing_period'] = $v['fee_kobo'] > 0 ? ($v['billing_period'] ?? null) : null;
        $v['status'] ??= 'draft';
        unset($v['fee'], $v['banner']);

        return $v;
    }

    private function saveBanner(Request $request, Programme $p): void
    {
        if ($request->hasFile('banner')) {
            $file = app(FileService::class)->store($request->file('banner'), true, $p);
            $p->update(['banner_file_id' => $file->id]);
        }
    }

    /** Join a programme. Free: confirmed immediately. Paid: reserved as pending_payment until verified payment. */
    public function register(Request $request, Programme $programme)
    {
        $u = $request->user();
        abort_unless($programme->status === 'open', 403);

        $result = DB::transaction(function () use ($u, $programme) {
            $p = Programme::whereKey($programme->id)->lockForUpdate()->first();
            if (Registration::where('programme_id', $p->id)->where('user_id', $u->id)->whereIn('status', ['confirmed', 'pending_payment'])->exists()) {
                return ['info', 'You have already joined this programme.'];
            }
            if ($p->isFull()) {
                return ['error', 'Sorry, this programme is full.'];
            }
            Registration::updateOrCreate(['programme_id' => $p->id, 'user_id' => $u->id], ['status' => $p->isPaid() ? 'pending_payment' : 'confirmed']);

            return ['success', $p->isPaid() ? 'Spot reserved. Complete payment to confirm it.' : "You're in! See you there."];
        });

        return back()->with($result[0] === 'info' ? 'success' : $result[0], $result[1]);
    }

    public function cancel(Request $request, Programme $programme)
    {
        Registration::where('programme_id', $programme->id)->where('user_id', $request->user()->id)->update(['status' => 'cancelled']);

        return back()->with('success', 'You have left this programme.');
    }

    public function participants(Request $request, Programme $programme)
    {
        $this->authorize('manage', $programme);
        $rows = $programme->registrations()->with('user:id,name,email,phone,student_id')->whereIn('status', ['confirmed', 'pending_payment'])->latest()->get()
            ->map(fn ($r) => ['id' => $r->id, 'name' => $r->user->name, 'student_id' => $r->user->student_id, 'phone' => $r->user->phone, 'status' => $r->status]);

        return Inertia::render('Programmes/Participants', ['programme' => $programme->only('id', 'title', 'capacity'), 'participants' => $rows]);
    }

    public function storeSession(Request $request, Programme $programme)
    {
        $this->authorize('manage', $programme);
        $data = $request->validate(['title' => 'required|string|max:150', 'venue' => 'nullable|string|max:150', 'starts_at' => 'required|date', 'ends_at' => 'nullable|date|after_or_equal:starts_at', 'notes' => 'nullable|string|max:1000']);
        $session = $programme->sessions()->create($data);

        $ids = $programme->registrations()->whereIn('status', ['confirmed', 'pending_payment'])->pluck('user_id');
        User::whereIn('id', $ids)->get()->each->notify(new GenericNotification("New session: {$programme->title}", $session->title.' · '.$session->starts_at->format('D j M, g:i A'), "/programmes/{$programme->id}"));

        return back()->with('success', 'Session added and participants notified.');
    }

    public function destroySession(Request $request, ProgrammeSession $session)
    {
        $this->authorize('manage', $session->programme);
        $session->delete();

        return back()->with('success', 'Session removed.');
    }
}

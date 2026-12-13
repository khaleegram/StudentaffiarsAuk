<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\{Association, AssociationMembership, AuditLog, Payment, Programme, Proposal, Registration, StudentRequest, User};
use App\Mail\InvitationMail;
use App\Models\Invitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Index', ['counts' => [
            'users' => User::count(), 'associations' => Association::count(), 'pending_groups' => \App\Models\Club::where('status', 'pending')->count(),
            'pending_proposals' => Proposal::where('status', 'submitted')->count(), 'open_requests' => StudentRequest::where('status', 'open')->count(),
        ]]);
    }

    // ---- Users ----
    public function users(Request $request)
    {
        $q = User::query()->orderBy('name');
        if ($s = trim((string) $request->query('q'))) {
            $q->where(fn ($w) => $w->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%")->orWhere('student_id', 'like', "%{$s}%"));
        }
        if ($r = $request->query('role')) {
            $q->where('role', $r);
        }

        return Inertia::render('Admin/Users', [
            'users' => $q->paginate(20)->withQueryString()->through(fn ($u) => ['id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'role' => $u->role->value, 'is_active' => $u->is_active, 'student_id' => $u->student_id]),
            'counts' => User::selectRaw('role, count(*) as n')->groupBy('role')->pluck('n', 'role'), 'filters' => ['q' => $s ?? '', 'role' => $r ?? ''], 'roles' => array_map(fn ($r) => $r->value, Role::cases()),
        ]);
    }

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120', 'email' => 'required|email|max:190|unique:users', 'role' => ['required', Rule::enum(Role::class)],
            'password' => ['nullable', Password::min(8)],
        ]);
        $temp = $data['password'] ?? Str::password(12, symbols: false);
        $user = User::create([...$data, 'password' => $temp]);
        AuditLog::record('user.created', $user, ['role' => $data['role']]);

        return back()->with('success', "Account created. Temporary password: {$temp}");
    }

    public function invitations()
    {
        return Inertia::render('Admin/Invitations', [
            'roles' => array_map(fn ($r) => $r->value, Role::cases()),
            'associations' => Association::orderBy('name')->get(['id', 'name']),
            'invitations' => Invitation::with('association')->latest()->limit(50)->get()->map(fn ($i) => [
                'id' => $i->id, 'email' => $i->email, 'role' => $i->role->value, 'association' => $i->association?->name,
                'status' => $i->accepted_at ? 'accepted' : ($i->expires_at->isPast() ? 'expired' : 'pending'),
                'expires' => $i->expires_at->format('j M Y'),
            ]),
        ]);
    }

    public function invite(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email|max:190|unique:users,email', 'role' => ['required', Rule::enum(Role::class)],
            'association_id' => 'nullable|exists:associations,id', 'position' => 'nullable|string|max:80',
        ]);
        Invitation::where('email', $data['email'])->whereNull('accepted_at')->delete();
        $token = Str::random(48);
        $inv = Invitation::create([...$data, 'token_hash' => Invitation::hash($token), 'invited_by' => $request->user()->id, 'expires_at' => now()->addDays(7)]);
        $link = url('/invite/'.$token);
        AuditLog::record('invite.sent', $inv, ['email' => $data['email'], 'role' => $data['role']]);

        try {
            Mail::to($data['email'])->send(new InvitationMail($inv->load('association'), $link));
        } catch (\Throwable $e) {
            report($e);

            return back()->with('success', "Email could not be sent. Share this link yourself (valid 7 days): {$link}");
        }

        return back()->with('success', "Invitation sent to {$data['email']}.");
    }

    public function revokeInvite(Invitation $invitation)
    {
        $invitation->delete();

        return back()->with('success', 'Invitation cancelled.');
    }

    public function updateUser(Request $request, User $user)
    {
        $data = $request->validate(['role' => ['sometimes', Rule::enum(Role::class)], 'is_active' => 'sometimes|boolean']);
        abort_if($user->id === $request->user()->id, 422, 'You cannot change your own role or status.');
        $user->update($data);
        AuditLog::record('user.updated', $user, $data);

        return back()->with('success', 'User updated.');
    }

    // ---- Associations ----
    public function associations()
    {
        return Inertia::render('Admin/Associations', [
            'associations' => Association::withCount('memberships')->orderBy('name')->get()->map(fn ($a) => ['id' => $a->id, 'name' => $a->name, 'members' => $a->memberships_count, 'is_active' => $a->is_active]),
        ]);
    }

    public function storeAssociation(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:120|unique:associations', 'type' => ['required', Rule::in(array_keys(Association::TYPES))], 'description' => 'nullable|string|max:2000']);
        $a = Association::create([...$data, 'slug' => \App\Services\GroupService::slug($data['name'], Association::class), 'status' => 'active', 'created_by' => $request->user()->id]);
        AuditLog::record('association.created', $a);

        return redirect("/groups/associations/{$a->id}/members")->with('success', 'Association created. Now add its leaders.');
    }

    public function association(Association $association)
    {
        return Inertia::render('Admin/Association', [
            'association' => $association->only('id', 'name', 'description'),
            'members' => $association->memberships()->with('user:id,name,email')->orderByDesc('is_executive')->get()->map(fn ($m) => [
                'id' => $m->id, 'name' => $m->user->name, 'email' => $m->user->email, 'position' => $m->position, 'is_executive' => $m->is_executive, 'tenure_end' => $m->tenure_end?->format('j M Y')]),
        ]);
    }

    public function storeMember(Request $request, Association $association)
    {
        $data = $request->validate(['email' => 'required|email|exists:users,email', 'position' => 'required|string|max:80', 'is_executive' => 'boolean', 'tenure_end' => 'nullable|date']);
        $user = User::where('email', $data['email'])->firstOrFail();
        $m = AssociationMembership::updateOrCreate(['association_id' => $association->id, 'user_id' => $user->id, 'position' => $data['position']],
            ['is_executive' => $data['is_executive'] ?? false, 'tenure_start' => now()->toDateString(), 'tenure_end' => $data['tenure_end'] ?? null]);
        // Executives need the leader role to see the leadership interface.
        if ($m->is_executive && $user->role === Role::Student) {
            $user->update(['role' => Role::Leader]);
        }
        AuditLog::record('membership.saved', $m, ['association' => $association->name, 'user' => $user->email]);

        return back()->with('success', 'Member saved.');
    }

    public function destroyMember(AssociationMembership $membership)
    {
        AuditLog::record('membership.removed', $membership);
        $membership->delete();

        return back()->with('success', 'Member removed.');
    }

    // ---- Coordinator appointment ----
    public function coordinators()
    {
        return Inertia::render('Admin/Coordinators', [
            'coordinators' => User::where('role', Role::Coordinator)->orderBy('name')->get(['id', 'name', 'email'])->map(fn ($u) => [...$u->only('id', 'name', 'email'), 'programmes' => Programme::where('coordinator_id', $u->id)->pluck('title')]),
            'programmes' => Programme::orderBy('title')->get(['id', 'title', 'coordinator_id']),
        ]);
    }

    public function appoint(Request $request)
    {
        $data = $request->validate(['email' => 'required|email|exists:users,email', 'programme_id' => 'required|exists:programmes,id']);
        $user = User::where('email', $data['email'])->firstOrFail();
        abort_if($user->isAdmin(), 422);
        if ($user->role !== Role::Coordinator) {
            $user->update(['role' => Role::Coordinator]);
        }
        $programme = Programme::findOrFail($data['programme_id']);
        $programme->update(['coordinator_id' => $user->id]);
        AuditLog::record('coordinator.appointed', $programme, ['user' => $user->email]);
        $user->notify(new \App\Notifications\GenericNotification('You are now a coordinator', $programme->title, "/programmes/{$programme->id}"));

        return back()->with('success', "{$user->name} now coordinates {$programme->title}.");
    }

    // ---- Reports & audit ----
    public function reports()
    {
        $programmes = Programme::withCount([
            'registrations as confirmed' => fn ($q) => $q->where('status', 'confirmed'),
            'registrations as pending' => fn ($q) => $q->where('status', 'pending_payment'),
        ])->orderByDesc('confirmed')->limit(50)->get();
        $revenue = Payment::where('status', 'success')->select('programme_id', DB::raw('sum(amount_kobo) as total'))->groupBy('programme_id')->pluck('total', 'programme_id');

        return Inertia::render('Admin/Reports', [
            'totals' => [
                'students' => User::where('role', Role::Student)->count(), 'registrations' => Registration::where('status', 'confirmed')->count(),
                'revenue_kobo' => (int) Payment::where('status', 'success')->sum('amount_kobo'), 'open_requests' => StudentRequest::where('status', 'open')->count(),
            ],
            'programmes' => $programmes->map(fn ($p) => ['id' => $p->id, 'title' => $p->title, 'status' => $p->status, 'confirmed' => $p->confirmed, 'pending' => $p->pending, 'capacity' => $p->capacity, 'revenue_kobo' => (int) ($revenue[$p->id] ?? 0)]),
        ]);
    }

    public function audit()
    {
        return Inertia::render('Admin/Audit', ['logs' => AuditLog::latest('created_at')->latest('id')->paginate(30)->through(function ($l) {
            $u = $l->user_id ? User::find($l->user_id) : null;

            return ['id' => $l->id, 'action' => $l->action, 'user' => $u?->name ?? 'System', 'meta' => $l->meta, 'when' => $l->created_at->format('j M Y, g:i A')];
        })]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Mail\InvitationMail;
use App\Models\{Association, AuditLog, Club, Invitation, User};
use App\Notifications\GenericNotification;
use App\Services\{FileService, GroupService};
use Illuminate\Http\Request;
use Illuminate\Support\{Facades\Mail, Str};
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Everything leaders (and admins) do to run an association or a club. */
class GroupManageController extends Controller
{
    private function managed(Request $request, string $kind, int $id): Association|Club
    {
        $g = GroupService::resolve($kind, $id);
        abort_unless($request->user()->canManageGroup($g), 403);

        return $g;
    }

    /** Like managed(), but only for people who may change a group's leaders (not coordinators). */
    private function led(Request $request, string $kind, int $id): Association|Club
    {
        $g = GroupService::resolve($kind, $id);
        abort_unless($request->user()->canLeadGroup($g), 403);

        return $g;
    }

    private function canStartClub($u): bool
    {
        return $u->isAdmin() || $u->executiveAssociationIds() !== [];
    }

    private function mini($g, string $kind): array
    {
        $pending = $g->memberships()->where('status', 'pending')->count();

        return ['id' => $g->id, 'kind' => $kind, 'name' => $g->name, 'status' => $g->status, 'members' => GroupService::memberCount($g), 'pending' => $pending, 'logo' => $g->logoUrl(),
            'label' => $kind === 'clubs' ? (Club::CATEGORIES[$g->category] ?? 'Club') : (Association::TYPES[$g->type] ?? 'Association')];
    }

    /** "My groups": what I lead and what I belong to. */
    public function mine(Request $request)
    {
        $u = $request->user();
        $leadA = $u->isAdmin() ? collect() : Association::whereIn('id', $u->executiveAssociationIds())->get();
        $leadC = $u->isAdmin() ? collect() : Club::whereIn('id', $u->executiveClubIds())->get();
        $inA = Association::whereIn('id', $u->memberships()->where('status', 'active')->where('is_executive', false)->pluck('association_id'))->get();
        $inC = Club::whereIn('id', $u->clubMemberships()->where('status', 'active')->where('is_executive', false)->pluck('club_id'))->get();
        $waiting = collect($u->memberships()->where('status', 'pending')->with('association:id,name')->get()->map(fn ($m) => ['kind' => 'associations', 'id' => $m->association_id, 'name' => $m->association->name]))
            ->merge($u->clubMemberships()->where('status', 'pending')->with('club:id,name')->get()->map(fn ($m) => ['kind' => 'clubs', 'id' => $m->club_id, 'name' => $m->club->name]));

        $co = $u->coordinatedGroups();
        $coordA = Association::whereIn('id', $co['associations'])->get();
        $coordC = Club::whereIn('id', $co['clubs'])->get();

        return Inertia::render('Groups/Mine', [
            'coordinating' => $coordA->map(fn ($g) => $this->mini($g, 'associations'))->merge($coordC->map(fn ($g) => $this->mini($g, 'clubs')))->values(),
            'leading' => $leadA->map(fn ($g) => $this->mini($g, 'associations'))->merge($leadC->map(fn ($g) => $this->mini($g, 'clubs')))->values(),
            'member' => $inA->map(fn ($g) => $this->mini($g, 'associations'))->merge($inC->map(fn ($g) => $this->mini($g, 'clubs')))->values(),
            'waiting' => $waiting->values(),
            'canCreateClub' => $this->canStartClub($u),
        ]);
    }

    public function createClub(Request $request)
    {
        $u = $request->user();
        abort_unless($this->canStartClub($u), 403);

        return Inertia::render('Groups/ClubCreate', [
            'canBeIndependent' => $u->isAdmin(),
            'associations' => ($u->isAdmin() ? Association::where('status', 'active') : Association::whereIn('id', $u->executiveAssociationIds()))->orderBy('name')->get(['id', 'name']),
            'categories' => Club::CATEGORIES, 'policies' => Club::JOIN_POLICIES, 'preset' => (int) $request->query('association'),
        ]);
    }

    public function storeClub(Request $request, FileService $files)
    {
        $u = $request->user();
        abort_unless($this->canStartClub($u), 403);
        $data = $request->validate([
            'name' => 'required|string|max:120|unique:clubs,name', 'category' => ['required', Rule::in(array_keys(Club::CATEGORIES))],
            'description' => 'required|string|min:20|max:3000', 'motto' => 'nullable|string|max:160', 'meeting_info' => 'nullable|string|max:500',
            'contact_email' => 'nullable|email|max:190', 'contact_phone' => 'nullable|string|max:30',
            'join_policy' => ['required', Rule::in(array_keys(Club::JOIN_POLICIES))], 'association_id' => 'nullable|exists:associations,id',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
        ], ['description.min' => 'Please describe the club in at least 20 characters so students know what it is about.']);

        $assoc = ! empty($data['association_id']) ? Association::findOrFail($data['association_id']) : null;
        // Only Student Affairs (independent clubs) and association leaders (clubs under their association) create clubs.
        abort_if(! $assoc && ! $u->isAdmin(), 403, 'Choose the association this club belongs to.');
        abort_if($assoc && ! $u->canLeadGroup($assoc), 403, 'Only leaders of that association can start a club under it.');

        $status = 'active';
        $club = Club::create([...collect($data)->except('logo')->all(), 'slug' => GroupService::slug($data['name'], Club::class), 'status' => $status, 'created_by' => $u->id]);
        if ($request->hasFile('logo')) {
            $club->update(['logo_file_id' => $files->store($request->file('logo'), true, $club)->id]);
        }
        if (! $u->isAdmin()) {
            GroupService::makeExecutive($club, $u, 'President');
        }
        AuditLog::record('club.created', $club, ['status' => $status]);

        return redirect(GroupService::url($club).'/tools')->with('success', 'Club created. Add its details and switch on what it needs.');
    }

    public function edit(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $isClub = $kind === 'clubs';

        return Inertia::render('Groups/Edit', [
            'kind' => $kind, 'canRename' => $request->user()->isAdmin() || $isClub,
            'group' => ['id' => $g->id, 'name' => $g->name, 'short_name' => $g->short_name ?? '', 'motto' => $g->motto ?? '', 'description' => $g->description ?? '', 'meeting_info' => $g->meeting_info ?? '', 'contact_email' => $g->contact_email ?? '', 'contact_phone' => $g->contact_phone ?? '',
                'founded_year' => $g->founded_year ?? '', 'join_policy' => $g->join_policy, 'category' => $isClub ? $g->category : $g->type, 'logo' => $g->logoUrl()],
            'categories' => $isClub ? Club::CATEGORIES : Association::TYPES, 'policies' => $g::JOIN_POLICIES,
        ]);
    }

    public function update(Request $request, string $kind, int $id, FileService $files)
    {
        $g = $this->managed($request, $kind, $id);
        $isClub = $kind === 'clubs';
        $u = $request->user();
        $rules = [
            'motto' => 'nullable|string|max:160', 'description' => 'required|string|min:20|max:3000', 'meeting_info' => 'nullable|string|max:500',
            'contact_email' => 'nullable|email|max:190', 'contact_phone' => 'nullable|string|max:30',
            'join_policy' => ['required', Rule::in(array_keys($g::JOIN_POLICIES))], 'logo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
        ];
        if ($isClub) {
            $rules += ['name' => ['required', 'string', 'max:120', Rule::unique('clubs', 'name')->ignore($g->id)], 'category' => ['required', Rule::in(array_keys(Club::CATEGORIES))]];
        } else {
            $rules += ['short_name' => 'nullable|string|max:30', 'founded_year' => 'nullable|integer|min:1900|max:'.date('Y')];
            if ($u->isAdmin()) {
                $rules += ['name' => ['required', 'string', 'max:120', Rule::unique('associations', 'name')->ignore($g->id)], 'category' => ['required', Rule::in(array_keys(Association::TYPES))]];
            }
        }
        $data = $request->validate($rules);
        $update = collect($data)->except(['logo', 'category'])->all();
        if (isset($data['category'])) {
            $update[$isClub ? 'category' : 'type'] = $data['category'];
        }
        $g->update($update);
        if ($request->hasFile('logo')) {
            $g->update(['logo_file_id' => $files->store($request->file('logo'), true, $g)->id]);
        }
        AuditLog::record($kind.'.updated', $g);

        return redirect(GroupService::url($g))->with('success', 'Saved.');
    }

    // ---- People ----

    public function members(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $rows = fn ($status) => $g->memberships()->with('user:id,name,email,student_id,phone')->where('status', $status)->orderByDesc('is_executive')->orderBy('id')->get()
            ->map(fn ($m) => ['id' => $m->id, 'name' => $m->user->name, 'reg_no' => $m->user->student_id, 'phone' => $m->user->phone, 'position' => $m->position, 'executive' => (bool) $m->is_executive, 'level_id' => $m->level_id, 'answers' => $m->answers ?? [], 'since' => $m->joined_at?->format('j M Y')]);

        return Inertia::render('Groups/Members', [
            'canLead' => $request->user()->canLeadGroup($g),
            'levels' => $g->hasTool('levels') ? $g->levels()->get(['id', 'name']) : [], 'level_label' => $g->level_label,
            'kind' => $kind, 'group' => ['id' => $g->id, 'name' => $g->name, 'coordinator' => $g->coordinator ? ['name' => $g->coordinator->name, 'email' => $g->coordinator->email] : null],
            'pending' => $rows('pending'), 'members' => $rows('active'), 'positions' => GroupService::POSITIONS,
            'invites' => Invitation::where(fn ($q) => $q->where($kind === 'clubs' ? 'club_id' : 'association_id', $g->id))->whereNull('accepted_at')->where('expires_at', '>', now())->get(['id', 'email', 'position', 'as_coordinator']),
        ]);
    }

    public function decide(Request $request, string $kind, int $id, int $membership)
    {
        $g = $this->managed($request, $kind, $id);
        $m = $g->memberships()->with('user')->findOrFail($membership);
        $approve = $request->validate(['decision' => 'required|in:approve,reject'])['decision'] === 'approve';
        if ($approve) {
            $m->update(['status' => 'active', 'joined_at' => now()]);
        } else {
            $m->delete();
        }
        $m->user->notify(new GenericNotification($approve ? "Welcome to {$g->name}" : 'Join request update', $approve ? 'Your request was approved. You are now a member.' : "Your request to join {$g->name} was not approved this time.", GroupService::url($g)));

        return back()->with('success', $approve ? 'Approved.' : 'Request declined.');
    }

    public function updateMember(Request $request, string $kind, int $id, int $membership)
    {
        $g = $this->led($request, $kind, $id);
        $m = $g->memberships()->with('user')->findOrFail($membership);
        $data = $request->validate(['is_executive' => 'required|boolean', 'position' => 'nullable|string|max:80']);
        if (! $data['is_executive'] && $m->is_executive && $g->memberships()->where('is_executive', true)->where('status', 'active')->count() <= 1) {
            return back()->with('error', 'A group needs at least one leader.');
        }
        $m->update($data['is_executive']
            ? ['is_executive' => true, 'position' => $data['position'] ?: 'Executive', 'tenure_start' => $m->tenure_start ?? now()->toDateString(), 'tenure_end' => null]
            : ['is_executive' => false, 'position' => 'member']);
        $m->user->refresh()->syncLeaderRole();
        AuditLog::record($kind.'.leadership', $g, ['user' => $m->user->name, 'executive' => $data['is_executive']]);

        return back()->with('success', 'Updated.');
    }

    public function removeMember(Request $request, string $kind, int $id, int $membership)
    {
        $g = $this->managed($request, $kind, $id);
        $m = $g->memberships()->with('user')->findOrFail($membership);
        abort_if($m->is_executive && ! $request->user()->canLeadGroup($g), 403);
        if ($m->is_executive && $g->memberships()->where('is_executive', true)->where('status', 'active')->count() <= 1) {
            return back()->with('error', 'A group needs at least one leader. Add another leader first.');
        }
        $user = $m->user;
        $m->delete();
        $user->refresh()->syncLeaderRole();

        return back()->with('success', 'Removed.');
    }

    private function sendInvite(Invitation $inv): string
    {
        try {
            Mail::to($inv->email)->send(new InvitationMail($inv->load('association', 'club'), url('/invite/'.$inv->plainToken)));

            return "Invitation sent to {$inv->email}.";
        } catch (\Throwable $e) {
            report($e);

            return 'Saved, but the email could not be sent. Share this link yourself: '.url('/invite/'.$inv->plainToken);
        }
    }

    private function invite(Request $request, Association|Club $g, string $email, Role $role, ?string $position, bool $coordinator): string
    {
        Invitation::where('email', $email)->whereNull('accepted_at')->delete();
        $token = Str::random(48);
        $inv = Invitation::create(['email' => $email, 'role' => $role, 'position' => $position, 'as_coordinator' => $coordinator, 'token_hash' => Invitation::hash($token), 'invited_by' => $request->user()->id, 'expires_at' => now()->addDays(7),
            ...($g instanceof Club ? ['club_id' => $g->id] : ['association_id' => $g->id])]);
        $inv->plainToken = $token;

        return $this->sendInvite($inv);
    }

    /** Add a leader. Existing students are promoted straight away. New people get an email invitation. */
    public function addLeader(Request $request, string $kind, int $id)
    {
        $g = $this->led($request, $kind, $id);
        $data = $request->validate(['email' => 'required|email', 'position' => 'required|string|max:80']);
        $user = User::where('email', $data['email'])->first();
        if (! $user) {
            return back()->with('success', $this->invite($request, $g, $data['email'], Role::Leader, $data['position'], false));
        }
        if (! in_array($user->role->value, ['student', 'leader'], true)) {
            return back()->with('error', 'That account is not a student account, so it cannot be a leader here.');
        }
        GroupService::makeExecutive($g, $user, $data['position']);
        $user->notify(new GenericNotification("You are now a leader of {$g->name}", "Position: {$data['position']}", GroupService::url($g)));
        AuditLog::record($kind.'.leader_added', $g, ['user' => $user->name]);

        return back()->with('success', "{$user->name} is now {$data['position']}.");
    }

    /** Attach an external coordinator (usually a staff member) to a group. */
    public function assignCoordinator(Request $request, string $kind, int $id)
    {
        $g = $this->led($request, $kind, $id);
        $data = $request->validate(['email' => 'required|email']);
        $user = User::where('email', $data['email'])->first();
        if (! $user) {
            return back()->with('success', $this->invite($request, $g, $data['email'], Role::Coordinator, null, true));
        }
        if (! in_array($user->role->value, ['coordinator', 'admin'], true)) {
            return back()->with('error', 'That person has a student account. Ask Student Affairs to make them a coordinator, or invite a different email.');
        }
        $g->update(['coordinator_id' => $user->id]);
        $user->notify(new GenericNotification("You are the coordinator of {$g->name}", 'You can now help run its programmes.', GroupService::url($g)));
        AuditLog::record($kind.'.coordinator', $g, ['user' => $user->name]);

        return back()->with('success', "{$user->name} is now the coordinator.");
    }

    public function removeCoordinator(Request $request, string $kind, int $id)
    {
        $this->led($request, $kind, $id)->update(['coordinator_id' => null]);

        return back()->with('success', 'Coordinator removed.');
    }

    // ---- Admin ----

    public function adminIndex()
    {
        $row = fn ($g, $kind) => ['id' => $g->id, 'kind' => $kind, 'name' => $g->name, 'status' => $g->status, 'by' => $g->creator?->name, 'parent' => $kind === 'clubs' ? $g->association?->name : null, 'icon' => $kind === 'clubs' ? 'c-'.$g->category : 'a-'.$g->type, 'parent_id' => $kind === 'clubs' ? $g->association_id : null, 'logo' => $g->logoUrl(), 'members' => GroupService::memberCount($g), 'when' => $g->created_at->format('j M Y')];

        return Inertia::render('Admin/Groups', [
            'types' => Association::TYPES, 'categories' => Club::CATEGORIES,
            'associations' => Association::with('creator:id,name')->orderBy('name')->get()->map(fn ($g) => $row($g, 'associations')),
            'clubs' => Club::with('creator:id,name', 'association:id,name')->orderByRaw("status = 'pending' desc")->orderBy('name')->get()->map(fn ($g) => $row($g, 'clubs')),
        ]);
    }

    public function setStatus(Request $request, string $kind, int $id)
    {
        $g = GroupService::resolve($kind, $id);
        $status = $request->validate(['status' => 'required|in:active,suspended,pending'])['status'];
        $g->update(['status' => $status]);
        AuditLog::record($kind.'.status', $g, ['status' => $status]);
        if ($status === 'active' && $g->created_by) {
            User::find($g->created_by)?->notify(new GenericNotification("{$g->name} is approved", 'Your group is now live and students can join it.', GroupService::url($g)));
        }

        return back()->with('success', 'Updated.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\{Association, AssociationMembership, Attendance, Club, ClubMembership, Meeting, Programme};
use App\Services\{GroupService, QuranPlanner};
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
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
            'about' => \Illuminate\Support\Str::limit((string) $g->description, 120),
            'label' => $kind === 'clubs' ? (Club::CATEGORIES[$g->category] ?? 'Club') : (Association::TYPES[$g->type] ?? 'Association'),
            'parent' => $kind === 'clubs' ? $g->association?->name : null,
            'key' => $kind === 'clubs' ? $g->category : $g->type,
            'members' => $g->members_count ?? 0, 'logo' => $g->logoUrl(), 'mine' => $mine[$kind][$g->id] ?? null,
        ];
    }

    public function index(Request $request)
    {
        $u = $this->viewer($request);
        $tab = in_array($request->query('tab'), ['associations', 'clubs'], true) ? $request->query('tab') : 'all';
        $q = trim((string) $request->query('q'));
        $filter = (string) $request->query('filter');
        $mine = $this->myStatuses($u);

        $find = fn ($query, string $kind) => $query->where('status', 'active')
            ->withCount(['memberships as members_count' => fn ($m) => $m->where('status', 'active')])
            ->when($q, fn ($w) => $w->where(fn ($x) => $x->where('name', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%")))
            ->when($filter && $tab !== 'all', fn ($w) => $w->where($kind === 'clubs' ? 'category' : 'type', $filter))
            ->orderBy('name');

        if ($tab === 'all') {
            // Everything in one list: associations first (they are the parents), then clubs. Both are small lists.
            $rows = $find(Association::query(), 'associations')->get()->map(fn ($g) => $this->card($g, $mine, 'associations'))
                ->concat($find(Club::with('association:id,name'), 'clubs')->get()->map(fn ($g) => $this->card($g, $mine, 'clubs')))->values();
            $page = max(1, (int) $request->query('page', 1));
            $items = new \Illuminate\Pagination\LengthAwarePaginator($rows->forPage($page, 15)->values(), $rows->count(), 15, $page, ['path' => $request->url(), 'query' => $request->query()]);
        } else {
            $items = $find($tab === 'clubs' ? Club::with('association:id,name') : Association::query(), $tab)->paginate(15)->withQueryString()->through(fn ($g) => $this->card($g, $mine, $tab));
        }

        return Inertia::render('Groups/Index', [
            'tab' => $tab, 'q' => $q, 'filter' => $filter, 'items' => $items,
            'filters' => $tab === 'clubs' ? Club::CATEGORIES : ($tab === 'associations' ? Association::TYPES : []),
            'canCreateClub' => $u->isAdmin() || $u->executiveAssociationIds() !== [],
        ]);
    }

    public function show(Request $request, string $kind, int $id)
    {
        $u = $this->viewer($request);
        $g = GroupService::resolve($kind, $id);
        $manage = $u->canManageGroup($g);
        // Groups still waiting for approval are only visible to their leaders, their creator and admins.
        abort_unless($g->isActive() || $manage || ($u->exists && $g->created_by === $u->id), 404);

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
            'clubs' => $isClub ? [] : $g->clubs()->where('status', 'active')->withCount(['memberships as members_count' => fn ($m) => $m->where('status', 'active')])->orderBy('name')->get()->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'members' => $c->members_count, 'category' => $c->category, 'label' => Club::CATEGORIES[$c->category] ?? 'Club']),
            'programmes' => $programmeQ->limit(6)->get(['id', 'title', 'starts_at', 'fee_kobo', 'billing_period'])->map(fn ($p) => ['id' => $p->id, 'title' => $p->title, 'when' => $p->starts_at?->format('D, j M') ?? 'Date to be announced']),
            'mine' => $membership ? ['status' => $membership->status, 'position' => $membership->position, 'executive' => (bool) $membership->is_executive, 'level' => $membership->level?->name, 'level_id' => $membership->level_id] : null,
            'canManage' => $manage, 'canLead' => $u->canLeadGroup($g),
            'tools' => $g->tools ?? [],
            'info' => $this->toolInfo($g, $membership),
            'needsJoinForm' => $this->needsJoinForm($g),
            'attendance' => $this->myAttendance($g, $membership),
            'quran' => ($g->hasTool('quran') && $membership && $membership->status === 'active') ? $this->myQuran($g, $u) : null,
        ]);
    }

    /** What members and visitors see from a group's tools. */
    private function toolInfo($g, $membership): array
    {
        return [
            'details' => $g->hasTool('details') ? $g->details()->get(['id', 'title', 'icon', 'body']) : [],
            'schedules' => $g->hasTool('meetings') ? $g->schedules()->where('is_active', true)->with('level:id,name')->get()->map(fn ($s) => ['id' => $s->id, 'title' => $s->title, 'summary' => $s->summary(), 'days' => array_map('intval', $s->days ?? []), 'venue' => $s->venue, 'level' => $s->level?->name]) : [],
            'levels' => $g->hasTool('levels') ? $g->levels()->get(['id', 'name', 'portion', 'teacher', 'note', 'is_open', 'quran_lines']) : [],
            'level_label' => $g->level_label,
            'level_choice' => $g->level_choice,
        ];
    }


    /** The surah list for the start-of-recitation picker: [number, verses, name]. */
    private function surahOptions(): array
    {
        return collect(QuranPlanner::surahs())->map(fn ($s, $n) => [$n, $s[0], $s[1]])->values()->all();
    }

    /** Where a member starts (surah, verse, and which way they go), checked. */
    private function quranStartInput(Request $request): array
    {
        $d = $request->validate(['quran_surah' => 'required|integer|min:1|max:114', 'quran_ayah' => 'required|integer|min:1', 'quran_direction' => 'required|in:forward,backward'], [
            'quran_surah.required' => 'Please choose where you start.', 'quran_ayah.required' => 'Please enter the verse you start from.',
        ]);
        if (! QuranPlanner::valid($d['quran_surah'], $d['quran_ayah'])) {
            throw ValidationException::withMessages(['quran_ayah' => 'That surah does not have this verse.']);
        }

        return ['surah' => $d['quran_surah'], 'ayah' => $d['quran_ayah'], 'direction' => $d['quran_direction']];
    }

    /** A member who has no starting place yet sets it themselves; after that only leaders change it. */
    public function quranStart(Request $request, string $kind, int $id)
    {
        $u = $request->user();
        $g = GroupService::resolve($kind, $id);
        abort_unless($g->hasTool('quran') && $g->memberships()->where('user_id', $u->id)->where('status', 'active')->exists(), 403);
        if (($state = QuranPlanner::states($g, [$u->id])[$u->id] ?? null) && $state['tracked']) {
            return back()->with('error', 'Ask a leader to change your place.');
        }
        $s = $this->quranStartInput($request);
        QuranPlanner::setPosition($g, $u->id, $s['surah'], $s['ayah'], $s['direction'], 'start', $u->id);

        return back()->with('success', 'Saved. Your portion is below.');
    }

    /** What a member sees about their own recitation. */
    private function myQuran($g, $u): array
    {
        $st = QuranPlanner::states($g, [$u->id])[$u->id];
        $m = $g->memberships()->with('level:id,quran_lines')->where('user_id', $u->id)->first();

        return [
            'tracked' => $st['tracked'], 'finished' => $st['finished'], 'direction' => $st['direction'], 'last' => $st['last'], 'missed' => $st['missed'],
            'untracked_level' => $g->hasTool('levels') && $m?->level && ! $m->level->quran_lines,
            'portion' => $st['portion'] ? ['label' => $st['portion']['label'], 'lines' => $st['portion']['lines'], 'surah' => $st['portion']['surah'], 'from' => $st['portion']['from'], 'to' => $st['portion']['to']] : null,
            'surahs' => $this->surahOptions(),
        ];
    }

    private function needsJoinForm($g): bool
    {
        return ($g->hasTool('levels') && $g->level_choice === 'student' && $g->levels()->where('is_open', true)->exists())
            || ($g->hasTool('questions') && $g->questions()->exists())
            || $g->hasTool('quran');
    }

    /** "You came 6 of the last 8 meetings." Only counts meetings where attendance was taken. */
    private function myAttendance($g, $membership): ?array
    {
        if (! $membership || $membership->status !== 'active' || ! $g->hasTool('attendance')) {
            return null;
        }
        $meetings = Meeting::whereIn('meeting_schedule_id', $g->schedules()->when($membership->level_id, fn ($q) => $q->where(fn ($w) => $w->whereNull('level_id')->orWhere('level_id', $membership->level_id)), fn ($q) => $q->whereNull('level_id'))->pluck('id'))
            ->where('status', 'held')->whereDate('date', '>=', now()->subDays(90))->whereHas('attendances')->orderByDesc('date')->limit(8)->pluck('id');
        if ($meetings->isEmpty()) {
            return null;
        }
        $came = Attendance::whereIn('meeting_id', $meetings)->where('user_id', $membership->user_id)->whereIn('status', ['present', 'late'])->count();

        return ['came' => $came, 'of' => $meetings->count()];
    }

    /** The "join" screen for groups that ask for a level and/or questions. */
    public function joinForm(Request $request, string $kind, int $id)
    {
        $g = GroupService::resolve($kind, $id);
        abort_unless($g->isActive(), 404);
        if ($g->memberships()->where('user_id', $request->user()->id)->exists() || ! $this->needsJoinForm($g)) {
            return redirect(GroupService::url($g));
        }
        abort_if($g->join_policy === 'invite', 403);

        return Inertia::render('Groups/Join', [
            'kind' => $kind, 'group' => ['id' => $g->id, 'name' => $g->name, 'join_policy' => $g->join_policy],
            'info' => $this->toolInfo($g, null), 'quran' => $g->hasTool('quran'), 'surahs' => $g->hasTool('quran') ? $this->surahOptions() : [],
            'questions' => $g->hasTool('questions') ? $g->questions()->get()->map(fn ($q) => ['id' => $q->id, 'question' => $q->question, 'type' => $q->type, 'options' => $q->options ?? [], 'required' => $q->required]) : [],
        ]);
    }

    /** Validated level and answers for a join, or an error naming the problem. */
    private function joinChoices(Request $request, $g): array
    {
        $levelId = null;
        if ($g->hasTool('levels') && $g->level_choice === 'student' && $g->levels()->where('is_open', true)->exists()) {
            $levelId = (int) $request->input('level_id');
            if (! $g->levels()->where('is_open', true)->whereKey($levelId)->exists()) {
                throw ValidationException::withMessages(['level_id' => "Please choose your {$g->level_label}."]);
            }
        }
        $start = $g->hasTool('quran') ? $this->quranStartInput($request) : null;
        $answers = [];
        if ($g->hasTool('questions')) {
            $given = (array) $request->input('answers', []);
            foreach ($g->questions()->get() as $q) {
                $a = trim((string) ($given[$q->id] ?? ''));
                if ($a === '' && $q->required) {
                    throw ValidationException::withMessages(["answers.{$q->id}" => 'Please answer this.']);
                }
                if ($a !== '' && $q->type === 'choice' && ! in_array($a, $q->options ?? [], true)) {
                    throw ValidationException::withMessages(["answers.{$q->id}" => 'Please pick one of the choices.']);
                }
                if ($a !== '') {
                    $answers[] = ['q' => $q->question, 'a' => mb_substr($a, 0, 500)];
                }
            }
        }

        return [$levelId, $answers, $start];
    }

    public function changeLevel(Request $request, string $kind, int $id)
    {
        $g = GroupService::resolve($kind, $id);
        abort_unless($g->hasTool('levels') && $g->level_choice === 'student', 403);
        $m = $g->memberships()->where('user_id', $request->user()->id)->firstOrFail();
        $level = $g->levels()->where('is_open', true)->findOrFail((int) $request->input('level_id'));
        $m->update(['level_id' => $level->id]);

        return back()->with('success', "You are now in {$level->name}.");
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

        [$levelId, $answers, $start] = $this->joinChoices($request, $g);
        // Joining is instant: nobody has to approve a student. (Invitation-only groups were refused above.)
        $g->memberships()->create(['user_id' => $u->id, 'position' => 'member', 'status' => 'active', 'joined_at' => now(), 'level_id' => $levelId, 'answers' => $answers ?: null]);
        if ($start) {
            QuranPlanner::setPosition($g, $u->id, $start['surah'], $start['ayah'], $start['direction'], 'start', $u->id);
        }

        return redirect(GroupService::url($g))->with('success', "Welcome to {$g->name}!");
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

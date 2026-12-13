<?php

namespace App\Http\Controllers;

use App\Models\{Association, AuditLog, Programme, Proposal, User};
use App\Notifications\GenericNotification;
use App\Services\FileService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProposalController extends Controller
{
    public function index(Request $request)
    {
        $u = $request->user();
        $q = Proposal::with('association:id,name', 'club:id,name', 'submitter:id,name')->latest();
        if (! $u->isAdmin()) {
            $q->where(fn ($w) => $w->whereIn('association_id', $u->executiveAssociationIds())->orWhereIn('club_id', $u->executiveClubIds()));
        } elseif ($s = $request->query('status')) {
            $q->where('status', $s);
        }

        return Inertia::render('Proposals/Index', [
            'proposals' => $q->paginate(15)->withQueryString()->through(fn ($p) => $this->row($p)),
            'isAdmin' => $u->isAdmin(), 'canSubmit' => $u->isGroupExecutive(), 'status' => $request->query('status'),
            'counts' => $u->isAdmin() ? Proposal::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status') : null,
        ]);
    }

    private function row(Proposal $p): array
    {
        return ['id' => $p->id, 'title' => $p->title, 'status' => $p->status, 'association' => ($p->club ?? $p->association)->name, 'by' => $p->submitter->name, 'when' => $p->created_at->diffForHumans()];
    }

    public function create(Request $request)
    {
        $u = $request->user();
        abort_unless($u->isGroupExecutive(), 403);
        $groups = Association::whereIn('id', $u->executiveAssociationIds())->get()->map(fn ($g) => ['value' => "association:{$g->id}", 'name' => $g->name])
            ->merge(\App\Models\Club::whereIn('id', $u->executiveClubIds())->get()->map(fn ($g) => ['value' => "club:{$g->id}", 'name' => $g->name.' (club)']))->values();

        return Inertia::render('Proposals/Create', ['groups' => $groups]);
    }

    public function store(Request $request, FileService $files)
    {
        $u = $request->user();
        $data = $request->validate([
            'group' => ['required', 'regex:/^(association|club):[0-9]+$/'], 'title' => 'required|string|max:150', 'summary' => 'required|string|max:5000',
            'document' => 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:5120',
        ]);
        [$kind, $gid] = explode(':', $data['group']);
        abort_unless(in_array((int) $gid, $kind === 'club' ? $u->executiveClubIds() : $u->executiveAssociationIds(), true), 403);

        $proposal = Proposal::create([$kind === 'club' ? 'club_id' : 'association_id' => (int) $gid, 'title' => $data['title'], 'summary' => $data['summary'], 'submitted_by' => $u->id]);
        if ($request->hasFile('document')) {
            $files->store($request->file('document'), false, $proposal);
        }
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification('New proposal to review', $proposal->title, "/proposals/{$proposal->id}"));

        return redirect("/proposals/{$proposal->id}")->with('success', 'Proposal submitted for review.');
    }

    public function show(Request $request, Proposal $proposal)
    {
        $this->authorize('view', $proposal);
        $proposal->load('association:id,name', 'club:id,name', 'submitter:id,name', 'files');

        return Inertia::render('Proposals/Show', [
            'proposal' => [...$this->row($proposal), 'summary' => $proposal->summary, 'review_note' => $proposal->review_note,
                'files' => $proposal->files->map(fn ($f) => ['id' => $f->id, 'name' => $f->original_name, 'url' => "/files/{$f->id}"])],
            'canReview' => $request->user()->can('review', $proposal) && $proposal->status === 'submitted',
        ]);
    }

    /** Approving creates a draft programme for the association, ready for Student Affairs to complete and publish. */
    public function review(Request $request, Proposal $proposal)
    {
        $this->authorize('review', $proposal);
        abort_unless($proposal->status === 'submitted', 422);
        $data = $request->validate(['decision' => 'required|in:approved,rejected', 'review_note' => 'nullable|string|max:2000']);

        $proposal->update(['status' => $data['decision'], 'review_note' => $data['review_note'] ?? null, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()]);
        $programme = null;
        if ($data['decision'] === 'approved') {
            $programme = Programme::create(['association_id' => $proposal->association_id, 'club_id' => $proposal->club_id, 'title' => $proposal->title, 'description' => $proposal->summary, 'status' => 'draft']);
        }
        AuditLog::record('proposal.'.$data['decision'], $proposal);
        $proposal->submitter->notify(new GenericNotification('Proposal '.$data['decision'], $proposal->title, "/proposals/{$proposal->id}"));

        return $programme ? redirect("/programmes/{$programme->id}/edit")->with('success', 'Approved. A draft programme was created. Complete it and publish when ready.') : back()->with('success', 'Proposal rejected.');
    }
}

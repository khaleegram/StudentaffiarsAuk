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
        $q = Proposal::with('association:id,name', 'submitter:id,name')->latest();
        if (! $u->isAdmin()) {
            $q->whereIn('association_id', $u->executiveAssociationIds());
        } elseif ($s = $request->query('status')) {
            $q->where('status', $s);
        }

        return Inertia::render('Proposals/Index', [
            'proposals' => $q->paginate(15)->withQueryString()->through(fn ($p) => $this->row($p)),
            'isAdmin' => $u->isAdmin(), 'canSubmit' => $u->executiveAssociationIds() !== [], 'status' => $request->query('status'),
        ]);
    }

    private function row(Proposal $p): array
    {
        return ['id' => $p->id, 'title' => $p->title, 'status' => $p->status, 'association' => $p->association->name, 'by' => $p->submitter->name, 'when' => $p->created_at->diffForHumans()];
    }

    public function create(Request $request)
    {
        $ids = $request->user()->executiveAssociationIds();
        abort_if($ids === [], 403);

        return Inertia::render('Proposals/Create', ['associations' => Association::whereIn('id', $ids)->get(['id', 'name'])]);
    }

    public function store(Request $request, FileService $files)
    {
        $u = $request->user();
        $data = $request->validate([
            'association_id' => 'required|exists:associations,id', 'title' => 'required|string|max:150', 'summary' => 'required|string|max:5000',
            'document' => 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:5120',
        ]);
        abort_unless(in_array((int) $data['association_id'], $u->executiveAssociationIds(), true), 403);

        $proposal = Proposal::create(['association_id' => $data['association_id'], 'title' => $data['title'], 'summary' => $data['summary'], 'submitted_by' => $u->id]);
        if ($request->hasFile('document')) {
            $files->store($request->file('document'), false, $proposal);
        }
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification('New proposal to review', $proposal->title, "/proposals/{$proposal->id}"));

        return redirect("/proposals/{$proposal->id}")->with('success', 'Proposal submitted for review.');
    }

    public function show(Request $request, Proposal $proposal)
    {
        $this->authorize('view', $proposal);
        $proposal->load('association:id,name', 'submitter:id,name', 'files');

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
            $programme = Programme::create(['association_id' => $proposal->association_id, 'title' => $proposal->title, 'description' => $proposal->summary, 'status' => 'draft']);
        }
        AuditLog::record('proposal.'.$data['decision'], $proposal);
        $proposal->submitter->notify(new GenericNotification('Proposal '.$data['decision'], $proposal->title, "/proposals/{$proposal->id}"));

        return $programme ? redirect("/programmes/{$programme->id}/edit")->with('success', 'Approved. A draft programme was created. Complete it and publish when ready.') : back()->with('success', 'Proposal rejected.');
    }
}

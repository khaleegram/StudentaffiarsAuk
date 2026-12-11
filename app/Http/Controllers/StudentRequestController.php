<?php

namespace App\Http\Controllers;

use App\Models\{AuditLog, StudentRequest, User};
use App\Notifications\GenericNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StudentRequestController extends Controller
{
    public function index(Request $request)
    {
        $u = $request->user();
        $q = StudentRequest::with('user:id,name')->latest();
        if (! $u->isAdmin()) {
            $q->where('user_id', $u->id);
        } elseif ($s = $request->query('status')) {
            $q->where('status', $s);
        }

        return Inertia::render('Requests/Index', [
            'requests' => $q->paginate(15)->withQueryString()->through(fn ($r) => $this->row($r)),
            'isAdmin' => $u->isAdmin(), 'status' => $request->query('status'),
        ]);
    }

    private function row(StudentRequest $r): array
    {
        return ['id' => $r->id, 'type' => $r->type, 'subject' => $r->subject, 'status' => $r->status, 'from' => $r->user->name, 'when' => $r->created_at->diffForHumans()];
    }

    public function create()
    {
        return Inertia::render('Requests/Create');
    }

    public function store(Request $request)
    {
        $data = $request->validate(['type' => 'required|in:request,complaint,feedback', 'subject' => 'required|string|max:150', 'body' => 'required|string|max:5000']);
        $r = StudentRequest::create([...$data, 'user_id' => $request->user()->id]);
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification('New '.$data['type'], $data['subject'], "/requests/{$r->id}"));

        return redirect("/requests/{$r->id}")->with('success', 'Sent! Student Affairs will reply here.');
    }

    public function show(Request $request, StudentRequest $studentRequest)
    {
        $this->authorize('view', $studentRequest);
        $r = $studentRequest->load('user:id,name');

        return Inertia::render('Requests/Show', ['item' => [...$this->row($r), 'body' => $r->body, 'response' => $r->response], 'canRespond' => $request->user()->can('respond', $r)]);
    }

    public function respond(Request $request, StudentRequest $studentRequest)
    {
        $this->authorize('respond', $studentRequest);
        $data = $request->validate(['response' => 'required|string|max:5000', 'status' => 'required|in:in_review,resolved']);
        $studentRequest->update([...$data, 'responded_by' => $request->user()->id]);
        $studentRequest->user->notify(new GenericNotification('Reply to your '.$studentRequest->type, $studentRequest->subject, "/requests/{$studentRequest->id}"));
        AuditLog::record('request.responded', $studentRequest, ['status' => $data['status']]);

        return back()->with('success', 'Reply sent.');
    }
}

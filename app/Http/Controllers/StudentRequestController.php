<?php

namespace App\Http\Controllers;

use App\Models\{AuditLog, StudentRequest, User};
use App\Notifications\GenericNotification;
use App\Services\FileService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StudentRequestController extends Controller
{
    public function index(Request $request)
    {
        $u = $request->user();
        $q = StudentRequest::with('user:id,name,student_id')->latest();
        if (! $u->isAdmin()) {
            $q->where('user_id', $u->id);
        } else {
            if ($s = $request->query('status')) {
                $q->where('status', $s);
            }
            if ($c = $request->query('category')) {
                $q->where('category', $c);
            }
            if ($t = trim((string) $request->query('q'))) {
                $q->where(fn ($w) => $w->where('requester_reg_no', 'like', "%{$t}%")->orWhere('requester_name', 'like', "%{$t}%")->orWhere('subject', 'like', "%{$t}%"));
            }
        }

        return Inertia::render('Requests/Index', [
            'requests' => $q->paginate(15)->withQueryString()->through(fn ($r) => $this->row($r)),
            'isAdmin' => $u->isAdmin(), 'status' => $request->query('status'), 'category' => $request->query('category'), 'q' => (string) $request->query('q'),
            'categories' => StudentRequest::CATEGORIES,
            'counts' => $u->isAdmin() ? StudentRequest::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status') : null,
        ]);
    }

    private function row(StudentRequest $r): array
    {
        return [
            'id' => $r->id, 'type' => $r->type, 'subject' => $r->subject, 'status' => $r->status, 'priority' => $r->priority, 'replied' => filled($r->response),
            'category' => StudentRequest::CATEGORIES[$r->category] ?? 'Something else',
            'from' => $r->requester_name ?: $r->user->name, 'reg_no' => $r->requester_reg_no ?: $r->user->student_id,
            'when' => $r->created_at->diffForHumans(),
        ];
    }

    public function create(Request $request)
    {
        $u = $request->user();

        return Inertia::render('Requests/Create', [
            'me' => ['name' => $u->name, 'student_id' => $u->student_id, 'phone' => $u->phone],
            'type' => in_array($request->query('type'), ['request', 'complaint', 'feedback'], true) ? $request->query('type') : 'request',
            'categories' => StudentRequest::CATEGORIES,
            'programmes' => $u->registrations()->with('programme:id,title')->whereIn('status', ['confirmed', 'pending_payment'])->get()->map(fn ($r) => ['id' => $r->programme->id, 'title' => $r->programme->title])->unique('id')->values(),
        ]);
    }

    public function store(Request $request, FileService $files)
    {
        $u = $request->user();
        $data = $request->validate([
            'type' => 'required|in:request,complaint,feedback',
            'category' => 'required|in:'.implode(',', array_keys(StudentRequest::CATEGORIES)),
            'priority' => 'required|in:normal,urgent',
            'subject' => 'required|string|max:150',
            'body' => 'required|string|min:10|max:5000',
            'contact_phone' => 'nullable|string|max:30',
            'programme_id' => 'nullable|exists:programmes,id',
            'attachments' => 'nullable|array|max:3',
            'attachments.*' => 'file|mimes:pdf,doc,docx,jpg,jpeg,png|max:5120',
        ], ['body.min' => 'Please tell us a little more (at least 10 characters).']);

        // The registration number comes from the account itself and is stamped on the request.
        if (blank($u->student_id)) {
            return back()->withErrors(['subject' => 'Your account has no registration number yet. Please ask Student Affairs to add it, then try again.'])->withInput();
        }

        $r = StudentRequest::create([
            'user_id' => $u->id, 'requester_name' => $u->name, 'requester_reg_no' => $u->student_id,
            'type' => $data['type'], 'category' => $data['category'], 'priority' => $data['priority'],
            'subject' => $data['subject'], 'body' => $data['body'],
            'contact_phone' => $data['contact_phone'] ?? $u->phone, 'programme_id' => $data['programme_id'] ?? null,
        ]);
        foreach ($request->file('attachments', []) as $file) {
            $files->store($file, false, $r);
        }

        $flag = $data['priority'] === 'urgent' ? 'URGENT ' : '';
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification(
            $flag.'New '.$data['type'].' from '.$u->name,
            "{$u->name} ({$u->student_id}): {$data['subject']}", "/requests/{$r->id}"
        ));

        return redirect("/requests/{$r->id}")->with('success', 'Sent! Student Affairs will reply here.');
    }

    public function show(Request $request, StudentRequest $studentRequest)
    {
        $this->authorize('view', $studentRequest);
        $r = $studentRequest->load('user:id,name,student_id,email', 'files', 'programme:id,title');

        return Inertia::render('Requests/Show', ['item' => [
            ...$this->row($r), 'body' => $r->body, 'response' => $r->response,
            'phone' => $r->contact_phone, 'email' => $r->user->email, 'programme' => $r->programme?->title,
            'files' => $r->files->map(fn ($f) => ['id' => $f->id, 'name' => $f->original_name, 'url' => "/files/{$f->id}"]),
        ], 'canRespond' => $request->user()->can('respond', $r)]);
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

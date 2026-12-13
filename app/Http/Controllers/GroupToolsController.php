<?php

namespace App\Http\Controllers;

use App\Models\{Association, AuditLog, Club, Meeting, MeetingSchedule};
use App\Notifications\GenericNotification;
use App\Services\{GroupService, PrayerTimes, QuranPlanner};
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/**
 * Everything leaders (and coordinators) do with a group's optional tools:
 * levels, regular meetings, attendance, key details and join questions.
 */
class GroupToolsController extends Controller
{
    private function managed(Request $request, string $kind, int $id): Association|Club
    {
        $g = GroupService::resolve($kind, $id);
        abort_unless($request->user()->canManageGroup($g), 403);

        return $g;
    }

    private function head($g, string $kind): array
    {
        return ['id' => $g->id, 'name' => $g->name, 'kind' => $kind];
    }

    // ---- The switches ----

    public function tools(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $on = $g->tools ?? [];

        return Inertia::render('Groups/Tools', [
            'kind' => $kind, 'group' => $this->head($g, $kind),
            'tools' => collect($g::TOOLS)->only($g->offeredTools())->map(fn ($t, $key) => [
                'key' => $key, 'title' => $t[0], 'hint' => $t[1], 'on' => in_array($key, $on, true),
                'count' => match ($key) {
                    'levels' => $g->levels()->count(), 'meetings' => $g->schedules()->count(), 'details' => $g->details()->count(), 'questions' => $g->questions()->count(), default => null,
                },
            ])->values(),
        ]);
    }

    public function toggle(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $data = $request->validate(['tool' => ['required', Rule::in($g->offeredTools())], 'on' => 'required|boolean']);
        $tools = collect($g->tools ?? []);
        if ($data['on']) {
            $tools->push($data['tool']);
            if ($data['tool'] === 'attendance') {
                $tools->push('meetings');   // attendance is taken at a meeting
            }
        } else {
            $tools = $tools->reject(fn ($t) => $t === $data['tool']);
            if ($data['tool'] === 'meetings') {
                $tools = $tools->reject(fn ($t) => $t === 'attendance');
            }
        }
        $g->update(['tools' => $tools->unique()->values()->all()]);
        AuditLog::record($kind.'.tools', $g, ['tools' => $g->tools]);

        return back();
    }

    // ---- Levels ----

    public function levels(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('levels'), 404);
        $counts = $g->memberships()->where('status', 'active')->whereNotNull('level_id')->selectRaw('level_id, count(*) c')->groupBy('level_id')->pluck('c', 'level_id');

        return Inertia::render('Groups/Levels', [
            'kind' => $kind, 'quran' => $g->hasTool('quran'),
            'group' => $this->head($g, $kind) + ['level_label' => $g->level_label, 'level_choice' => $g->level_choice],
            'levels' => $g->levels()->get()->map(fn ($l) => ['id' => $l->id, 'name' => $l->name, 'portion' => $l->portion, 'teacher' => $l->teacher, 'note' => $l->note, 'is_open' => $l->is_open, 'quran_lines' => $l->quran_lines, 'members' => (int) ($counts[$l->id] ?? 0)]),
        ]);
    }

    public function saveLevelSettings(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $data = $request->validate(['level_label' => 'required|string|max:30', 'level_choice' => 'required|in:student,leader']);
        $g->update($data);

        return back()->with('success', 'Saved.');
    }

    private function levelRules(): array
    {
        return ['name' => 'required|string|max:80', 'portion' => 'nullable|string|max:160', 'teacher' => 'nullable|string|max:120', 'note' => 'nullable|string|max:1000', 'is_open' => 'boolean', 'quran_lines' => 'nullable|integer|min:1|max:600'];
    }

    public function storeLevel(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('levels'), 404);
        $g->levels()->create($request->validate($this->levelRules()) + ['position' => ($g->levels()->max('position') ?? 0) + 1]);

        return back()->with('success', 'Added.');
    }

    public function updateLevel(Request $request, string $kind, int $id, int $level)
    {
        $g = $this->managed($request, $kind, $id);
        $g->levels()->findOrFail($level)->update($request->validate($this->levelRules()));

        return back()->with('success', 'Saved.');
    }

    public function destroyLevel(Request $request, string $kind, int $id, int $level)
    {
        $g = $this->managed($request, $kind, $id);
        $g->levels()->findOrFail($level)->delete();   // members keep their place, just without a level

        return back()->with('success', 'Removed.');
    }

    public function moveLevel(Request $request, string $kind, int $id, int $level)
    {
        $g = $this->managed($request, $kind, $id);
        $this->move($g->levels()->get(), $level, $request->validate(['direction' => 'required|in:up,down'])['direction']);

        return back();
    }

    /** Swap a record with its neighbour, then renumber so the order stays clean. */
    private function move($rows, int $id, string $direction): void
    {
        $list = $rows->values();
        $i = $list->search(fn ($r) => $r->id === $id);
        $j = $direction === 'up' ? $i - 1 : $i + 1;
        if ($i === false || $j < 0 || $j >= $list->count()) {
            return;
        }
        $order = $list->all();
        [$order[$i], $order[$j]] = [$order[$j], $order[$i]];
        foreach ($order as $n => $row) {
            if ($row->position !== $n) {
                $row->update(['position' => $n]);
            }
        }
    }

    /** Leaders put a member in a level (or take them out). */
    public function setMemberLevel(Request $request, string $kind, int $id, int $membership)
    {
        $g = $this->managed($request, $kind, $id);
        $data = $request->validate(['level_id' => 'nullable|integer']);
        $level = $data['level_id'] ? $g->levels()->findOrFail($data['level_id']) : null;
        $g->memberships()->findOrFail($membership)->update(['level_id' => $level?->id]);

        return back();
    }

    // ---- Regular meetings ----

    public function schedule(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('meetings'), 404);

        return Inertia::render('Groups/Schedule', [
            'kind' => $kind, 'group' => $this->head($g, $kind),
            'prayers' => PrayerTimes::NAMES,
            'levels' => $g->hasTool('levels') ? $g->levels()->get(['id', 'name']) : [],
            'level_label' => $g->level_label,
            'schedules' => $g->schedules()->get()->map(fn ($s) => [
                'id' => $s->id, 'title' => $s->title, 'days' => array_map('intval', $s->days), 'time_mode' => $s->time_mode, 'clock_time' => $s->clock_time ? substr($s->clock_time, 0, 5) : '',
                'prayer' => $s->prayer ?? 'maghrib', 'offset_minutes' => $s->offset_minutes, 'venue' => $s->venue ?? '', 'level_id' => $s->level_id, 'is_active' => $s->is_active, 'summary' => $s->summary(),
            ]),
        ]);
    }

    private function scheduleData(Request $request, $g): array
    {
        $data = $request->validate([
            'title' => 'required|string|max:120', 'days' => 'required|array|min:1', 'days.*' => 'integer|between:0,6',
            'time_mode' => 'required|in:clock,prayer', 'clock_time' => 'required_if:time_mode,clock|nullable|date_format:H:i',
            'prayer' => ['required_if:time_mode,prayer', 'nullable', Rule::in(array_keys(PrayerTimes::NAMES))], 'offset_minutes' => 'nullable|integer|between:0,180',
            'venue' => 'nullable|string|max:160', 'level_id' => 'nullable|integer', 'is_active' => 'boolean',
        ]);
        if (! empty($data['level_id'])) {
            $g->levels()->findOrFail($data['level_id']);
        }
        $data['days'] = collect($data['days'])->map(fn ($d) => (int) $d)->unique()->sort()->values()->all();
        $data['offset_minutes'] = $data['time_mode'] === 'prayer' ? (int) ($data['offset_minutes'] ?? 0) : 0;
        if ($data['time_mode'] === 'clock') {
            $data['prayer'] = null;
        } else {
            $data['clock_time'] = null;
        }

        return $data;
    }

    public function storeSchedule(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('meetings'), 404);
        $g->schedules()->create($this->scheduleData($request, $g) + ['position' => ($g->schedules()->max('position') ?? 0) + 1]);

        return back()->with('success', 'Meeting time saved.');
    }

    public function updateSchedule(Request $request, string $kind, int $id, int $schedule)
    {
        $g = $this->managed($request, $kind, $id);
        $g->schedules()->findOrFail($schedule)->update($this->scheduleData($request, $g));

        return back()->with('success', 'Saved.');
    }

    public function destroySchedule(Request $request, string $kind, int $id, int $schedule)
    {
        $g = $this->managed($request, $kind, $id);
        $g->schedules()->findOrFail($schedule)->delete();

        return back()->with('success', 'Removed.');
    }

    // ---- Key details ----

    public function details(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('details'), 404);

        return Inertia::render('Groups/Details', ['kind' => $kind, 'group' => $this->head($g, $kind), 'details' => $g->details()->get(['id', 'title', 'icon', 'body']), 'icons' => \App\Models\GroupDetail::ICONS]);
    }

    public function storeDetail(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('details'), 404);
        $g->details()->create($request->validate(['title' => 'required|string|max:120', 'icon' => ['nullable', \Illuminate\Validation\Rule::in(\App\Models\GroupDetail::ICONS)], 'body' => 'required|string|max:3000']) + ['position' => ($g->details()->max('position') ?? 0) + 1]);

        return back()->with('success', 'Added.');
    }

    public function updateDetail(Request $request, string $kind, int $id, int $detail)
    {
        $g = $this->managed($request, $kind, $id);
        $g->details()->findOrFail($detail)->update($request->validate(['title' => 'required|string|max:120', 'icon' => ['nullable', \Illuminate\Validation\Rule::in(\App\Models\GroupDetail::ICONS)], 'body' => 'required|string|max:3000']));

        return back()->with('success', 'Saved.');
    }

    public function destroyDetail(Request $request, string $kind, int $id, int $detail)
    {
        $g = $this->managed($request, $kind, $id);
        $g->details()->findOrFail($detail)->delete();

        return back()->with('success', 'Removed.');
    }

    public function moveDetail(Request $request, string $kind, int $id, int $detail)
    {
        $g = $this->managed($request, $kind, $id);
        $this->move($g->details()->get(), $detail, $request->validate(['direction' => 'required|in:up,down'])['direction']);

        return back();
    }

    // ---- Join questions ----

    public function questions(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('questions'), 404);

        return Inertia::render('Groups/Questions', ['kind' => $kind, 'group' => $this->head($g, $kind), 'questions' => $g->questions()->get()->map(fn ($q) => ['id' => $q->id, 'question' => $q->question, 'type' => $q->type, 'options' => implode("\n", $q->options ?? []), 'required' => $q->required])]);
    }

    private function questionData(Request $request): array
    {
        $data = $request->validate(['question' => 'required|string|max:200', 'type' => 'required|in:text,choice', 'options' => 'nullable|string|max:1000', 'required' => 'boolean']);
        $opts = collect(preg_split('/\r?\n/', (string) ($data['options'] ?? '')))->map(fn ($o) => trim($o))->filter()->unique()->take(12)->values()->all();
        if ($data['type'] === 'choice' && count($opts) < 2) {
            abort(422, 'Add at least two choices, one per line.');
        }
        $data['options'] = $data['type'] === 'choice' ? $opts : null;

        return $data;
    }

    public function storeQuestion(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('questions'), 404);
        $g->questions()->create($this->questionData($request) + ['position' => ($g->questions()->max('position') ?? 0) + 1]);

        return back()->with('success', 'Added.');
    }

    public function updateQuestion(Request $request, string $kind, int $id, int $question)
    {
        $g = $this->managed($request, $kind, $id);
        $g->questions()->findOrFail($question)->update($this->questionData($request));

        return back()->with('success', 'Saved.');
    }

    public function destroyQuestion(Request $request, string $kind, int $id, int $question)
    {
        $g = $this->managed($request, $kind, $id);
        $g->questions()->findOrFail($question)->delete();

        return back()->with('success', 'Removed.');
    }

    public function moveQuestion(Request $request, string $kind, int $id, int $question)
    {
        $g = $this->managed($request, $kind, $id);
        $this->move($g->questions()->get(), $question, $request->validate(['direction' => 'required|in:up,down'])['direction']);

        return back();
    }


    // ---- Quran progress ----

    /** Who recites what next, for every member; tap a member to see their history or set their place. */
    public function progress(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('quran'), 404);
        $members = $g->memberships()->with(['user:id,name,student_id,gender', 'level:id,name,quran_lines'])->where('status', 'active')->get()
            ->sortBy(fn ($m) => mb_strtolower($m->user->name))->values();
        $states = QuranPlanner::states($g, $members->pluck('user_id'));
        $levelsOn = $g->hasTool('levels');

        return Inertia::render('Groups/Progress', [
            'kind' => $kind, 'group' => $this->head($g, $kind) + ['level_label' => $g->level_label],
            'surahs' => collect(QuranPlanner::surahs())->map(fn ($s, $n) => [$n, $s[0], $s[1]])->values(),
            'members' => $members->map(function ($m) use ($states, $levelsOn) {
                $st = $states[$m->user_id];

                return [
                    'id' => $m->user_id, 'name' => $m->user->name, 'reg_no' => $m->user->student_id, 'gender' => $m->user->gender,
                    'level' => $levelsOn ? $m->level?->name : null, 'level_id' => $m->level_id,
                    'untracked_level' => $levelsOn && $m->level && ! $m->level->quran_lines,
                    'tracked' => $st['tracked'], 'finished' => $st['finished'], 'direction' => $st['direction'],
                    'portion' => $st['portion'] ? ['label' => $st['portion']['label'], 'lines' => $st['portion']['lines'], 'surah' => $st['portion']['surah'], 'from' => $st['portion']['from'], 'to' => $st['portion']['to']] : null,
                    'last' => $st['last'], 'missed' => $st['missed'], 'history' => array_slice(array_reverse($st['history']), 0, 8),
                ];
            }),
        ]);
    }

    public function setPosition(Request $request, string $kind, int $id, int $user)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('quran'), 404);
        abort_unless($g->memberships()->where('user_id', $user)->where('status', 'active')->exists(), 404);
        $d = $request->validate(['surah' => 'required|integer|min:1|max:114', 'ayah' => 'required|integer|min:1', 'direction' => 'required|in:forward,backward']);
        if (! QuranPlanner::valid($d['surah'], $d['ayah'])) {
            return back()->withErrors(['ayah' => 'That surah does not have this verse.']);
        }
        QuranPlanner::setPosition($g, $user, $d['surah'], $d['ayah'], $d['direction'], 'set', $request->user()->id);
        AuditLog::record($kind.'.quran_position', $g, ['user' => $user, 'at' => QuranPlanner::place($d['surah'], $d['ayah']), 'direction' => $d['direction']]);

        return back()->with('success', 'Saved.');
    }

    // ---- Attendance ----

    /** Meeting dates a schedule can be marked for: today (if it meets today) and the last few before it. */
    private function recentDates(MeetingSchedule $s, int $count = 5): array
    {
        $dates = [];
        $d = PrayerTimes::today();
        for ($i = 0; $i < 60 && count($dates) < $count; $i++, $d = $d->subDay()) {
            if ($s->meetsOn($d)) {
                $dates[] = $d;
            }
        }

        return $dates;
    }

    private function parseDate(MeetingSchedule $s, ?string $raw): CarbonImmutable
    {
        try {
            $d = CarbonImmutable::createFromFormat('Y-m-d', (string) $raw, PrayerTimes::tz())->startOfDay();
        } catch (\Throwable) {
            $d = null;
        }
        abort_if(! $d || $d->isFuture() || ! $s->meetsOn($d) || $d->lt(PrayerTimes::today()->subDays(60)), 422, 'That is not a meeting day.');

        return $d;
    }

    public function attendance(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('attendance'), 404);
        $schedules = $g->schedules()->where('is_active', true)->get();
        $s = $schedules->firstWhere('id', (int) $request->query('schedule')) ?? $schedules->first();
        $base = ['kind' => $kind, 'group' => $this->head($g, $kind) + ['level_label' => $g->level_label], 'schedules' => $schedules->map(fn ($x) => ['id' => $x->id, 'title' => $x->title])->values()];
        if (! $s) {
            return Inertia::render('Groups/Attendance', $base + ['schedule' => null]);
        }

        $dateOptions = $this->recentDates($s);
        $date = $request->query('date') ? $this->parseDate($s, $request->query('date')) : ($dateOptions[0] ?? PrayerTimes::today());
        $meeting = Meeting::where('meeting_schedule_id', $s->id)->whereDate('date', $date->toDateString())->first();
        $marks = $meeting ? $meeting->attendances()->pluck('status', 'user_id') : collect();
        $outcomes = $meeting ? $meeting->attendances()->pluck('outcome', 'user_id') : collect();

        $members = $g->memberships()->with('user:id,name,student_id,gender')->where('status', 'active')
            ->when($s->level_id, fn ($q) => $q->where('level_id', $s->level_id))->get()
            ->sortBy(fn ($m) => mb_strtolower($m->user->name))->values();
        $quran = $g->hasTool('quran');
        $states = $quran ? QuranPlanner::states($g, $members->pluck('user_id'), $date) : [];
        $roster = $members->map(fn ($m) => [
            'id' => $m->user_id, 'name' => $m->user->name, 'reg_no' => $m->user->student_id, 'gender' => $m->user->gender, 'level_id' => $m->level_id,
            // "repeat" is a present member who recites the same portion again next time
            'status' => ($marks[$m->user_id] ?? null) === 'present' && ($outcomes[$m->user_id] ?? null) === 'repeat' ? 'repeat' : ($marks[$m->user_id] ?? null),
            'quran' => $quran ? (($st = $states[$m->user_id] ?? null) ? ['tracked' => $st['tracked'], 'finished' => $st['finished'], 'label' => $st['portion']['label'] ?? null, 'lines' => $st['portion']['lines'] ?? null] : null) : null,
        ]);

        return Inertia::render('Groups/Attendance', $base + [
            'schedule' => ['id' => $s->id, 'title' => $s->title, 'summary' => $s->summary(), 'venue' => $s->venue, 'level_id' => $s->level_id],
            'levels' => $g->hasTool('levels') ? $g->levels()->get(['id', 'name']) : [],
            'dates' => collect($dateOptions)->map(fn ($d) => ['value' => $d->toDateString(), 'label' => $d->isToday() ? 'Today' : $d->format('D j M')])->values(),
            'date' => $date->toDateString(), 'date_label' => $date->format('l, j F'),
            'cancelled' => $meeting?->status === 'cancelled', 'roster' => $roster, 'quran' => $quran,
        ]);
    }

    /** A name list to print or save as PDF: brothers and sisters on separate pages. Opens as plain HTML so any phone can "Save as PDF". */
    public function printList(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        $date = $request->query('date') ? \Carbon\CarbonImmutable::parse($request->query('date'))->startOfDay() : PrayerTimes::today();
        $schedule = $g->hasTool('attendance') ? $g->schedules()->find((int) $request->query('schedule')) : null;
        $levelId = $request->query('level') ? (int) $request->query('level') : ($schedule?->level_id);
        $gender = in_array($request->query('gender'), ['male', 'female'], true) ? $request->query('gender') : 'all';

        $meeting = $schedule ? Meeting::where('meeting_schedule_id', $schedule->id)->whereDate('date', $date->toDateString())->first() : null;
        $marks = $meeting ? $meeting->attendances()->pluck('status', 'user_id') : collect();

        $members = $g->memberships()->with(['user:id,name,student_id,gender', 'level:id,name'])->where('status', 'active')
            ->when($levelId, fn ($q) => $q->where('level_id', $levelId))->get()
            ->sortBy(fn ($m) => mb_strtolower($m->user->name))->values()
            ->map(fn ($m) => ['name' => $m->user->name, 'reg_no' => $m->user->student_id, 'gender' => $m->user->gender, 'level' => $m->level?->name, 'status' => $marks[$m->user_id] ?? null]);

        $word = ['present' => 'Here', 'late' => 'Late', 'excused' => 'Excused', 'absent' => 'Absent'];
        $sections = collect([['male', 'Brothers'], ['female', 'Sisters'], [null, 'Gender not set']])
            ->filter(fn ($s) => $gender === 'all' || $s[0] === $gender)
            ->map(fn ($s) => ['title' => $s[1], 'rows' => $members->filter(fn ($m) => $m['gender'] === $s[0])->values()])
            ->filter(fn ($s) => $s['rows']->isNotEmpty() || $gender !== 'all')->values();

        return view('print.list', [
            'group' => $g, 'schedule' => $schedule, 'date' => $date, 'sections' => $sections, 'word' => $word,
            'hasLevels' => $g->hasTool('levels'), 'levels' => $g->hasTool('levels') ? $g->levels()->get(['id', 'name']) : collect(),
            'levelId' => $levelId, 'gender' => $gender, 'base' => $request->url(), 'scheduleId' => $schedule?->id,
            'levelName' => $levelId ? $g->levels()->find($levelId)?->name : null,
        ]);
    }

    /** Save marks. Safe to send more than once (the phone retries after losing signal). */
    public function mark(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('attendance'), 404);
        $data = $request->validate([
            'schedule_id' => 'required|integer', 'date' => 'required|date_format:Y-m-d',
            'marks' => 'required|array|min:1|max:500', 'marks.*.user_id' => 'required|integer', 'marks.*.status' => ['nullable', Rule::in([...\App\Models\Attendance::STATUSES, 'repeat'])],
        ]);
        $s = $g->schedules()->findOrFail($data['schedule_id']);
        $date = $this->parseDate($s, $data['date']);
        $memberIds = $g->memberships()->where('status', 'active')->pluck('level_id', 'user_id');

        DB::transaction(function () use ($data, $s, $date, $memberIds, $request) {
            $meeting = Meeting::firstOrCreate(['meeting_schedule_id' => $s->id, 'date' => $date->toDateString()], ['status' => 'held']);
            foreach ($data['marks'] as $m) {
                if (! $memberIds->has($m['user_id'])) {
                    continue;
                }
                if ($m['status'] === null) {
                    $meeting->attendances()->where('user_id', $m['user_id'])->delete();
                } else {
                    // "repeat" = here, but recites the same portion again next time
                    $status = $m['status'] === 'repeat' ? 'present' : $m['status'];
                    $meeting->attendances()->updateOrCreate(['user_id' => $m['user_id']], ['status' => $status, 'outcome' => $m['status'] === 'repeat' ? 'repeat' : null, 'level_id' => $memberIds[$m['user_id']], 'marked_by' => $request->user()->id]);
                }
            }
        });

        return response()->json(['ok' => true]);
    }

    public function cancelMeeting(Request $request, string $kind, int $id)
    {
        $g = $this->managed($request, $kind, $id);
        abort_unless($g->hasTool('attendance') || $g->hasTool('meetings'), 404);
        $data = $request->validate(['schedule_id' => 'required|integer', 'date' => 'required|date_format:Y-m-d', 'cancelled' => 'required|boolean', 'note' => 'nullable|string|max:300']);
        $s = $g->schedules()->findOrFail($data['schedule_id']);
        $date = CarbonImmutable::createFromFormat('Y-m-d', $data['date'], PrayerTimes::tz())->startOfDay();
        abort_unless($s->meetsOn($date) && $date->gte(PrayerTimes::today()->subDays(60)), 422);

        $meeting = Meeting::updateOrCreate(['meeting_schedule_id' => $s->id, 'date' => $date->toDateString()], ['status' => $data['cancelled'] ? 'cancelled' : 'held', 'note' => $data['note'] ?? null]);
        if ($data['cancelled'] && $date->gte(PrayerTimes::today())) {
            $users = \App\Models\User::whereIn('id', $g->memberships()->where('status', 'active')->when($s->level_id, fn ($q) => $q->where('level_id', $s->level_id))->pluck('user_id'))->get();
            $users->each->notify(new GenericNotification("No {$s->title} on {$date->format('D j M')}", ($data['note'] ?? '') ?: "{$g->name}: this meeting is cancelled.", GroupService::url($g)));
        }
        AuditLog::record($kind.'.meeting', $g, ['date' => $date->toDateString(), 'cancelled' => $data['cancelled']]);

        return back()->with('success', $data['cancelled'] ? 'Meeting cancelled. Members were told.' : 'Meeting restored.');
    }
}

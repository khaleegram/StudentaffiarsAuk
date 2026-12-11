<?php

namespace App\Http\Controllers;

use App\Models\{Programme, ProgrammeSession, Registration};
use Illuminate\Http\Request;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    public function __invoke(Request $request)
    {
        $u = $request->user();
        $ids = Registration::where('user_id', $u->id)->where('status', 'confirmed')->pluck('programme_id')->merge(Programme::where('coordinator_id', $u->id)->pluck('id'));

        $items = ProgrammeSession::with('programme:id,title')->whereIn('programme_id', $ids)->where('starts_at', '>=', now()->startOfDay())->orderBy('starts_at')->limit(60)->get()
            ->groupBy(fn ($s) => $s->starts_at->format('Y-m-d'))
            ->map(fn ($g, $day) => ['day' => \Carbon\Carbon::parse($day)->isToday() ? 'Today' : \Carbon\Carbon::parse($day)->format('l, j M'), 'items' => $g->map(fn ($s) => [
                'id' => $s->id, 'title' => $s->title, 'programme' => $s->programme->title, 'programme_id' => $s->programme_id, 'time' => $s->starts_at->format('g:i A'), 'venue' => $s->venue,
            ])->values()])->values();

        return Inertia::render('Schedule', ['days' => $items]);
    }
}

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $group->name }} – name list {{ $date->format('j M Y') }}</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; font: 14px/1.4 Inter, system-ui, -apple-system, "Segoe UI", sans-serif; color: #1c2434; background: #f5f3ee; }
    .bar { position: sticky; top: 0; z-index: 5; background: #fff; border-bottom: 1px solid #e7e5df; padding: 10px 14px; }
    .bar h1 { margin: 0 0 8px; font-size: 15px; }
    .row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 6px; }
    .chip { display: inline-block; padding: 7px 13px; border-radius: 999px; background: #fff; border: 1px solid #d4d4d8; color: #3f3f46; text-decoration: none; font-size: 13px; font-weight: 500; }
    .chip.on { background: #174c33; border-color: #174c33; color: #fff; }
    .go { display: inline-block; margin-top: 10px; padding: 12px 20px; border: 0; border-radius: 999px; background: #174c33; color: #fff; font: 600 15px/1 inherit; cursor: pointer; }
    .tip { margin: 8px 0 0; color: #71717a; font-size: 12px; }
    @media (max-width: 600px) { .page { padding: 14px 10px; } th, td { padding: 6px 4px; font-size: 12px; } td.sign { width: 70px; } td.box { width: 52px; } th { font-size: 9.5px; } }
    .page { max-width: 820px; margin: 14px auto; background: #fff; padding: 22px 24px; border: 1px solid #e7e5df; }
    .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #174c33; padding-bottom: 8px; margin-bottom: 10px; }
    .head .u { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #174c33; font-weight: 700; }
    .head h2 { margin: 2px 0 0; font-size: 20px; }
    .head .meta { text-align: right; font-size: 12px; color: #52525b; }
    h3 { margin: 12px 0 6px; font-size: 15px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #c9c9cf; padding: 7px 8px; text-align: left; vertical-align: middle; }
    th { background: #eef5f0; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #174c33; }
    td.n { width: 34px; text-align: center; color: #71717a; }
    td.box { width: 74px; }
    td.sign { width: 110px; }
    .none { color: #71717a; padding: 18px 0; }
    .foot { margin-top: 10px; font-size: 11px; color: #71717a; }
    @media print {
        body { background: #fff; }
        .bar { display: none; }
        .page { margin: 0; border: 0; max-width: none; padding: 0; page-break-after: always; }
        .page:last-child { page-break-after: auto; }
        tr { page-break-inside: avoid; }
        th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    @page { size: A4; margin: 14mm; }
</style>
</head>
<body>
@php
    $q = fn (array $x) => $base.'?'.http_build_query(array_filter(array_merge(['schedule' => $scheduleId, 'level' => $levelId, 'gender' => $gender === 'all' ? null : $gender, 'date' => $date->toDateString()], $x), fn ($v) => $v !== null && $v !== ''));
@endphp
<div class="bar">
    <h1>{{ $group->name }} · name list for {{ $date->format('D j M Y') }}</h1>
    <div class="row">
        <a class="chip {{ $gender === 'all' ? 'on' : '' }}" href="{{ $q(['gender' => null]) }}">Everyone</a>
        <a class="chip {{ $gender === 'male' ? 'on' : '' }}" href="{{ $q(['gender' => 'male']) }}">Brothers only</a>
        <a class="chip {{ $gender === 'female' ? 'on' : '' }}" href="{{ $q(['gender' => 'female']) }}">Sisters only</a>
    </div>
    @if ($hasLevels && $levels->count())
        <div class="row">
            <a class="chip {{ ! $levelId ? 'on' : '' }}" href="{{ $q(['level' => '']) }}">All levels</a>
            @foreach ($levels as $l)
                <a class="chip {{ $levelId === $l->id ? 'on' : '' }}" href="{{ $q(['level' => $l->id]) }}">{{ $l->name }}</a>
            @endforeach
        </div>
    @endif
    <button class="go" onclick="window.print()">Print or save as PDF</button>
    <p class="tip">In the window that opens, choose "Save as PDF" as the printer to keep a copy on your phone.</p>
</div>

@forelse ($sections as $s)
    <section class="page">
        <div class="head">
            <div><div class="u">Al-Qalam University, Katsina · Student Affairs</div><h2>{{ $group->name }} · {{ $s['title'] }}</h2></div>
            <div class="meta">{{ $date->format('l, j F Y') }}@if ($schedule)<br>{{ $schedule->title }}@endif @if ($levelName)<br>{{ $levelName }}@endif</div>
        </div>
        @if ($s['rows']->isEmpty())
            <p class="none">Nobody on this list yet.</p>
        @else
            <table>
                <thead><tr><th>#</th><th>Full name</th><th>Reg. no.</th>@if ($hasLevels)<th>Level</th>@endif<th>Present</th><th>Signature / remark</th></tr></thead>
                <tbody>
                @foreach ($s['rows'] as $i => $m)
                    <tr>
                        <td class="n">{{ $i + 1 }}</td>
                        <td>{{ $m['name'] }}</td>
                        <td>{{ $m['reg_no'] }}</td>
                        @if ($hasLevels)<td>{{ $m['level'] }}</td>@endif
                        <td class="box">{{ $m['status'] ? $word[$m['status']] : '' }}</td>
                        <td class="sign"></td>
                    </tr>
                @endforeach
                </tbody>
            </table>
            <div class="foot">{{ $s['rows']->count() }} {{ \Illuminate\Support\Str::plural('name', $s['rows']->count()) }} · printed {{ now()->format('j M Y') }}</div>
        @endif
    </section>
@empty
    <section class="page"><p class="none">No active members to list yet.</p></section>
@endforelse
</body>
</html>

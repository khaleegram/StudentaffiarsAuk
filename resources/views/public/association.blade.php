@php
    $desc = $association->description ?: "{$association->name} is a student association at Al-Qalam University, Katsina (AUK).";
    $events = $programmes->map(fn ($p) => array_filter([
        '@type' => 'Event', 'name' => $p->title, 'description' => \Illuminate\Support\Str::limit((string) $p->description, 200) ?: null,
        'startDate' => $p->starts_at?->toIso8601String(), 'endDate' => $p->ends_at?->toIso8601String(),
        'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode', 'eventStatus' => 'https://schema.org/EventScheduled',
        'location' => $p->venue ? ['@type' => 'Place', 'name' => $p->venue, 'address' => 'Al-Qalam University, Katsina, Nigeria'] : null,
        'organizer' => ['@type' => 'Organization', 'name' => $association->name, 'url' => url("/associations/{$association->slug}")],
    ]))->filter(fn ($e) => isset($e['startDate']))->values()->all();
@endphp
@extends('public.layout', [
    'title' => "{$association->name} AUK | Student Association, Al-Qalam University Katsina",
    'description' => \Illuminate\Support\Str::limit("{$association->name} AUK: ".strip_tags($desc).' Join through AUK Student Affairs, Al-Qalam University, Katsina.', 158),
    'path' => "/associations/{$association->slug}",
    'jsonLd' => ['@context' => 'https://schema.org', '@graph' => array_merge([
        ['@type' => 'Organization', 'name' => $association->name, 'alternateName' => "{$association->name} AUK", 'description' => strip_tags($desc), 'url' => url("/associations/{$association->slug}"),
            'parentOrganization' => ['@type' => 'CollegeOrUniversity', 'name' => 'Al-Qalam University, Katsina', 'alternateName' => 'AUK']],
        ['@type' => 'BreadcrumbList', 'itemListElement' => [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'AUK Student Affairs', 'item' => url('/')],
            ['@type' => 'ListItem', 'position' => 2, 'name' => 'Clubs & associations', 'item' => url('/associations')],
            ['@type' => 'ListItem', 'position' => 3, 'name' => $association->name, 'item' => url("/associations/{$association->slug}")],
        ]],
    ], $events)],
])
@section('content')
<div class="crumbs"><a href="/">AUK Student Affairs</a> › <a href="/associations">Clubs &amp; associations</a> › {{ $association->name }}</div>
<div class="hero">
    <h1>{{ $association->name }} <span class="muted" style="font-weight:600">· AUK</span></h1>
    <p style="margin:0 0 1rem">{{ $desc }}</p>
    <p class="muted" style="margin:0 0 1rem">Student association, Al-Qalam University, Katsina.</p>
    <a class="btn" href="/register">Join through Student Affairs</a><a class="btn o" href="/login">Sign in</a>
</div>
@if ($clubs->count())
<h2>Clubs under {{ $association->name }}</h2>
@foreach ($clubs as $c)<a class="card" href="/clubs/{{ $c->slug }}"><b>{{ $c->name }}</b><span>{{ \Illuminate\Support\Str::limit($c->description ?: $c->name.' is a student club at Al-Qalam University, Katsina (AUK).', 110) }}</span></a>@endforeach
@endif
<h2>Upcoming programmes by {{ $association->name }}</h2>
@if ($programmes->count()) @include('public.programmes', ['programmes' => $programmes]) @else <p class="muted">No open programmes right now. Sign in to be notified when new ones are announced.</p> @endif
@endsection

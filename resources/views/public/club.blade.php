@php
    $label = \App\Models\Club::CATEGORIES[$club->category] ?? 'Student';
    $desc = $club->description ?: "{$club->name} is a student club at Al-Qalam University, Katsina (AUK).";
    $self = url("/clubs/{$club->slug}");
    $events = $programmes->map(fn ($p) => array_filter([
        '@type' => 'Event', 'name' => $p->title, 'description' => \Illuminate\Support\Str::limit((string) $p->description, 200) ?: null,
        'startDate' => $p->starts_at?->toIso8601String(), 'endDate' => $p->ends_at?->toIso8601String(),
        'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode', 'eventStatus' => 'https://schema.org/EventScheduled',
        'location' => $p->venue ? ['@type' => 'Place', 'name' => $p->venue, 'address' => 'Al-Qalam University, Katsina, Nigeria'] : null,
        'organizer' => ['@type' => 'Organization', 'name' => $club->name, 'url' => $self],
    ]))->filter(fn ($e) => isset($e['startDate']))->values()->all();
@endphp
@extends('public.layout', [
    'title' => "{$club->name} AUK | {$label} Club, Al-Qalam University Katsina",
    'description' => \Illuminate\Support\Str::limit("{$club->name} AUK: ".strip_tags($desc).' Join through AUK Student Affairs, Al-Qalam University, Katsina.', 158),
    'path' => "/clubs/{$club->slug}",
    'jsonLd' => ['@context' => 'https://schema.org', '@graph' => array_merge([
        array_filter(['@type' => 'Organization', 'name' => $club->name, 'alternateName' => "{$club->name} AUK", 'description' => strip_tags($desc), 'slogan' => $club->motto, 'url' => $self,
            'logo' => $club->logo_file_id ? url($club->logoUrl()) : null,
            'parentOrganization' => $club->association ? ['@type' => 'Organization', 'name' => $club->association->name, 'url' => url("/associations/{$club->association->slug}")] : ['@type' => 'CollegeOrUniversity', 'name' => 'Al-Qalam University, Katsina', 'alternateName' => 'AUK', 'url' => 'https://auk.edu.ng']]),
        ['@type' => 'BreadcrumbList', 'itemListElement' => [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'AUK Student Affairs', 'item' => url('/')],
            ['@type' => 'ListItem', 'position' => 2, 'name' => 'Clubs', 'item' => url('/clubs')],
            ['@type' => 'ListItem', 'position' => 3, 'name' => $club->name, 'item' => $self],
        ]],
    ], $events)],
])
@section('content')
<div class="crumbs"><a href="/">AUK Student Affairs</a> › <a href="/clubs">Clubs</a> › {{ $club->name }}</div>
<div class="hero">
    @if ($club->logo_file_id)<img src="{{ $club->logoUrl() }}" alt="{{ $club->name }} logo" width="64" height="64" style="border-radius:1rem;margin-bottom:.6rem;object-fit:cover">@endif
    <h1>{{ $club->name }} <span class="muted" style="font-weight:600">· AUK</span></h1>
    @if ($club->motto)<p style="margin:0 0 .6rem;font-style:italic">“{{ $club->motto }}”</p>@endif
    <p style="margin:0 0 1rem">{{ $desc }}</p>
    <p class="muted" style="margin:0 0 1rem">{{ $label }} club, Al-Qalam University, Katsina. @if ($club->association) Part of <a href="/associations/{{ $club->association->slug }}">{{ $club->association->name }}</a>. @endif @if ($club->meeting_info) Meets: {{ $club->meeting_info }} @endif</p>
    <a class="btn" href="/register">Join through Student Affairs</a><a class="btn o" href="/login">Sign in</a>
</div>
@foreach ($details as $d)
    <h2>{{ $d->title }}</h2>
    <p style="white-space:pre-line">{{ $d->body }}</p>
@endforeach
<h2>Upcoming programmes by {{ $club->name }}</h2>
@if ($programmes->count()) @include('public.programmes', ['programmes' => $programmes]) @else <p class="muted">No open programmes right now. Sign in to be notified when new ones are announced.</p> @endif
@endsection

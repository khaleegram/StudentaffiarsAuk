@php $cats = \App\Models\Club::CATEGORIES; $grouped = $clubs->groupBy('category'); @endphp
@extends('public.layout', [
    'title' => 'Student Clubs at AUK | Al-Qalam University Katsina',
    'description' => 'Every student club at Al-Qalam University, Katsina (AUK): academic, sports, arts, technology and community clubs. Find a club and join through AUK Student Affairs.',
    'path' => '/clubs',
    'jsonLd' => ['@context' => 'https://schema.org', '@type' => 'ItemList', 'name' => 'Student clubs at Al-Qalam University, Katsina (AUK)',
        'itemListElement' => $clubs->values()->map(fn ($c, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $c->name, 'url' => url("/clubs/{$c->slug}")])->all()],
])
@section('content')
<div class="crumbs"><a href="/">AUK Student Affairs</a> › Clubs</div>
<h1>Student clubs at AUK</h1>
<p class="muted">Every active club at Al-Qalam University, Katsina. Sign in to join one. Looking for a faculty or departmental body? See <a href="/associations">associations</a>.</p>
@forelse ($grouped as $cat => $items)
    <h2>{{ $cats[$cat] ?? 'Clubs' }}</h2>
    @foreach ($items as $c)
        <a class="card" href="/clubs/{{ $c->slug }}"><b>{{ $c->name }} AUK</b><span>{{ \Illuminate\Support\Str::limit($c->description ?: $c->name.' is a student club at Al-Qalam University, Katsina (AUK).', 140) }}</span></a>
    @endforeach
@empty
    <p class="muted">No clubs are listed yet.</p>
@endforelse
@endsection

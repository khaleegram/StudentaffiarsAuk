@extends('public.layout', [
    'title' => 'Student Clubs & Associations at AUK | Al-Qalam University Katsina',
    'description' => 'Full list of student clubs, societies and associations at Al-Qalam University, Katsina (AUK). Find a club, see its programmes and join through AUK Student Affairs.',
    'path' => '/associations',
    'jsonLd' => ['@context' => 'https://schema.org', '@type' => 'ItemList', 'name' => 'Student clubs and associations at Al-Qalam University, Katsina (AUK)',
        'itemListElement' => $associations->values()->map(fn ($a, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $a->name, 'url' => url("/associations/{$a->slug}")])->all()],
])
@section('content')
<div class="crumbs"><a href="/">AUK Student Affairs</a> › Clubs &amp; associations</div>
<h1>Student clubs &amp; associations at AUK</h1>
<p class="muted">Every recognised club, society and association at Al-Qalam University, Katsina. Sign in to join one and register for its programmes.</p>
@forelse ($associations as $a)
    <a class="card" href="/associations/{{ $a->slug }}"><b>{{ $a->name }} AUK</b><span>{{ \Illuminate\Support\Str::limit($a->description ?: $a->name.' is a student association at Al-Qalam University, Katsina (AUK).', 140) }}</span></a>
@empty
    <p class="muted">No clubs or associations are listed yet.</p>
@endforelse
@endsection

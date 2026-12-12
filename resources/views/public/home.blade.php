@extends('public.layout', [
    'title' => 'AUK Student Affairs | Al-Qalam University Katsina (AUK)',
    'description' => 'AUK Student Affairs: clubs, associations, programmes, announcements and support for students of Al-Qalam University, Katsina (AUK). Join a club, register for programmes and reach Student Affairs.',
    'path' => '/',
    'jsonLd' => ['@context' => 'https://schema.org', '@graph' => [
        ['@type' => 'WebSite', 'name' => 'AUK Student Affairs', 'alternateName' => ['Student Affairs AUK', 'Al-Qalam University Katsina Student Affairs'], 'url' => url('/')],
        ['@type' => 'Organization', 'name' => 'AUK Student Affairs', 'url' => url('/'), 'logo' => url('/icons/icon-512.png'), 'parentOrganization' => ['@type' => 'CollegeOrUniversity', 'name' => 'Al-Qalam University, Katsina', 'alternateName' => 'AUK']],
    ]],
])
@section('content')
<div class="hero">
    <h1>Student Affairs at Al-Qalam University, Katsina (AUK)</h1>
    <p class="muted" style="margin:0 0 1rem">Clubs, associations, programmes, announcements and help for AUK students, all in one app.</p>
    <a class="btn" href="/login">Sign in</a><a class="btn o" href="/register">Create account</a>
</div>

<h2>Student clubs &amp; associations at AUK</h2>
@forelse ($associations as $a)
    <a class="card" href="/associations/{{ $a->slug }}"><b>{{ $a->name }}</b><span>{{ \Illuminate\Support\Str::limit($a->description ?: $a->name.' is a student association at Al-Qalam University, Katsina (AUK).', 110) }}</span></a>
@empty
    <p class="muted">Clubs and associations will be listed here soon.</p>
@endforelse
@if ($associations->count()) <p><a href="/associations">See all clubs &amp; associations →</a></p> @endif

@if ($programmes->count())
<h2>Upcoming programmes</h2>
@include('public.programmes', ['programmes' => $programmes])
@endif
@endsection

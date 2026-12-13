@php
    $faq = [
        ['What is AUK Student Affairs?', 'AUK Student Affairs is the official Student Affairs platform of Al-Qalam University, Katsina (AUK). It brings student clubs and associations, programmes and events, announcements and help requests into one app.'],
        ['How do I join a club or association at AUK?', 'Create an account or sign in, open the club or association you want, and follow the join steps. You can browse every club and association without signing in.'],
        ['How do I contact Student Affairs at AUK?', 'Sign in and send a help request from the Help tab. Student Affairs receives it and replies inside the app.'],
        ['Can I use it like an app on my phone?', 'Yes. Add it to your home screen from your browser menu, and turn on alerts for announcements and updates.'],
    ];
@endphp
@extends('public.layout', [
    'title' => 'AUK Student Affairs | Official Student Affairs Platform, Al-Qalam University Katsina',
    'description' => 'The official Student Affairs platform of Al-Qalam University, Katsina (AUK): student clubs and associations, programmes, announcements and help in one place.',
    'path' => '/',
    'jsonLd' => ['@context' => 'https://schema.org', '@graph' => [
        ['@type' => 'WebSite', 'name' => 'AUK Student Affairs', 'alternateName' => ['Student Affairs AUK', 'Al-Qalam University Katsina Student Affairs'], 'url' => url('/')],
        ['@type' => 'Organization', 'name' => 'AUK Student Affairs', 'url' => url('/'), 'logo' => url('/icons/icon-512.png'), 'parentOrganization' => ['@type' => 'CollegeOrUniversity', 'name' => 'Al-Qalam University, Katsina', 'alternateName' => 'AUK', 'url' => 'https://auk.edu.ng']],
        ['@type' => 'FAQPage', 'mainEntity' => collect($faq)->map(fn ($f) => ['@type' => 'Question', 'name' => $f[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[1]]])->all()],
    ]],
])
@section('content')
<div class="hero">
    <p class="muted" style="margin:0 0 .3rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:.78rem">Official platform</p>
    <h1>Student Affairs at Al-Qalam University, Katsina (AUK)</h1>
    <p class="muted" style="margin:0 0 1rem">The official home of AUK student life: clubs, associations, programmes, announcements and help, all in one app.</p>
    <a class="btn" href="/login">Sign in</a><a class="btn o" href="/register">Create account</a><a class="btn o" href="/dashboard">Browse without an account</a>
</div>

<h2>Student associations at AUK</h2>
@forelse ($associations as $a)
    <a class="card" href="/associations/{{ $a->slug }}"><b>{{ $a->name }}</b><span>{{ \Illuminate\Support\Str::limit($a->description ?: $a->name.' is a student association at Al-Qalam University, Katsina (AUK).', 110) }}</span></a>
@empty
    <p class="muted">Clubs and associations will be listed here soon.</p>
@endforelse
@if ($associations->count()) <p><a href="/associations">See all clubs &amp; associations →</a></p> @endif

<h2>Student clubs at AUK</h2>
@forelse ($clubs as $c)
    <a class="card" href="/clubs/{{ $c->slug }}"><b>{{ $c->name }}</b><span>{{ \Illuminate\Support\Str::limit($c->description ?: $c->name.' is a student club at Al-Qalam University, Katsina (AUK).', 110) }}</span></a>
@empty
    <p class="muted">Clubs will be listed here soon.</p>
@endforelse
@if ($clubs->count()) <p><a href="/clubs">See all clubs →</a></p> @endif

@if ($programmes->count())
<h2>Upcoming programmes</h2>
@include('public.programmes', ['programmes' => $programmes])
@endif

<h2>About AUK Student Affairs</h2>
<p>This is the official Student Affairs platform of <a href="https://auk.edu.ng" rel="noopener">Al-Qalam University, Katsina</a>. It is where students find and join clubs and associations, register for programmes, read announcements from Student Affairs, and ask for help.</p>

<h2>Questions students ask</h2>
<div class="faq">
@foreach ($faq as $f)
    <details><summary>{{ $f[0] }}</summary><p>{{ $f[1] }}</p></details>
@endforeach
</div>
@endsection

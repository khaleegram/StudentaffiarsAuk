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
@section('full')
@php
    $init = fn ($n) => mb_strtoupper(collect(preg_split('/\s+/', trim(preg_replace('/[^\p{L}\p{N}\s]/u', '', $n))))->filter()->take(2)->map(fn ($w) => mb_substr($w, 0, 1))->implode(''));
    $tints = ['linear-gradient(145deg,#2f7550,#123d29)', 'linear-gradient(145deg,#d6a23f,#8f6212)', 'linear-gradient(145deg,#c9483f,#8a1c15)', 'linear-gradient(145deg,#1f5f3f,#0d2e1f)'];
@endphp
<header class="top">
    <a class="brand" href="/"><img src="/icons/icon-192.png" alt="AUK Student Affairs logo" width="42" height="42"><span>AUK<small>Student Affairs</small></span></a>
    <a class="pill" href="/login">Sign in</a>
</header>

<section class="lhero">
    <div class="in">
        <span class="chip"><i>✓</i> Official platform</span>
        <h1><span class="a">Student Affairs</span><span class="b">at Al-Qalam University, Katsina (AUK)</span></h1>
        <p class="lead">Clubs, programmes, alerts and help for every AUK student, in one app on your phone.</p>
        <div class="cta">
            <a class="btn gold" href="/register">Create account</a>
            <a class="btn ghost" href="/login">Sign in</a>
            <a class="browse" href="/dashboard">Browse without an account</a>
        </div>
        <div id="install-slot"></div>
    </div>
    @include('public.art.scene')
</section>

<section class="sec">
    <p class="kick">What you can do</p>
    <h2>Everything student life, in your pocket</h2>
    <div class="feat"><div class="art arch">@include('public.art.f-clubs')</div><div><span class="num">01</span><h3>Join clubs &amp; associations</h3><p>Find your people at AUK. See what each club does and join in a few taps.</p></div></div>
    <div class="feat"><div class="art disc">@include('public.art.f-programmes')</div><div><span class="num">02</span><h3>Register for programmes</h3><p>Workshops, bootcamps and events. Register and pay on your phone, no queues.</p></div></div>
    <div class="feat"><div class="art leaf">@include('public.art.f-alerts')</div><div><span class="num">03</span><h3>Alerts that find you</h3><p>Announcements and updates arrive as notifications, so you never miss one.</p></div></div>
    <div class="feat"><div class="art tall">@include('public.art.f-help')</div><div><span class="num">04</span><h3>Ask for help</h3><p>Send a request to Student Affairs and get the reply inside the app.</p></div></div>
</section>

<section class="sec">
    <p class="kick">Associations</p>
    <h2>Student associations at AUK</h2>
    @if ($associations->count())
    <div class="rail">
        @foreach ($associations as $a)
        <a class="crest" href="/associations/{{ $a->slug }}"><span class="c" style="background:{{ $tints[$loop->index % 4] }}">{{ $init($a->name) }}@if ($a->logo_file_id)<img src="/files/{{ $a->logo_file_id }}" alt="" loading="lazy" onerror="this.remove()">@endif</span><b>{{ $a->name }}</b></a>
        @endforeach
    </div>
    <a class="more" href="/associations">See all clubs &amp; associations</a>
    @else
    <p class="sub">Associations will be listed here soon.</p>
    @endif
</section>

<section class="sec">
    <p class="kick">Clubs</p>
    <h2>Student clubs at AUK</h2>
    @if ($clubs->count())
    <div class="rows">
        @foreach ($clubs as $c)
        <a class="row" href="/clubs/{{ $c->slug }}"><span class="c" style="background:{{ $tints[($loop->index + 1) % 4] }}">{{ $init($c->name) }}@if ($c->logo_file_id)<img src="/files/{{ $c->logo_file_id }}" alt="" loading="lazy" onerror="this.remove()">@endif</span><div><b>{{ $c->name }}</b><span>{{ \Illuminate\Support\Str::limit($c->description ?: $c->name.' is a student club at Al-Qalam University, Katsina (AUK).', 90) }}</span></div></a>
        @endforeach
    </div>
    <a class="more" href="/clubs">See all clubs</a>
    @else
    <p class="sub">Clubs will be listed here soon.</p>
    @endif
</section>

@if ($programmes->count())
<section class="sec">
    <p class="kick">Coming up</p>
    <h2>Upcoming programmes</h2>
    <ul class="tl">
        @foreach ($programmes as $p)
        <li>
            <div class="d">@if ($p->starts_at)<b>{{ $p->starts_at->format('j') }}</b><span>{{ $p->starts_at->format('M') }}</span>@else<b>·</b><span>Soon</span>@endif</div>
            <div><h3>{{ $p->title }}</h3><p>@if ($p->starts_at){{ $p->starts_at->format('D, g:ia') }} · @endif @if ($p->venue){{ $p->venue }} · @endif <span class="{{ $p->fee_kobo > 0 ? '' : 'free' }}">{{ $p->fee_kobo > 0 ? '₦'.number_format($p->fee_kobo / 100) : 'Free' }}</span> @if ($p->club)· <a href="/clubs/{{ $p->club->slug }}">{{ $p->club->name }}</a>@elseif ($p->association)· <a href="/associations/{{ $p->association->slug }}">{{ $p->association->name }}</a>@endif</p></div>
        </li>
        @endforeach
    </ul>
</section>
@endif

<section class="band">
    <div class="in">
        <div>
            <p class="kick">Get the app</p>
            <h2>Put AUK Student Affairs on your home screen</h2>
            <p>It opens like a normal app, in one tap.</p>
            <ol>
                <li><span><b>iPhone:</b> tap Share in Safari, then Add to Home Screen.</span></li>
                <li><span><b>Android:</b> tap ⋮ in Chrome, then Install app.</span></li>
                <li><span>Open it and turn on alerts.</span></li>
            </ol>
        </div>
        @include('public.art.phone')
    </div>
</section>

<section class="about">
    <p class="kick">About</p>
    <h2>About AUK Student Affairs</h2>
    <p>This is the official Student Affairs platform of <a href="https://auk.edu.ng" rel="noopener">Al-Qalam University, Katsina</a>. It is where students find and join clubs and associations, register for programmes, read announcements from Student Affairs, and ask for help.</p>
    <h2 style="margin-top:2.4rem">Questions students ask</h2>
    <div class="faq">
    @foreach ($faq as $f)
        <details><summary>{{ $f[0] }}</summary><p>{{ $f[1] }}</p></details>
    @endforeach
    </div>
</section>
@endsection

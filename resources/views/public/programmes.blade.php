@foreach ($programmes as $p)
    <div class="card">
        <b>{{ $p->title }}</b>
        <span>
            @if ($p->starts_at){{ $p->starts_at->format('D j M Y, g:ia') }} · @endif
            @if ($p->venue){{ $p->venue }} · @endif
            {{ $p->fee_kobo > 0 ? '₦'.number_format($p->fee_kobo / 100) : 'Free' }}
            @if ($p->club) · <a href="/clubs/{{ $p->club->slug }}">{{ $p->club->name }}</a>@elseif ($p->association) · <a href="/associations/{{ $p->association->slug }}">{{ $p->association->name }}</a>@endif
        </span>
    </div>
@endforeach

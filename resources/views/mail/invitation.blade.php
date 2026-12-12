@extends('mail.layout', ['heading' => "You're invited", 'subheading' => 'Create your account to get started.', 'preview' => 'Student Affairs has invited you to join the app.'])
@section('body')
<p style="margin:0 0 12px">Student Affairs has invited you to join the app as a <strong>{{ $invitation->role->value === 'admin' ? 'Student Affairs admin' : ($invitation->role->value === 'leader' ? 'student leader' : $invitation->role->value) }}</strong>@if($invitation->association || $invitation->club) for <strong>{{ ($invitation->club ?? $invitation->association)->name }}</strong>@endif{{ $invitation->as_coordinator ? ' (as coordinator)' : '' }}.</p>
<p style="margin:0">Tap the button to choose a password. This link works once and expires on {{ $invitation->expires_at->format('j M Y') }}.</p>
@endsection
@section('button', 'Create my account')
@section('button_url', $link)
@section('after')
<p style="margin:22px 0 0;font-size:13px;color:#727a8a">Didn't expect this? You can ignore this email.</p>
@endsection

@extends('mail.layout', ['heading' => 'Reset your password', 'subheading' => 'Choose a new one in a few taps.', 'preview' => 'Use this link to choose a new password.'])
@section('body')
<p style="margin:0 0 12px">Hi {{ $name }},</p>
<p style="margin:0">We got a request to reset your password. The link below works once and expires in 60 minutes.</p>
@endsection
@section('button', 'Choose a new password')
@section('button_url', $link)
@section('after')
<p style="margin:22px 0 0;font-size:13px;color:#727a8a">Didn't ask for this? Ignore this email and your password stays the same.</p>
@endsection

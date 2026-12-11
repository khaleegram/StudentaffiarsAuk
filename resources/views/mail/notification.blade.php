@extends('mail.layout', ['heading' => $title, 'preview' => \Illuminate\Support\Str::limit($body, 90)])
@section('body')
<p style="margin:0 0 12px">Hi {{ $name }},</p>
<p style="margin:0;white-space:pre-line">{{ $body }}</p>
@endsection
@section('button', 'Open in the app')
@section('button_url', $link)

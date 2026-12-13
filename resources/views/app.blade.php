<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title inertia>{{ config('app.name') }}</title>
    <meta name="description" content="Student affairs, associations, programmes and communication for Al-Qalam University, Katsina. Sign in to see announcements, join programmes and get help.">
    <link rel="canonical" href="{{ url(request()->path() === '/' ? '/login' : request()->path()) }}">
    @unless (in_array(request()->path(), ['login', 'register']))
    <meta name="robots" content="noindex, nofollow">
    @endunless
    @if (config('services.google.site_verification'))
    <meta name="google-site-verification" content="{{ config('services.google.site_verification') }}">
    @endif
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="AUK Student Affairs">
    <meta property="og:title" content="AUK Student Affairs">
    <meta property="og:description" content="Student affairs, associations and programmes for Al-Qalam University, Katsina.">
    <meta property="og:image" content="{{ url('/icons/icon-512.png') }}">
    <meta property="og:url" content="{{ url('/') }}">
    <meta name="twitter:card" content="summary">
    <meta name="theme-color" content="#f5f3ee">
    <meta name="color-scheme" content="light">
    <meta name="application-name" content="Student Affairs">
    <meta name="format-detection" content="telephone=no">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" href="/icons/favicon-96.png" sizes="96x96">
    <link rel="icon" type="image/png" href="/icons/icon-192.png" sizes="192x192">
    <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="Student Affairs">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    @include('partials.startup-images')
    <link rel="preload" as="image" href="/icons/splash-logo.png">
    @include('partials.splash-css')
    @viteReactRefresh
    {{-- Also preload the page's own chunk so the first screen is not a second round trip (the app would otherwise fetch it only after the main script has run). --}}
    @php
        $entries = ['resources/css/app.css', 'resources/js/app.jsx'];
        $pageFile = 'resources/js/Pages/'.($page['component'] ?? '').'.jsx';
        if (! empty($page['component']) && file_exists(base_path($pageFile))) { $entries[] = $pageFile; }
    @endphp
    @vite($entries)
    @inertiaHead
</head>
<body class="bg-gray-50 text-gray-900 antialiased">
    @include('partials.splash')
    @inertia
</body>
</html>

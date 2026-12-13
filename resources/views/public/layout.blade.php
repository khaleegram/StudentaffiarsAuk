<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>{{ $title }}</title>
    <meta name="description" content="{{ $description }}">
    <link rel="canonical" href="{{ url($path) }}">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
    @if (config('services.google.site_verification'))<meta name="google-site-verification" content="{{ config('services.google.site_verification') }}">@endif
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="AUK Student Affairs">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ url($path) }}">
    <meta property="og:image" content="{{ url('/icons/icon-512.png') }}">
    <meta name="twitter:card" content="summary">
    <meta name="theme-color" content="#047857">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" href="/icons/favicon-96.png" sizes="96x96">
    <link rel="icon" type="image/png" href="/icons/icon-192.png" sizes="192x192">
    <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-title" content="Student Affairs">
    <meta name="apple-mobile-web-app-title" content="Student Affairs">
    @isset($jsonLd)<script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) !!}</script>@endisset
    <style>
        *{box-sizing:border-box}body{margin:0;background:#faf8f4;color:#1c2434;font:16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
        a{color:#047857}.w{max-width:42rem;margin:0 auto;padding:1rem 1rem 4rem}
        .hero{background:linear-gradient(135deg,#e5efe3,#f3f1e8 55%,#f8eddc);border-radius:2rem;padding:1.6rem;margin:0 0 1.2rem}
        .brand{display:flex;align-items:center;gap:.7rem;font-weight:700;text-decoration:none;color:#1c2434;margin-bottom:1.2rem}
        .brand img{width:2.75rem;height:2.75rem;border-radius:.9rem}
        .brand small{display:block;font-weight:400;color:#5b6577;font-size:.78rem}
        h1{font-size:1.9rem;line-height:1.2;margin:.2rem 0 .5rem;letter-spacing:-.02em}h2{font-size:1.25rem;margin:1.8rem 0 .7rem}
        .card{display:block;background:#fff;border-radius:1.4rem;padding:1rem 1.1rem;margin:0 0 .7rem;box-shadow:0 0 0 1px #e8e4db;text-decoration:none;color:inherit}
        .card b{display:block;font-size:1.05rem;color:#1c2434}.card span{color:#5b6577;font-size:.92rem}
        .btn{display:inline-block;background:#047857;color:#fff;border-radius:999px;padding:.8rem 1.5rem;font-weight:700;text-decoration:none;margin:.3rem .4rem .3rem 0}.btn.o{background:#fff;color:#047857;box-shadow:inset 0 0 0 1px #b8d8cc}
        .crumbs{font-size:.85rem;color:#5b6577;margin-bottom:.6rem}.muted{color:#5b6577}
        .faq details{border-top:1px solid #e8e4db;padding:.8rem 0}.faq details:last-child{border-bottom:1px solid #e8e4db}.faq summary{cursor:pointer;font-weight:700}.faq p{margin:.5rem 0 0;color:#5b6577}
        footer{margin-top:2.5rem;color:#727a8a;font-size:.85rem;text-align:center}
        #ib{background:#fff;border-radius:1.4rem;padding:1rem;margin:0 0 1rem;box-shadow:0 0 0 1px #a7d9c4,0 8px 30px -12px rgba(4,120,87,.35)}
        #ib b{display:block}#ib ol{margin:.6rem 0;padding-left:1.2rem;font-size:.92rem}#ib button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:.65rem 1.2rem;margin-right:.4rem;background:#f1f1ee;color:#333}#ib button.p{background:#047857;color:#fff}
    </style>
</head>
<body>
<div class="w">
    <div id="install-slot"></div>
    <a class="brand" href="/"><img src="/icons/icon-192.png" alt="Al-Qalam University Katsina logo" width="44" height="44"><span>AUK Student Affairs<small>Al-Qalam University, Katsina</small></span></a>
    @yield('content')
    <footer>
        <a href="/">Home</a> · <a href="/clubs">Clubs</a> · <a href="/associations">Associations</a> · <a href="/login">Sign in</a><br>
        AUK Student Affairs · Official platform of <a href="https://auk.edu.ng" rel="noopener">Al-Qalam University, Katsina</a>
    </footer>
</div>
<script src="/js/install-banner.js" defer></script>
</body>
</html>

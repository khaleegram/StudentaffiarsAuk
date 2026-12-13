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
    <meta name="theme-color" content="#123d29">
    <meta name="color-scheme" content="light">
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
        :root{--ink:#0d2e1f;--g8:#123d29;--g7:#174c33;--g6:#1f5f3f;--g5:#2f7550;--mint:#dcebe1;--sage:#cfe0d5;--paper:#f5f3ee;--card:#fffdf8;--gold:#d6a23f;--gold2:#f0cf86;--gold-d:#8f6212;--red:#b3261e;--blush:#f3dcd2;--cham:#f6e8c3;--muted:#5b695f;--line:#e2ddcf}
        *{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
        body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
        a{color:var(--g6)}img,svg{max-width:100%}a:focus-visible,summary:focus-visible,button:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:10px}
        h1,h2,h3{margin:0;letter-spacing:-.025em;line-height:1.12}p{margin:0}.muted{color:var(--muted)}
        /* ---- shared bits ---- */
        .btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:52px;padding:0 1.6rem;border-radius:999px;background:var(--g7);color:#fff;font-weight:700;font-size:1rem;text-decoration:none;border:0;transition:transform .15s ease,box-shadow .15s ease}
        .btn:active{transform:scale(.97)}.btn.o{background:transparent;color:var(--g7);box-shadow:inset 0 0 0 2px var(--g7)}
        .btn.gold{background:linear-gradient(180deg,var(--gold2),var(--gold));color:var(--ink);box-shadow:0 12px 26px -10px rgba(214,162,63,.85)}
        .btn.ghost{background:rgba(255,255,255,.1);color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
        .kick{display:inline-flex;align-items:center;gap:.6rem;font-size:.74rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--g5)}.kick:before{content:"";width:26px;height:2px;border-radius:2px;background:var(--gold)}
        /* ---- top bar (inner pages) ---- */
        .bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:max(10px,env(safe-area-inset-top)) 16px 10px;background:rgba(245,243,238,.88);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
        .brand{display:flex;align-items:center;gap:.65rem;text-decoration:none;color:var(--ink);font-weight:800;line-height:1.1}.brand img{width:38px;height:38px;border-radius:12px;box-shadow:0 0 0 1px rgba(13,46,31,.1)}
        .brand small{display:block;font-weight:600;font-size:.7rem;letter-spacing:.04em;color:var(--muted);margin-top:2px}
        .pill{display:inline-flex;align-items:center;min-height:40px;padding:0 1.05rem;border-radius:999px;font-weight:700;font-size:.9rem;text-decoration:none;background:var(--g7);color:#fff}
        .w{max-width:42rem;margin:0 auto;padding:1.1rem 1.1rem 3.5rem}
        .crumbs{font-size:.82rem;color:var(--muted);margin:.2rem 0 1rem}.crumbs a{color:var(--g6);text-decoration:none;font-weight:600}
        /* inner page header */
        .hero{position:relative;overflow:hidden;color:#fff;border-radius:30px 30px 30px 8px;padding:1.5rem 1.4rem 1.5rem;margin:0 0 1.4rem;background:radial-gradient(120% 90% at 90% 0%,#2f7550 0%,#174c33 50%,#0d2e1f 100%)}
        .hero:after{content:"";position:absolute;right:-60px;top:-60px;width:190px;height:190px;border-radius:50%;border:34px solid rgba(240,207,134,.12)}
        .hero h1{position:relative;font-size:clamp(1.75rem,7.5vw,2.4rem);font-weight:800;margin:.1rem 0 .55rem}.hero p,.hero .btn{position:relative}.hero .muted{color:#c9dccf}.hero a:not(.btn){color:var(--gold2)}
        .hero img{border-radius:18px;box-shadow:0 0 0 3px rgba(255,255,255,.25)}.hero .btn{margin:.2rem .5rem .2rem 0;min-height:48px}.hero .btn.o{color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}.hero .btn:not(.o){background:linear-gradient(180deg,var(--gold2),var(--gold));color:var(--ink)}
        .w h1{font-size:clamp(1.7rem,7vw,2.2rem);font-weight:800;margin:.2rem 0 .6rem}
        .w h2{display:flex;align-items:center;gap:.6rem;font-size:1.3rem;font-weight:800;margin:2rem 0 .5rem}.w h2:before{content:"";width:5px;height:1.1em;border-radius:4px;background:var(--gold)}
        /* open rows instead of boxes */
        .card{display:block;position:relative;padding:.95rem 1.8rem .95rem 0;border-top:1px solid var(--line);color:inherit;text-decoration:none;background:none}.card:last-of-type{border-bottom:1px solid var(--line)}
        .card b{display:block;font-size:1.04rem;color:var(--ink)}.card span{display:block;color:var(--muted);font-size:.92rem;margin-top:2px}
        a.card:after{content:"";position:absolute;right:4px;top:50%;width:9px;height:9px;border-right:2.5px solid var(--g5);border-top:2.5px solid var(--g5);transform:translateY(-50%) rotate(45deg);transition:right .15s}a.card:active:after{right:0}
        .faq details{border-top:1px solid var(--line)}.faq details:last-child{border-bottom:1px solid var(--line)}
        .faq summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.05rem 0;font-weight:700;font-size:1.02rem}.faq summary::-webkit-details-marker{display:none}
        .faq summary:after{content:"+";flex:0 0 32px;height:32px;display:grid;place-items:center;border-radius:50%;background:var(--mint);color:var(--g7);font-size:1.3rem;font-weight:700;line-height:1;transition:transform .2s,background .2s}.faq details[open] summary:after{transform:rotate(45deg);background:var(--gold2)}
        .faq p{padding:0 2.6rem 1.15rem 0;color:var(--muted)}
        /* footer */
        .foot{background:var(--ink);color:#c5d6cb;padding:2.4rem 1.4rem calc(2rem + env(safe-area-inset-bottom));font-size:.88rem;text-align:center;margin-top:1rem}.foot .brand{justify-content:center;color:#fff;margin-bottom:1rem}.foot .brand small{color:#9db5a6}
        .foot nav{display:flex;flex-wrap:wrap;justify-content:center;gap:.4rem 1.2rem;margin-bottom:1.1rem}.foot a{color:#e8f1ea;text-decoration:none;font-weight:600}.foot p{max-width:30rem;margin:0 auto;line-height:1.6}.foot p a{color:var(--gold2)}
        /* install banner (built by /js/install-banner.js) */
        #ib{background:var(--card);color:var(--ink);border-radius:24px;padding:1rem 1.1rem;margin:0 0 1rem;box-shadow:0 0 0 1.5px var(--gold2),0 18px 36px -18px rgba(13,46,31,.5)}
        #ib b{display:block;font-size:1.02rem}#ib ol{margin:.6rem 0;padding-left:1.2rem;font-size:.92rem;color:#35463b}#ib li{margin:.15rem 0}
        #ib button{font:inherit;font-weight:700;border:0;border-radius:999px;min-height:44px;padding:0 1.3rem;margin-right:.45rem;background:#ece9df;color:#333}#ib button.p{background:var(--g7);color:#fff}
        /* ================= landing ================= */
        .top{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:max(14px,env(safe-area-inset-top)) 18px 0}
        .top .brand{color:#fff;font-size:1rem}.top .brand img{width:42px;height:42px;border-radius:14px;box-shadow:0 0 0 2.5px rgba(255,255,255,.85)}.top .brand small{color:#bcd5c5}
        .top .pill{background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
        .lhero{position:relative;overflow:hidden;color:#fff;padding:104px 22px 0;background:radial-gradient(90% 55% at 85% 8%,rgba(240,207,134,.22),rgba(240,207,134,0) 60%),radial-gradient(120% 80% at 100% 0%,#2f7550 0%,#174c33 46%,#0d2e1f 100%)}
        .lhero:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.09) 1.2px,transparent 1.6px);background-size:24px 24px;-webkit-mask-image:linear-gradient(#000 0,transparent 75%);mask-image:linear-gradient(#000 0,transparent 75%)}
        .lhero .in{position:relative;max-width:36rem;margin:0 auto}
        .chip{display:inline-flex;align-items:center;gap:.5rem;padding:.42rem .85rem .42rem .5rem;border-radius:999px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3);font-size:.78rem;font-weight:700;letter-spacing:.02em;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
        .chip i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--gold);color:var(--ink);font-style:normal;font-size:.8rem;font-weight:900}
        .lhero h1{margin:1.1rem 0 .95rem;font-weight:800;letter-spacing:-.04em;line-height:.98}
        .lhero h1 .a{display:block;font-size:clamp(3rem,15.5vw,4.6rem);background:linear-gradient(180deg,#fff 30%,#cfe7d6);-webkit-background-clip:text;background-clip:text;color:transparent}
        .lhero h1 .b{display:block;margin-top:.55rem;font-size:clamp(1.05rem,4.6vw,1.35rem);font-weight:600;letter-spacing:-.01em;line-height:1.25;color:var(--gold2)}
        .lhero .lead{max-width:27rem;font-size:1.04rem;color:#cfe0d5;margin-bottom:1.5rem}
        .cta{display:flex;flex-direction:column;gap:.7rem;max-width:22rem}.cta .btn{min-height:58px;font-size:1.06rem}
        .cta .browse{align-self:flex-start;color:#e8f1ea;font-weight:700;text-decoration:none;padding:.5rem 0;border-bottom:2px solid rgba(240,207,134,.7)}
        .lhero #install-slot{margin-top:1.4rem;max-width:26rem}
        .scene{display:block;width:calc(100% + 44px);max-width:none;margin:.4rem -22px -2px;position:relative}
        @keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes tw{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
        .scene .f1,.scene .f2,.scene .f3{animation:fl 5.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.scene .f2{animation-delay:-1.8s;animation-duration:6.5s}.scene .f3{animation-delay:-3.2s;animation-duration:5s}
        .scene .sp{animation:tw 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.scene .sp:nth-of-type(2n){animation-delay:-1.4s}
        .sec{max-width:40rem;margin:0 auto;padding:3rem 22px 0}.sec h2{font-size:clamp(1.7rem,7.4vw,2.3rem);font-weight:800;margin:.6rem 0 .5rem;display:block}.sec h2:before{display:none}.sec .sub{color:var(--muted);max-width:30rem}
        /* features: each illustration has its own shape */
        .feat{display:grid;grid-template-columns:138px 1fr;gap:20px;align-items:center;margin:2rem 0}.feat:nth-of-type(even){grid-template-columns:1fr 138px}.feat:nth-of-type(even) .art{order:2}
        .art{position:relative;display:grid;place-items:end center;overflow:hidden}.art svg{width:100%;height:auto;display:block}
        .art.arch{height:168px;border-radius:999px 999px 26px 26px;background:linear-gradient(180deg,#e9f3ec,var(--sage))}
        .art.disc{height:138px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#fbefcf,var(--cham));place-items:center}
        .art.leaf{height:158px;border-radius:70px 14px 70px 14px;background:linear-gradient(160deg,#f9e5dc,var(--blush))}
        .art.tall{height:176px;border-radius:70px;background:linear-gradient(180deg,#d9e9df,#bcd6c6);place-items:center}
        .feat .num{font-size:.78rem;font-weight:800;letter-spacing:.14em;color:var(--gold-d)}.feat h3{font-size:1.28rem;font-weight:800;margin:.2rem 0 .35rem}.feat p{color:var(--muted);font-size:.98rem}
        /* associations rail (circles = identity) */
        .rail{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x proximity;margin:1.3rem -22px 0;padding:4px 22px 14px;scrollbar-width:none}.rail::-webkit-scrollbar{display:none}
        .crest{flex:0 0 96px;scroll-snap-align:start;text-align:center;text-decoration:none;color:var(--ink)}
        .crest .c{display:grid;place-items:center;width:88px;height:88px;margin:0 auto .55rem;border-radius:50%;color:#fff;font-weight:800;font-size:1.6rem;letter-spacing:-.02em;overflow:hidden;box-shadow:0 0 0 4px var(--paper),0 0 0 6px rgba(13,46,31,.14),0 14px 22px -12px rgba(13,46,31,.7)}.crest .c img{width:100%;height:100%;object-fit:cover}
        .crest b{display:block;font-size:.84rem;line-height:1.25}
        /* clubs: avatar + text on hairlines */
        .rows{margin-top:1.1rem}.row{display:flex;align-items:center;gap:15px;padding:.95rem 0;border-top:1px solid var(--line);text-decoration:none;color:inherit;position:relative;padding-right:1.6rem}.row:last-child{border-bottom:1px solid var(--line)}
        .row .c{flex:0 0 52px;display:grid;place-items:center;width:52px;height:52px;border-radius:18px 18px 18px 6px;color:#fff;font-weight:800;font-size:1.05rem;overflow:hidden}.row .c img{width:100%;height:100%;object-fit:cover}
        .row b{display:block;font-size:1.05rem}.row span{display:block;color:var(--muted);font-size:.9rem;line-height:1.4;margin-top:2px}
        .row:after{content:"";position:absolute;right:3px;top:50%;width:9px;height:9px;border-right:2.5px solid var(--g5);border-top:2.5px solid var(--g5);transform:translateY(-50%) rotate(45deg)}
        .more{display:inline-flex;align-items:center;gap:.4rem;margin-top:1rem;font-weight:800;text-decoration:none;color:var(--g6)}.more:after{content:"\2192";transition:transform .15s}.more:active:after{transform:translateX(4px)}
        /* programmes: a timeline */
        .tl{list-style:none;margin:1.3rem 0 0;padding:0 0 0 0;position:relative}.tl:before{content:"";position:absolute;left:35px;top:14px;bottom:14px;width:2px;background:repeating-linear-gradient(var(--gold) 0 6px,transparent 6px 11px)}
        .tl li{display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:start;padding:.55rem 0 1.15rem;position:relative}
        .tl .d{position:relative;z-index:1;text-align:center;width:70px;padding:.3rem 0;background:var(--paper)}.tl .d b{display:block;font-size:1.9rem;font-weight:800;letter-spacing:-.04em;line-height:1}.tl .d span{display:block;font-size:.7rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--red);margin-top:3px}
        .tl h3{font-size:1.1rem;font-weight:800;margin:.2rem 0 .15rem}.tl p{color:var(--muted);font-size:.92rem}.tl a{color:var(--g6);font-weight:700;text-decoration:none}.tl .free{color:var(--g5);font-weight:800}
        /* install band: the one dark block */
        .band{position:relative;margin:3.4rem 0 0;color:#fff;border-radius:40px 40px 0 0;background:radial-gradient(100% 70% at 100% 0%,#2f7550,#174c33 55%,#0d2e1f);overflow:hidden}
        .band .in{max-width:40rem;margin:0 auto;padding:2.6rem 22px 0;display:grid;grid-template-columns:1fr 132px;gap:6px;align-items:end}
        .band h2{font-size:clamp(1.65rem,7vw,2.2rem);font-weight:800;color:#fff}.band .kick{color:var(--gold2)}.band p{color:#cfe0d5;margin:.6rem 0 1.2rem}
        .band ol{list-style:none;margin:0 0 2.2rem;padding:0;counter-reset:s}.band li{counter-increment:s;display:flex;gap:.7rem;align-items:flex-start;margin:.55rem 0;font-size:.95rem;color:#e3efe6}
        .band li:before{content:counter(s);flex:0 0 26px;height:26px;display:grid;place-items:center;border-radius:50%;background:var(--gold);color:var(--ink);font-weight:800;font-size:.82rem}
        .band svg{width:132px;height:auto;display:block;margin-bottom:-3px}
        .about{max-width:40rem;margin:0 auto;padding:3rem 22px 0}.about p:not(.kick){color:#33443a;font-size:1.04rem;margin-top:.9rem}.about .faq{margin-top:1.6rem}
        @media (min-width:860px){.lhero{padding-top:120px}.lhero .in{max-width:62rem;display:grid;grid-template-columns:1.05fr 1fr;column-gap:2rem;align-items:center}.lhero .in>.txt{grid-column:1}.scene{width:100%;max-width:560px;margin:0 auto;grid-column:2;grid-row:1}.lhero{padding-bottom:0}.sec,.about{max-width:46rem}.band .in{max-width:46rem}}
        @supports (animation-timeline:view()){@keyframes rise{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}.feat,.rows .row,.tl li,.rail,.faq details{animation:rise linear both;animation-timeline:view();animation-range:entry 0% entry 55%}}
        @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
    </style>
</head>
<body>
@hasSection('full')
    @yield('full')
@else
    <header class="bar">
        <a class="brand" href="/"><img src="/icons/icon-192.png" alt="Al-Qalam University Katsina logo" width="38" height="38"><span>Student Affairs<small>Al-Qalam University, Katsina</small></span></a>
        <a class="pill" href="/login">Sign in</a>
    </header>
    <div class="w">
        <div id="install-slot"></div>
        @yield('content')
    </div>
@endif
<footer class="foot">
    <a class="brand" href="/"><img src="/icons/icon-192.png" alt="" width="38" height="38"><span>Student Affairs<small>Al-Qalam University, Katsina</small></span></a>
    <nav aria-label="Footer"><a href="/">Home</a><a href="/clubs">Clubs</a><a href="/associations">Associations</a><a href="/login">Sign in</a><a href="/register">Create account</a></nav>
    <p>AUK Student Affairs is the official platform of <a href="https://auk.edu.ng" rel="noopener">Al-Qalam University, Katsina</a>.</p>
</footer>
<script src="/js/install-banner.js" defer></script>
</body>
</html>

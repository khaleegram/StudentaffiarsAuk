<style>
    /* Critical CSS: paints before any script or stylesheet arrives, so there is never a white or black screen. */
    html,body{margin:0;background:#f5f3ee;color-scheme:light}
    #splash{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;overflow:hidden;
        background:#f5f3ee;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
        padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
        transition:opacity .38s ease,transform .38s ease}
    #splash.out{opacity:0;transform:scale(1.04);pointer-events:none}
    #splash:before,#splash:after{content:"";position:absolute;border-radius:50%;filter:blur(8px);pointer-events:none}
    #splash:before{width:62vmax;height:62vmax;left:-28vmax;top:-26vmax;background:radial-gradient(circle,rgba(47,117,80,.20),rgba(47,117,80,0) 68%)}
    #splash:after{width:58vmax;height:58vmax;right:-26vmax;bottom:-24vmax;background:radial-gradient(circle,rgba(236,178,120,.30),rgba(236,178,120,0) 68%)}
    #splash .mark{position:relative;width:104px;height:104px}
    #splash .mark i{position:absolute;inset:-14px;border-radius:38px;border:2px solid rgba(47,117,80,.35);opacity:0;animation:sp-ring 2.4s ease-out .5s infinite}
    #splash .mark img{position:relative;display:block;width:104px;height:104px;border-radius:30px;box-shadow:0 22px 44px -14px rgba(18,61,41,.45),0 0 0 1px rgba(18,61,41,.06);animation:sp-pop .7s cubic-bezier(.2,.9,.25,1.15) both}
    #splash h1{position:relative;margin:26px 0 4px;font-size:24px;line-height:1.15;font-weight:800;letter-spacing:-.02em;color:#123d29;animation:sp-up .6s ease .15s both}
    #splash p{position:relative;margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;font-weight:600;color:#6b7a70;animation:sp-up .6s ease .25s both}
    #splash .bar{position:relative;width:132px;height:4px;margin-top:42px;border-radius:4px;background:rgba(18,61,41,.10);overflow:hidden;animation:sp-up .6s ease .35s both}
    #splash .bar b{position:absolute;inset:0 auto 0 0;width:42%;border-radius:4px;background:linear-gradient(90deg,#2f7550,#5fa37f);animation:sp-bar 1.25s ease-in-out infinite}
    #splash .slow{position:absolute;left:0;right:0;bottom:calc(36px + env(safe-area-inset-bottom));display:none;flex-direction:column;align-items:center;gap:12px;padding:0 28px;text-align:center;font-size:14px;color:#4b5a51}
    #splash.slow .slow{display:flex;animation:sp-up .4s ease both}
    #splash .slow button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:12px 26px;background:#174c33;color:#fff}
    @keyframes sp-pop{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:none}}
    @keyframes sp-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @keyframes sp-ring{0%{opacity:.7;transform:scale(.92)}100%{opacity:0;transform:scale(1.28)}}
    @keyframes sp-bar{0%{transform:translateX(-110%)}100%{transform:translateX(330%)}}
    @media (prefers-reduced-motion:reduce){#splash *,#splash{animation:none!important;transition:none!important}}
</style>

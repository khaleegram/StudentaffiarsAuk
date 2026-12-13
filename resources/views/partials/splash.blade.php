{{-- Launch screen: server-rendered, so it is on screen with the very first bytes. app.jsx calls window.__hideSplash() once the first page has rendered. --}}
<div id="splash" role="status" aria-live="polite" aria-label="Loading AUK Student Affairs">
    <div class="mark"><i></i><img src="/icons/splash-logo.png" width="104" height="104" alt=""></div>
    <h1>Student Affairs</h1>
    <p>Al-Qalam University, Katsina</p>
    <div class="bar" aria-hidden="true"><b></b></div>
    <div class="slow">
        <span>This is taking longer than usual. Your connection may be slow.</span>
        <button type="button" onclick="location.reload()">Try again</button>
    </div>
</div>
<script>
    (function () {
        var s = document.getElementById('splash'); if (!s) return;
        var t = setTimeout(function () { s.classList.add('slow'); }, 10000);
        window.__hideSplash = function () {
            if (s.getAttribute('data-done')) return; s.setAttribute('data-done', '1'); clearTimeout(t);
            s.classList.add('out'); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 450);
        };
    })();
</script>

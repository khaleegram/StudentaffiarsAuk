/* Install banner for the public (server-rendered) pages. Same behaviour as the in-app banner:
   shown on every load until the app is installed; "Not now" only hides it until the next reload. */
(function () {
    if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
    var standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: minimal-ui)').matches || navigator.standalone === true;
    if (standalone) return;
    var slot = document.getElementById('install-slot'); if (!slot) return;
    var deferred = null, installed = false;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var android = /android/i.test(navigator.userAgent);
    function render() {
        if (installed) { slot.innerHTML = ''; return; }
        var steps = deferred ? ['Tap "Install app" below.', 'Confirm with "Install". The app appears on your home screen.']
            : ios ? ['Open this site in Safari (Chrome also works on iOS 16.4+).', 'Tap the Share button (square with an arrow).', 'Scroll down and tap "Add to Home Screen", then "Add".']
            : android ? ['Tap the ⋮ menu at the top right of your browser.', 'Tap "Install app" or "Add to Home screen".', 'Tap "Install".']
            : ['Look for the install icon at the right end of the address bar, or open the browser menu.', 'Choose "Install Student Affairs" (or "Add to Home screen").'];
        slot.innerHTML = '<div id="ib" role="region" aria-label="Install the app"><b>Add Student Affairs to your home screen</b><span style="color:#5b6577;font-size:.9rem">Opens like an app, loads faster, and lets us send you alerts.</span><ol>' +
            steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
            (deferred ? '<button class="p" id="ib-i">Install app</button>' : '') + '<button id="ib-x">Not now</button></div>';
        var x = document.getElementById('ib-x'); if (x) x.onclick = function () { slot.innerHTML = ''; hidden = true; };
        var i = document.getElementById('ib-i'); if (i) i.onclick = function () { deferred.prompt(); deferred.userChoice.then(function (r) { if (r.outcome === 'accepted') { installed = true; } deferred = null; render(); }); };
    }
    var hidden = false;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (!hidden) render(); });
    window.addEventListener('appinstalled', function () { installed = true; render(); });
    if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (a) { if (a.length) { installed = true; render(); } }).catch(function () {});
    render();
})();

/* Student Affairs service worker.
 * Caches only the offline fallback and public static assets (/build, /icons).
 * Authenticated pages, Inertia XHR responses, payments and admin actions are never cached. */
const VERSION = 'v7';
const STATIC_CACHE = `static-${VERSION}`;
const QURAN_CACHE = 'quran-v1'; // the Quran text never changes; kept across updates so it is only downloaded once
const AUDIO_CACHE = 'quran-audio-v1'; // verses a student chose to save for offline listening; the page code writes it, we only keep it
const OFFLINE_URL = '/offline.html';
const UPDATING_URL = '/updating.html'; // shown instead of the host's error page while a new version is starting (502/503/504)

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((c) => c.addAll([OFFLINE_URL, UPDATING_URL, '/icons/icon-192.png', '/icons/icon-512.png', '/icons/splash-logo.png'])).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        Promise.resolve(self.registration.navigationPreload && self.registration.navigationPreload.enable())
            .then(() => caches.keys())
            .then((keys) => Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== QURAN_CACHE && k !== AUDIO_CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;

    // Hashed build assets and icons: cache-first.
    if (url.pathname.startsWith('/build/') || url.pathname.startsWith('/icons/')) {
        event.respondWith(
            caches.match(req).then((hit) => hit || fetch(req).then((res) => {
                if (res.ok) { const copy = res.clone(); caches.open(STATIC_CACHE).then((c) => c.put(req, copy)); }
                return res;
            }))
        );
        return;
    }

    // The Quran text files (public, never change): cache-first.
    if (url.pathname.startsWith('/quran-data/')) {
        event.respondWith(
            caches.match(req).then((hit) => hit || fetch(req).then((res) => {
                if (res.ok) { const copy = res.clone(); caches.open(QURAN_CACHE).then((c) => c.put(req, copy)); }
                return res;
            }))
        );
        return;
    }

    // Page navigations: network only, offline fallback on failure. Responses are never stored.
    // Navigation preload lets the page request start while this worker is still waking up, which saves 50 to 300 ms on phones.
    if (req.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const res = (await event.preloadResponse) || (await fetch(req));
                // The server is mid-deploy: show our own page, which retries by itself, not the hosting error screen.
                if (res.status === 502 || res.status === 503 || res.status === 504) return (await caches.match(UPDATING_URL)) || res;
                return res;
            } catch (e) { return caches.match(OFFLINE_URL); }
        })());
    }
});

self.addEventListener('push', (event) => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data && event.data.text() }; }
    event.waitUntil(
        self.registration.showNotification(data.title || 'Student Affairs', {
            body: data.body || '',
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            tag: data.tag || undefined,
            lang: 'en',
            data: { url: data.url || '/notifications' },
        })
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const target = (event.notification.data && event.notification.data.url) || '/notifications';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
            for (const w of wins) { if ('focus' in w) { w.navigate(target); return w.focus(); } }
            return self.clients.openWindow(target);
        })
    );
});

// Lets the page activate an updated worker immediately.
self.addEventListener('message', (event) => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });

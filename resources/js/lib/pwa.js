import { useEffect, useState } from 'react';

/* Shared PWA helpers: install detection, the captured install prompt, and push subscription. */

export const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: minimal-ui)').matches || window.navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isAndroid = () => /android/i.test(navigator.userAgent);
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// beforeinstallprompt can fire before React mounts, so capture it at module load.
let deferred = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit(); });
    window.addEventListener('appinstalled', () => { deferred = null; emit(); });
}

/** { installed, prompt } — prompt() is null when the browser has no native install dialog to offer. */
export function useInstall() {
    const [, tick] = useState(0);
    const [installed, setInstalled] = useState(() => isStandalone());
    useEffect(() => {
        const l = () => tick((n) => n + 1);
        listeners.add(l);
        const onInstalled = () => setInstalled(true);
        window.addEventListener('appinstalled', onInstalled);
        // Opened in a normal browser tab but the app is already installed (Chrome on Android/desktop).
        navigator.getInstalledRelatedApps?.().then((apps) => { if (apps.length) setInstalled(true); }).catch(() => {});
        return () => { listeners.delete(l); window.removeEventListener('appinstalled', onInstalled); };
    }, []);
    const prompt = deferred ? async () => { const e = deferred; e.prompt(); const r = await e.userChoice; if (r.outcome === 'accepted') setInstalled(true); deferred = null; emit(); } : null;
    return { installed, prompt };
}

const b64 = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const xsrf = () => decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
export const post = (url, body) => fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() }, body: JSON.stringify(body) });

/** Subscribes this device and registers it with the server. Permission must already be granted. */
export async function subscribePush(vapidPublicKey) {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(vapidPublicKey) }));
    await post('/push/subscribe', sub.toJSON());
    return sub;
}

/* A phone belongs to whoever is signed in on it. Re-claim the device on every visit, and let go of it on sign-out. */
export async function claimPushDevice() {
    try {
        if (!pushSupported() || Notification.permission !== 'granted') return;
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub) await post('/push/subscribe', sub.toJSON());
    } catch { /* push is a bonus */ }
}

export async function releasePushDevice() {
    try {
        if (!pushSupported()) return;
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub) { await post('/push/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe(); }
    } catch { /* never block signing out */ }
}

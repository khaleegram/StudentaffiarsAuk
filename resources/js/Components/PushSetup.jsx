import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button, Card, Icon } from './ui';

const b64 = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const xsrf = () => decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
const post = (url, body) => fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() }, body: JSON.stringify(body) });

/* Push is a bonus: everything important is also in the Alerts tab. Permission is only asked after a tap (required on iOS). */
export default function PushSetup() {
    const { vapidPublicKey } = usePage().props;
    const [state, setState] = useState('checking'); // unsupported | needs-install | off | on | blocked
    const [busy, setBusy] = useState(false);
    const [installEvt, setInstallEvt] = useState(null);

    useEffect(() => {
        const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !vapidPublicKey) return setState(ios && !standalone ? 'needs-install' : 'unsupported');
        if (Notification.permission === 'denied') return setState('blocked');
        navigator.serviceWorker.ready.then((reg) => reg.pushManager.getSubscription()).then((sub) => setState(sub ? 'on' : 'off')).catch(() => setState('unsupported'));
        const h = (e) => { e.preventDefault(); setInstallEvt(e); };
        window.addEventListener('beforeinstallprompt', h);
        return () => window.removeEventListener('beforeinstallprompt', h);
    }, [vapidPublicKey]);

    async function enable() {
        setBusy(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm !== 'granted') return setState(perm === 'denied' ? 'blocked' : 'off');
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(vapidPublicKey) });
            await post('/push/subscribe', sub.toJSON());
            setState('on');
        } catch { setState('off'); } finally { setBusy(false); }
    }
    async function disable() {
        setBusy(true);
        try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            if (sub) { await post('/push/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe(); }
            setState('off');
        } finally { setBusy(false); }
    }

    if (state === 'checking') return null;
    return (
        <Card className="space-y-3">
            <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon name="bell" /></span>
                <div>
                    <div className="font-bold text-gray-900">Phone alerts</div>
                    <div className="text-sm text-gray-500">
                        {state === 'on' && 'On. You will get a buzz for new announcements and updates.'}
                        {state === 'off' && 'Get a buzz on your phone for important updates.'}
                        {state === 'blocked' && 'Blocked in your browser settings. Allow notifications for this site to turn it on.'}
                        {state === 'needs-install' && 'On iPhone: tap Share, then "Add to Home Screen", open the app from there and come back here.'}
                        {state === 'unsupported' && 'Not available on this device. You will still see everything in the Alerts tab.'}
                    </div>
                </div>
            </div>
            {state === 'off' && <Button variant="indigo" className="w-full" onClick={enable} disabled={busy}>Turn on alerts</Button>}
            {state === 'on' && <Button variant="outline" className="w-full" onClick={disable} disabled={busy}>Turn off alerts</Button>}
            {installEvt && <Button variant="soft" className="w-full" onClick={() => installEvt.prompt()}><Icon name="download" className="h-5 w-5" />Install app on this device</Button>}
        </Card>
    );
}

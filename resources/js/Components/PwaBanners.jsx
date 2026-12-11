import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { isAndroid, isIOS, isStandalone, pushSupported, subscribePush, useInstall } from '../lib/pwa';
import { Button, Icon } from './ui';

/* Install banner: shown on every page load until the app is installed. "Not now" only hides it until the next reload. */
export function InstallBanner() {
    const { installed, prompt } = useInstall();
    const [hidden, setHidden] = useState(false);
    if (installed || hidden) return null;

    const ios = isIOS();
    const steps = prompt
        ? ['Tap "Install app" below.', 'Confirm with "Install". The app appears on your home screen.']
        : ios
            ? ['Open this site in Safari (Chrome and others also work on iOS 16.4+).', 'Tap the Share button (the square with an arrow, at the bottom or top of the screen).', 'Scroll down and tap "Add to Home Screen", then tap "Add".']
            : isAndroid()
                ? ['Tap the ⋮ menu at the top right of your browser.', 'Tap "Install app" or "Add to Home screen".', 'Tap "Install". Open the app from your home screen.']
                : ['Look for the install icon at the right end of the address bar, or open the browser menu.', 'Choose "Install Student Affairs" (or "Add to Home screen").'];

    return (
        <div role="region" aria-label="Install the app" className="mb-4 rounded-3xl bg-white p-4 ring-1 ring-emerald-200 shadow-[0_8px_30px_-12px_rgba(4,120,87,0.35)]">
            <div className="flex items-start gap-3">
                <img src="/icons/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1">
                    <div className="font-bold text-gray-900">Add Student Affairs to your home screen</div>
                    <div className="text-sm text-gray-600">Opens like an app, loads faster, and lets us send you alerts.</div>
                </div>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-gray-700">
                {steps.map((s, i) => (
                    <li key={i} className="flex gap-2.5"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">{i + 1}</span><span className="pt-0.5">{s}</span></li>
                ))}
            </ol>
            <div className="mt-3 flex gap-2">
                {prompt && <Button variant="amber" className="flex-1" onClick={prompt}><Icon name="download" className="h-5 w-5" />Install app</Button>}
                <Button variant="soft" className={prompt ? '' : 'w-full'} onClick={() => setHidden(true)}>Not now</Button>
            </div>
        </div>
    );
}

/* Alerts banner: shown on every page load until this device is subscribed, then never again.
   On iPhone it only appears once the app is installed (iOS blocks push in Safari tabs). */
export function AlertsBanner() {
    const { vapidPublicKey, auth } = usePage().props;
    const [state, setState] = useState('checking'); // checking | ask | blocked | done
    const [busy, setBusy] = useState(false);
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        if (!auth?.user || !vapidPublicKey || !pushSupported()) return setState('done');
        if (isIOS() && !isStandalone()) return setState('done');
        if (Notification.permission === 'denied') return setState('blocked');
        navigator.serviceWorker.ready.then(async (reg) => {
            const sub = await reg.pushManager.getSubscription();
            if (Notification.permission === 'granted') {
                // Already allowed in this browser: register the device silently, no banner needed.
                try { await subscribePush(vapidPublicKey); setState('done'); } catch { setState(sub ? 'done' : 'ask'); }
            } else setState('ask');
        }).catch(() => setState('done'));
    }, [auth?.user?.id, vapidPublicKey]);

    async function allow() {
        setBusy(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') { await subscribePush(vapidPublicKey); setState('done'); }
            else if (perm === 'denied') setState('blocked');
        } catch { /* stay on the banner so they can retry */ } finally { setBusy(false); }
    }

    if (hidden || state === 'checking' || state === 'done') return null;
    return (
        <div role="region" aria-label="Turn on alerts" className="mb-4 rounded-3xl bg-white p-4 ring-1 ring-violet-200 shadow-[0_8px_30px_-12px_rgba(109,40,217,0.3)]">
            <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><Icon name="bell" /></span>
                <div className="min-w-0 flex-1">
                    <div className="font-bold text-gray-900">{state === 'blocked' ? 'Alerts are blocked' : 'Allow alerts on this device'}</div>
                    <div className="text-sm text-gray-600">
                        {state === 'blocked'
                            ? 'Your browser is blocking notifications. Open the site settings (tap the lock or ⓘ icon next to the address), set Notifications to Allow, then reload.'
                            : 'Get a buzz for new announcements, approvals and schedule changes, even when the app is closed.'}
                    </div>
                </div>
            </div>
            <div className="mt-3 flex gap-2">
                {state === 'ask' && <Button variant="indigo" className="flex-1" onClick={allow} disabled={busy}>Allow alerts</Button>}
                <Button variant="soft" className={state === 'ask' ? '' : 'w-full'} onClick={() => setHidden(true)}>Not now</Button>
            </div>
        </div>
    );
}

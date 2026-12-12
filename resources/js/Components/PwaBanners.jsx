import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { isAndroid, isIOS, isStandalone, pushSupported, subscribePush, useInstall } from '../lib/pwa';
import { Button, Icon } from './ui';

/* Light pages use the white card; the dark home passes dark. */
const SKIN = {
    light: { box: 'bg-white ring-[#e7e5df] shadow-[0_1px_2px_rgba(16,24,20,0.04)]', title: 'text-zinc-900 !font-medium', sub: 'text-zinc-500', main: 'bg-brand-700 text-white', soft: 'bg-brand-50 text-brand-800', chip: 'bg-brand-50 text-brand-700', x: 'text-zinc-400', steps: 'border-zinc-100 text-zinc-700' },
    dark: { box: 'bg-[#111113] ring-white/[0.075]', title: 'text-zinc-100 !font-medium', sub: 'text-zinc-500', main: 'bg-white text-black', soft: 'bg-white/[0.08] text-zinc-200', chip: 'bg-white/[0.05] text-zinc-300', x: 'text-zinc-500', steps: 'border-white/10 text-zinc-300' },
};

/* Install banner: shown on every page load until the app is installed. "Not now" only hides it until the next reload. */
export function InstallBanner({ dark = false }) {
    const k = SKIN[dark ? 'dark' : 'light'];
    const { installed, prompt } = useInstall();
    const [hidden, setHidden] = useState(false);
    const [showSteps, setShowSteps] = useState(false);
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
        <div role="region" aria-label="Install the app" className={`mb-3 rounded-2xl p-2.5 ring-1 ${k.box}`}>
            <div className="flex items-center gap-2.5">
                <img src="/icons/icon-192.png" alt="" className="h-9 w-9 shrink-0 rounded-xl" />
                <div className={`min-w-0 flex-1 text-sm font-bold leading-tight ${k.title}`}>Add to your home screen<span className={`block text-xs font-medium ${k.sub}`}>Opens like an app, loads faster</span></div>
                {prompt
                    ? <button onClick={prompt} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold active:scale-95 ${k.main}`}>Install</button>
                    : <button onClick={() => setShowSteps((v) => !v)} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold active:scale-95 ${k.soft}`}>{showSteps ? 'Hide' : 'How'}</button>}
                <button onClick={() => setHidden(true)} aria-label="Dismiss" className={`flex h-10 w-8 shrink-0 items-center justify-center text-lg ${k.x}`}>✕</button>
            </div>
            {showSteps && !prompt && (
                <ol className={`mt-2 space-y-1.5 border-t pt-2 text-sm ${k.steps}`}>
                    {steps.map((s, i) => <li key={i} className="flex gap-2"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${k.soft}`}>{i + 1}</span><span>{s}</span></li>)}
                </ol>
            )}
        </div>
    );
}

/* Alerts banner: shown on every page load until this device is subscribed, then never again.
   On iPhone it only appears once the app is installed (iOS blocks push in Safari tabs). */
export function AlertsBanner({ dark = false }) {
    const k = SKIN[dark ? 'dark' : 'light'];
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
        <div role="region" aria-label="Turn on alerts" className={`mb-3 rounded-2xl p-2.5 ring-1 ${k.box}`}>
            <div className="flex items-center gap-2.5">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${k.chip}`}><Icon name="bell" className="h-5 w-5" /></span>
                <div className={`min-w-0 flex-1 text-sm font-bold leading-tight ${k.title}`}>{state === 'blocked' ? 'Alerts are blocked' : 'Turn on alerts'}<span className={`block text-xs font-medium ${k.sub}`}>{state === 'blocked' ? 'Allow Notifications in site settings, then reload' : 'News and approvals, even when closed'}</span></div>
                {state === 'ask' && <button onClick={allow} disabled={busy} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold active:scale-95 disabled:opacity-60 ${k.main}`}>Allow</button>}
                <button onClick={() => setHidden(true)} aria-label="Dismiss" className={`flex h-10 w-8 shrink-0 items-center justify-center text-lg ${k.x}`}>✕</button>
            </div>
        </div>
    );
}

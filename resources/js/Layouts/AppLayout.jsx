import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import { Icon } from '../Components/ui';
import Glyph from '../Components/Glyph';

const TABS = {
    student: [['Home', '/dashboard', 'home'], ['Join', '/programmes', 'grid'], ['Groups', '/groups', 'users'], ['Help', '/requests', 'chat'], ['Alerts', '/notifications', 'bell']],
    leader: [['Home', '/dashboard', 'home'], ['My groups', '/my-groups', 'users'], ['Programmes', '/programmes', 'grid'], ['News', '/announcements', 'megaphone'], ['Alerts', '/notifications', 'bell']],
    coordinator: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Groups', '/groups', 'users'], ['News', '/announcements', 'megaphone'], ['Alerts', '/notifications', 'bell']],
    admin: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Requests', '/requests', 'chat'], ['Admin', '/admin', 'shield'], ['Alerts', '/notifications', 'bell']],
};

function useOnline() {
    const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
    useEffect(() => {
        const up = () => setOnline(true), down = () => setOnline(false);
        window.addEventListener('online', up); window.addEventListener('offline', down);
        return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
    }, []);
    return online;
}

/** Success and error messages from the last action. */
export function Flash({ dark = false }) {
    const { flash } = usePage().props;
    const ok = dark ? 'bg-emerald-500/10 text-emerald-200 ring-emerald-400/20' : 'bg-emerald-50 text-emerald-900 ring-emerald-100';
    const bad = dark ? 'bg-rose-500/10 text-rose-200 ring-rose-400/20' : 'bg-rose-50 text-rose-900 ring-rose-100';
    return (
        <>
            {flash?.success && <div role="status" className={`mb-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ${ok}`}><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{flash.success}</div>}
            {flash?.error && <div role="alert" className={`mb-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ${bad}`}><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />{flash.error}</div>}
        </>
    );
}

function BottomNav() {
    const page = usePage();
    const { auth, unreadNotifications } = page.props;
    const tabs = TABS[auth.user?.role] ?? [];
    const path = page.url.split('?')[0];
    const active = (href) => (href === '/dashboard' ? path === href : path === href || path.startsWith(href + '/'));

    return (
        <nav aria-label="Main" className="fixed inset-x-3 bottom-2.5 z-20 mx-auto max-w-md rounded-[1.6rem] bg-night-900/95 pb-[env(safe-area-inset-bottom)] shadow-[0_14px_40px_-10px_rgba(0,0,0,0.55)] ring-1 ring-white/10 backdrop-blur">
            <div className="flex items-stretch px-1">
                {tabs.map(([label, href, icon], i) => {
                    const on = active(href);
                    return (
                        <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="relative flex min-h-[3.7rem] flex-1 flex-col items-center justify-center gap-1">
                            {i > 0 && <span className="absolute left-0 top-1/2 h-7 w-px -translate-y-1/2 bg-white/10" aria-hidden="true" />}
                            <Glyph name={icon} weight={on ? 'fill' : 'regular'} className={`h-6 w-6 ${on ? 'text-sun-400' : 'text-gray-400'}`} />
                            <span className={`text-[11px] leading-none ${on ? 'font-semibold text-sun-400' : 'font-medium text-gray-400'}`}>{label}</span>
                            {on && <span className="absolute bottom-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-full bg-sun-400" aria-hidden="true" />}
                            {href === '/notifications' && unreadNotifications > 0 && <span className="absolute right-[calc(50%-1.35rem)] top-1.5 min-w-[1.15rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.15rem] text-white ring-2 ring-night-900">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

export default function AppLayout({ children }) {
    const page = usePage();
    const { auth } = page.props;
    const online = useOnline();
    const path = page.url.split('?')[0];
    const initial = (auth.user?.name || '?').trim().charAt(0).toUpperCase();
    const offline = !online && <div role="status" className="relative z-30 bg-amber-600 px-4 py-2 text-center text-sm font-semibold text-white">No internet. You can read this page, but changes need a connection.</div>;

    // Home draws its own full-width header, banners and messages.
    if (path === '/dashboard') {
        return (
            <div className="min-h-screen bg-night-950 pb-28 text-white">
                {offline}
                {children}
                <BottomNav />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper pb-28">
            {offline}
            <div className="mx-auto max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))]">
                <InstallBanner />
                <AlertsBanner />
                <header className="flex items-center gap-2.5 px-1 pb-1">
                    <img src="/images/logo-128.png" alt="Al-Qalam University" className="h-8 w-8 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-gray-700">AUK Student Affairs</span>
                    <Link href="/profile" aria-label="My profile" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">{initial}</Link>
                </header>
                <main className="py-4">
                    <Flash />
                    {children}
                </main>
            </div>
            <BottomNav />
        </div>
    );
}

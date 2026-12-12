import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import { Icon } from '../Components/ui';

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
export function Flash() {
    const { flash } = usePage().props;
    return (
        <>
            {flash?.success && <div role="status" className="mb-4 flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{flash.success}</div>}
            {flash?.error && <div role="alert" className="mb-4 flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-100"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />{flash.error}</div>}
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
        <nav aria-label="Main" className="float-shadow fixed inset-x-3 bottom-2.5 z-20 mx-auto max-w-md rounded-[1.6rem] bg-white/95 pb-[env(safe-area-inset-bottom)] ring-1 ring-black/5 backdrop-blur">
            <div className="flex items-stretch px-1 py-1.5">
                {tabs.map(([label, href, icon]) => {
                    const on = active(href);
                    return (
                        <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5">
                            <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${on ? 'bg-brand-700 text-white' : 'text-gray-500'}`}><Icon name={icon} className="h-[21px] w-[21px]" /></span>
                            <span className={`text-[11px] leading-none ${on ? 'font-bold text-brand-800' : 'font-medium text-gray-500'}`}>{label}</span>
                            {href === '/notifications' && unreadNotifications > 0 && <span className="absolute right-[calc(50%-1.4rem)] top-0 min-w-[1.15rem] rounded-full bg-gold-500 px-1 text-center text-[10px] font-bold leading-[1.15rem] text-white ring-2 ring-white">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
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
            <div className="min-h-screen bg-paper pb-28">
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

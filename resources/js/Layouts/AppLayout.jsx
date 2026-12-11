import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Icon } from '../Components/ui';

const TABS = {
    student: [['Home', '/dashboard', 'home'], ['Join', '/programmes', 'grid'], ['Schedule', '/schedule', 'calendar'], ['Help', '/requests', 'chat'], ['Alerts', '/notifications', 'bell']],
    leader: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Proposals', '/proposals', 'file'], ['News', '/announcements', 'megaphone'], ['Alerts', '/notifications', 'bell']],
    coordinator: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Schedule', '/schedule', 'calendar'], ['News', '/announcements', 'megaphone'], ['Alerts', '/notifications', 'bell']],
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

export default function AppLayout({ children }) {
    const page = usePage();
    const { auth, flash, unreadNotifications } = page.props;
    const online = useOnline();
    const tabs = TABS[auth.user?.role] ?? [];
    const path = page.url.split('?')[0];
    const active = (href) => (href === '/dashboard' ? path === href : path === href || path.startsWith(href + '/'));
    const initial = (auth.user?.name || '?').trim().charAt(0).toUpperCase();

    return (
        <div className="min-h-screen bg-slate-50 pb-28">
            {!online && <div role="status" className="bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-white">No internet. You can read this page, but changes need a connection.</div>}
            <header className="sticky top-0 z-20 bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-700 pt-[env(safe-area-inset-top)] shadow-md">
                <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
                    <Link href="/dashboard" className="flex items-center gap-2.5 font-extrabold text-white">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-lg">A</span>
                        <span className="leading-tight">AUK<span className="block text-xs font-medium text-emerald-100">Student Affairs</span></span>
                    </Link>
                    <Link href="/profile" aria-label="My profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-base font-extrabold text-indigo-700 shadow">{initial}</Link>
                </div>
            </header>

            <main className="mx-auto max-w-2xl px-4 py-5">
                {flash?.success && <div role="status" className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{flash.success}</div>}
                {flash?.error && <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 ring-1 ring-rose-200"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />{flash.error}</div>}
                {children}
            </main>

            <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
                <div className="mx-auto flex max-w-2xl px-2 pt-2">
                    {tabs.map(([label, href, icon]) => {
                        const on = active(href);
                        return (
                            <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="relative flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold">
                                <span className={`flex h-8 w-14 items-center justify-center rounded-full transition ${on ? 'bg-indigo-100 text-indigo-700' : 'text-gray-400'}`}><Icon name={icon} className="h-6 w-6" /></span>
                                <span className={on ? 'text-indigo-700' : 'text-gray-500'}>{label}</span>
                                {href === '/notifications' && unreadNotifications > 0 && <span className="absolute right-[22%] top-1 min-w-5 rounded-full bg-rose-500 px-1 text-center text-[10px] leading-5 text-white">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}

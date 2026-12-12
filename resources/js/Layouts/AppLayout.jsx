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

const TAB_COLORS = [
    { on: 'bg-emerald-600 text-white', off: 'bg-emerald-100 text-emerald-700' },
    { on: 'bg-indigo-600 text-white', off: 'bg-indigo-100 text-indigo-700' },
    { on: 'bg-amber-600 text-white', off: 'bg-amber-100 text-amber-700' },
    { on: 'bg-violet-600 text-white', off: 'bg-violet-100 text-violet-700' },
    { on: 'bg-fuchsia-600 text-white', off: 'bg-fuchsia-100 text-fuchsia-700' },
];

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

    const first = (auth.user?.name || '').trim().split(' ')[0];
    const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs' }[auth.user?.role];
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });

    return (
        <div className="min-h-screen bg-[#faf8f4] pb-32">
            {!online && <div role="status" className="bg-amber-600 px-4 py-2 text-center text-sm font-semibold text-white">No internet. You can read this page, but changes need a connection.</div>}
            <div className="mx-auto max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))]">
                <InstallBanner />
                <AlertsBanner />
                {path === '/dashboard' ? (
                    <header className="hero relative overflow-hidden rounded-3xl p-4">
                        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-white/50" />
                        <div className="relative flex items-center gap-3">
                            <img src="/images/logo-128.png" alt="Al-Qalam University" className="h-11 w-11 shrink-0" />
                            <div className="min-w-0 flex-1">
                                <div className="truncate text-xl font-bold leading-tight tracking-tight text-gray-900">{hello}, {first || 'there'}</div>
                                <div className="truncate text-sm text-gray-600">{date}{ROLE ? ` · ${ROLE}` : ''}</div>
                            </div>
                            <Link href="/profile" aria-label="My profile" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-base font-bold text-white ring-2 ring-white/80">{initial}</Link>
                        </div>
                    </header>
                ) : (
                    <header className="flex items-center gap-2.5 px-1 pb-1">
                        <img src="/images/logo-128.png" alt="Al-Qalam University" className="h-8 w-8 shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-sm font-bold text-gray-700">AUK Student Affairs</span>
                        <Link href="/profile" aria-label="My profile" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">{initial}</Link>
                    </header>
                )}

                <main className="py-4">
                    {flash?.success && <div role="status" className="mb-4 flex items-start gap-2 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-900"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{flash.success}</div>}
                    {flash?.error && <div role="alert" className="mb-4 flex items-start gap-2 rounded-2xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />{flash.error}</div>}
                    {children}
                </main>
            </div>

            <nav aria-label="Main" className="fixed inset-x-3 bottom-2.5 z-20 mx-auto max-w-md rounded-[1.75rem] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_10px_40px_-8px_rgba(28,36,52,0.25)] ring-1 ring-gray-200">
                <div className="flex items-center gap-1 px-1.5 py-1.5">
                    {tabs.map(([label, href, icon], i) => {
                        const on = active(href);
                        const c = TAB_COLORS[i % TAB_COLORS.length];
                        return (
                            <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`relative flex items-center justify-center transition-all duration-200 ${on ? `min-h-12 flex-none gap-1.5 rounded-full px-3.5 ${c.on}` : 'min-h-12 flex-1 flex-col gap-1'}`}>
                                <span className={`flex items-center justify-center rounded-2xl ${on ? 'h-8 w-8 bg-white/20' : `h-8 w-10 ${c.off}`}`}><Icon name={icon} className="h-5 w-5" /></span>
                                <span className={`text-[11px] font-semibold ${on ? '' : 'text-gray-600'}`}>{label}</span>
                                {href === '/notifications' && unreadNotifications > 0 && <span className="absolute right-1 top-0.5 min-w-5 rounded-full bg-rose-600 px-1 text-center text-[10px] font-bold leading-5 text-white ring-2 ring-white">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}

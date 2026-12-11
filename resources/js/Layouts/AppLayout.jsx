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

    const first = (auth.user?.name || '').trim().split(' ')[0];
    const ROLE = { student: 'Student', leader: 'Leader', coordinator: 'Coordinator', admin: 'Admin' }[auth.user?.role];

    return (
        <div className="min-h-screen bg-[#0b0720]">
            {!online && <div role="status" className="relative z-30 bg-amber-500 px-4 py-2 text-center text-sm font-bold text-white">No internet. You can read this page, but changes need a connection.</div>}
            <div className="aurora relative overflow-hidden pt-[env(safe-area-inset-top)]">
                <div className="animate-float pointer-events-none absolute -left-10 top-6 h-40 w-40 rounded-full bg-fuchsia-400/40 blur-3xl" />
                <div className="animate-float-slow pointer-events-none absolute -right-8 top-16 h-48 w-48 rounded-full bg-amber-300/30 blur-3xl" />
                <div className="relative mx-auto max-w-2xl px-4 pb-14 pt-4">
                    <div className="flex items-center justify-between">
                        <Link href="/dashboard" className="flex items-center gap-3 text-white">
                            <span className="flex h-11 w-11 rotate-3 items-center justify-center rounded-2xl bg-white text-xl font-black text-fuchsia-600 shadow-lg shadow-fuchsia-900/40">A</span>
                            <span className="text-lg font-black leading-none tracking-tight">AUK<span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.18em] text-fuchsia-100">Student Affairs</span></span>
                        </Link>
                        <Link href="/profile" aria-label="My profile" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-lg font-black text-white shadow-lg ring-2 ring-white/70">{initial}</Link>
                    </div>
                    <div className="mt-5 flex items-center gap-2 text-white">
                        <span className="text-2xl font-black tracking-tight">Hey {first || 'there'}</span><span className="animate-float text-2xl">✨</span>
                        {ROLE && <span className="ml-auto rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur">{ROLE}</span>}
                    </div>
                </div>
            </div>

            <main className="sheet relative z-10 mx-auto -mt-8 min-h-[75vh] max-w-2xl rounded-t-[2.5rem] px-4 pb-36 pt-6 shadow-[0_-12px_40px_-10px_rgba(236,72,153,0.5)]">
                {flash?.success && <div role="status" className="animate-pop mb-4 flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 ring-1 ring-emerald-200"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{flash.success}</div>}
                {flash?.error && <div role="alert" className="animate-pop mb-4 flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-900 ring-1 ring-rose-200"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />{flash.error}</div>}
                {children}
            </main>

            <nav aria-label="Main" className="fixed inset-x-3 bottom-3 z-20 mx-auto max-w-md rounded-[2rem] bg-[#1a1040]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_18px_50px_-8px_rgba(124,58,237,0.8)] ring-1 ring-white/15 backdrop-blur-xl">
                <div className="flex px-1.5 py-1.5">
                    {tabs.map(([label, href, icon]) => {
                        const on = active(href);
                        return (
                            <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold">
                                <span className={`flex h-9 w-12 items-center justify-center rounded-2xl transition-all duration-200 ${on ? 'scale-110 bg-gradient-to-br from-fuchsia-500 to-orange-400 text-white shadow-lg shadow-fuchsia-500/50' : 'text-violet-300/70'}`}><Icon name={icon} className="h-6 w-6" /></span>
                                <span className={on ? 'text-white' : 'text-violet-300/70'}>{label}</span>
                                {href === '/notifications' && unreadNotifications > 0 && <span className="absolute right-[18%] top-0.5 min-w-5 rounded-full bg-amber-400 px-1 text-center text-[10px] font-black leading-5 text-[#1a1040] ring-2 ring-[#1a1040]">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}

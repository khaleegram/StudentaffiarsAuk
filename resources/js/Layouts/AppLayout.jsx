import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import { Icon } from '../Components/ui';
import LangToggle from '../Components/LangToggle';
import Glyph from '../Components/Glyph';
import { claimPushDevice } from '../lib/pwa';
import { warmTabs } from '../lib/warm';

const TABS = {
    guest: [['Home', '/dashboard', 'home'], ['Join', '/programmes', 'grid'], ['Clubs', '/groups', 'users'], ['News', '/announcements', 'megaphone'], ['Sign in', '/login', 'user']],
    student: [['Home', '/dashboard', 'home'], ['Join', '/programmes', 'grid'], ['Clubs', '/groups', 'users'], ['Help', '/requests', 'chat'], ['Inbox', '/chat', 'inbox']],
    leader: [['Home', '/dashboard', 'home'], ['My groups', '/my-groups', 'users'], ['Programmes', '/programmes', 'grid'], ['Inbox', '/chat', 'inbox']],
    coordinator: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Groups', '/groups', 'users'], ['Inbox', '/chat', 'inbox']],
    admin: [['Home', '/dashboard', 'home'], ['Programmes', '/programmes', 'grid'], ['Requests', '/requests', 'chat'], ['Admin', '/admin', 'shield'], ['Inbox', '/chat', 'inbox']],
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
    const ok = dark ? 'bg-brand-500/10 text-emerald-200 ring-emerald-400/20' : 'bg-brand-50 text-emerald-900 ring-emerald-100';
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
    const { auth, unreadChats } = page.props;
    const unread = unreadChats || 0;
    const tabs = TABS[auth.user?.role ?? 'guest'] ?? [];
    const path = page.url.split('?')[0];
    const within = (h) => path === h || path.startsWith(h + '/');
    const active = (href) => (href === '/dashboard' ? path === href : within(href));
    // Once the first screen is up, quietly get the other tabs ready so tapping them is instant.
    useEffect(() => warmTabs(tabs.map((t) => t[1]), path), [auth.user?.role]);

    return (
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 transform-gpu border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto flex max-w-xl items-stretch">
                {tabs.map(([label, href, icon]) => {
                    const on = active(href);
                    return (
                        <Link key={href} href={href} prefetch="click" cacheFor="60s" aria-current={on ? 'page' : undefined} className="relative flex min-h-[3.6rem] flex-1 flex-col items-center justify-center gap-1">
                            {on && <span className="absolute top-0 h-[2px] w-7 rounded-full bg-brand-700" aria-hidden="true" />}
                            <Glyph name={icon} weight={on ? 'fill' : 'regular'} className={`h-[22px] w-[22px] ${on ? 'text-brand-800' : 'text-zinc-500'}`} />
                            <span className={`text-[10.5px] leading-none ${on ? 'font-semibold text-brand-800' : 'font-medium text-zinc-500'}`}>{label}</span>
                            {href === '/chat' && unread > 0 && <span className="absolute right-[calc(50%-1.3rem)] top-1.5 min-w-[1.05rem] rounded-full bg-rose-600 px-1 text-center text-[9.5px] font-bold leading-[1.05rem] text-white">{unread > 9 ? '9+' : unread}</span>}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

/** The top bar: always in view while the page scrolls under it. Bell opens Alerts and News. */
function AppBar({ wide, canGoBack }) {
    const { auth, unreadNotifications } = usePage().props;
    const back = () => (window.history.length > 1 ? window.history.back() : router.visit('/dashboard'));
    const initials = (auth.user?.name || '?').replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    return (
        <>
        <header className="fixed inset-x-0 top-0 z-30 transform-gpu border-b border-zinc-200 bg-paper pt-[env(safe-area-inset-top)]">
            <div className={`mx-auto flex h-14 items-center gap-2.5 px-5 ${wide ? 'max-w-2xl lg:max-w-5xl lg:px-10' : 'max-w-2xl px-4'}`}>
                {canGoBack && <button onClick={back} aria-label="Back" className="-ml-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-700 active:bg-zinc-200/60"><Glyph name="chevron" weight="bold" className="h-5 w-5 rotate-180" /></button>}
                <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-2.5">
                    <img src="/images/logo-128.png" alt="Al-Qalam University" className="h-8 w-8 shrink-0" />
                    <span className="min-w-0 truncate text-[14px] font-medium text-zinc-800">Student Affairs<span className="hidden text-zinc-500 lg:inline"> · Al-Qalam University, Katsina</span></span>
                </Link>
                <LangToggle />
                {auth.user ? (
                    <>
                    <Link href="/notifications" aria-label={unreadNotifications ? `Alerts and news, ${unreadNotifications} unread` : 'Alerts and news'} className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600">
                        <Glyph name="bell" weight="regular" className="h-[18px] w-[18px]" />
                        {unreadNotifications > 0 && <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-rose-500" />}
                    </Link>
                    <Link href="/profile" aria-label="My profile" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-800 text-[12.5px] font-semibold text-white">{initials}</Link>
                    </>
                ) : (
                    <>
                        <Link href="/login" className="flex h-9 items-center rounded-full px-3.5 text-[13.5px] font-semibold text-brand-800 ring-1 ring-zinc-300 active:bg-zinc-100">Sign in</Link>
                        <Link href="/register" className="flex h-9 items-center rounded-full bg-brand-700 px-3.5 text-[13.5px] font-semibold text-white active:bg-brand-800">Join</Link>
                    </>
                )}
            </div>
        </header>
        {/* The bar is fixed, so this keeps the page from starting underneath it. */}
        <div aria-hidden="true" style={{ height: 'calc(3.5rem + 1px + env(safe-area-inset-top))' }} />
        </>
    );
}

export default function AppLayout({ children }) {
    const page = usePage();
    const { auth, unreadNotifications } = page.props;
    const online = useOnline();
    useEffect(() => { if (auth.user) claimPushDevice(); }, [auth.user?.id]);
    const path = page.url.split('?')[0];
    const initial = (auth.user?.name || '?').trim().charAt(0).toUpperCase();
    const offline = !online && <div role="status" className="relative z-30 bg-amber-600 px-4 py-2 text-center text-sm font-semibold text-white">No internet. You can read this page, but changes need a connection.</div>;

    // A chat room fills the screen with its own header and message box.
    if (/^\/chat\/\d+/.test(path)) return <div className="min-h-screen bg-paper">{offline}{children}</div>;

    const roots = ['/dashboard', ...(TABS[auth.user?.role ?? 'guest'] ?? []).map((t) => t[1])];
    const wide = path === '/dashboard';
    return (
        <div className="min-h-screen bg-paper pb-24">
            {offline}
            <AppBar wide={wide} canGoBack={!roots.includes(path)} />
            {wide ? children : (
                <div className="mx-auto max-w-2xl px-4">
                    {path === '/dashboard' && auth.user && <><InstallBanner /><AlertsBanner /></>}
                    <main className="py-4">
                        <Flash />
                        {children}
                    </main>
                </div>
            )}
            <BottomNav />
        </div>
    );
}

import { Link, usePage } from '@inertiajs/react';

/** The Inbox's own tabs. */
export default function InboxTabs() {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const items = [['Alerts', '/notifications', props.unreadNotifications], ['News', '/announcements', 0], ['Chats', '/chat', props.unreadChats]];
    return (
        <div className="mb-5 flex gap-1 rounded-xl bg-zinc-200/60 p-1">
            {items.map(([label, href, n]) => {
                const on = path === href || path.startsWith(href + '/');
                return (
                    <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-[13.5px] font-medium transition ${on ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
                        {label}{n > 0 && <span className="min-w-[1.1rem] rounded-full bg-gold-500 px-1 text-center text-[10.5px] font-semibold leading-[1.1rem] text-white">{n > 9 ? '9+' : n}</span>}
                    </Link>
                );
            })}
        </div>
    );
}

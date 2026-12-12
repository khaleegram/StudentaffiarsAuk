import { Link, usePage } from '@inertiajs/react';

/** The Inbox's own tabs. Chats will join these when messaging exists. */
export default function InboxTabs() {
    const path = usePage().url.split('?')[0];
    const items = [['Alerts', '/notifications'], ['News', '/announcements']];
    return (
        <div className="mb-5 flex gap-1 rounded-xl bg-zinc-200/60 p-1">
            {items.map(([label, href]) => {
                const on = path === href || path.startsWith(href + '/');
                return <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex min-h-9 flex-1 items-center justify-center rounded-lg px-2 text-[13.5px] font-medium transition ${on ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>{label}</Link>;
            })}
        </div>
    );
}

import { Head, Link } from '@inertiajs/react';
import InboxTabs from '../../Components/InboxTabs';
import { Empty, PageTitle } from '../../Components/ui';

const initials = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
function ago(iso) {
    if (!iso) return '';
    const d = new Date(iso); const now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function Index({ rooms }) {
    return (
        <>
            <Head title="Chats" />
            <PageTitle title="Inbox" subtitle="Chat with the groups you belong to" />
            <InboxTabs />
            {rooms.length ? (
                <div className="panel divide-y divide-zinc-100 overflow-hidden rounded-xl">
                    {rooms.map((r) => (
                        <Link key={r.id} href={`/chat/${r.id}`} className="flex min-h-[4.5rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-zinc-50 active:bg-zinc-100/70">
                            {r.logo ? <img src={r.logo} alt="" className="h-12 w-12 shrink-0 rounded-full bg-white object-cover ring-1 ring-zinc-200" />
                                : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[15px] font-semibold text-brand-800 ring-1 ring-brand-100">{initials(r.name)}</span>}
                            <div className="min-w-0 flex-1">
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className={`truncate text-[15px] text-zinc-900 ${r.unread ? 'font-semibold' : 'font-medium'}`}>{r.name}</span>
                                    <span className={`shrink-0 text-[11.5px] ${r.unread ? 'font-medium text-brand-700' : 'text-zinc-400'}`}>{ago(r.last?.at)}</span>
                                </div>
                                <div className="mt-0.5 flex items-center justify-between gap-2">
                                    <span className="truncate text-[13px] text-zinc-500">{r.last ? `${r.last.by ? r.last.by.split(' ')[0] + ': ' : ''}${r.last.text}` : r.label}</span>
                                    {r.unread > 0 && <span className="min-w-[1.25rem] shrink-0 rounded-full bg-brand-700 px-1.5 text-center text-[11px] font-semibold leading-5 text-white">{r.unread > 99 ? '99+' : r.unread}</span>}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : <Empty icon="chat" title="No chats yet" hint="When you join a club or association, its chat appears here." />}
        </>
    );
}

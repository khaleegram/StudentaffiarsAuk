import { Head, Link } from '@inertiajs/react';
import InboxTabs from '../../Components/InboxTabs';
import { Empty, Icon, Pager, PageTitle } from '../../Components/ui';

export default function Index({ announcements, canPost }) {
    return (
        <>
            <Head title="News" />
            <PageTitle title="Alerts and news" action={canPost && <Link href="/announcements/create" aria-label="New announcement" className="grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-white"><Icon name="plus" className="h-5 w-5" /></Link>} />
            <InboxTabs />
            {announcements.data.length ? (
                <ul className="panel px-4">
                    {announcements.data.map((a) => (
                        <li key={a.id} className="border-b border-zinc-100 last:border-0">
                            <Link href={`/announcements/${a.id}`} className="block py-3.5 active:opacity-70">
                                <span className="flex items-center justify-between gap-2"><span className="text-[11.5px] font-semibold uppercase tracking-wider text-gold-700">{a.target}</span><span className="text-xs text-zinc-400">{a.when}</span></span>
                                <span className="mt-0.5 block text-[15.5px] font-semibold leading-snug text-zinc-900">{a.title}</span>
                                <span className="mt-0.5 line-clamp-2 text-[13.5px] text-zinc-500">{a.body}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : <Empty icon="megaphone" title="No news yet" hint="Announcements will appear here." />}
            <Pager data={announcements} />
        </>
    );
}

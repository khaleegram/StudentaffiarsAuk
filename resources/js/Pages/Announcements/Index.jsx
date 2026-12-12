import { Head, Link } from '@inertiajs/react';
import InboxTabs from '../../Components/InboxTabs';
import { Badge, Button, Empty, Icon, Pager, PageTitle } from '../../Components/ui';

export default function Index({ announcements, canPost }) {
    return (
        <>
            <Head title="News" />
            <PageTitle title="Alerts and news" subtitle="Announcements from your groups and Student Affairs" action={canPost && <Button href="/announcements/create" className="!min-h-10 !px-3 text-sm"><Icon name="plus" className="h-5 w-5" />New</Button>} />
            <InboxTabs />
            {announcements.data.length ? (
                <div className="space-y-3">
                    {announcements.data.map((a) => (
                        <Link key={a.id} href={`/announcements/${a.id}`} className="block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                            <div className="mb-1 flex items-center justify-between gap-2"><Badge tone="rose">{a.target}</Badge><span className="text-xs text-gray-400">{a.when}</span></div>
                            <div className="font-bold text-gray-900">{a.title}</div>
                            <p className="mt-1 line-clamp-2 text-sm text-gray-600">{a.body}</p>
                        </Link>
                    ))}
                </div>
            ) : <Empty icon="megaphone" title="No news yet" hint="Announcements will appear here." />}
            <Pager data={announcements} />
        </>
    );
}

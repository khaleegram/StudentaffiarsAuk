import { Head, Link, router } from '@inertiajs/react';
import PushSetup from '../../Components/PushSetup';
import { Button, Empty, Icon, List, PageTitle, Pager, Row } from '../../Components/ui';

export default function Index({ notifications }) {
    const anyUnread = notifications.data.some((n) => !n.read);
    return (
        <>
            <Head title="Alerts" />
            <PageTitle title="Alerts" subtitle="Everything important, in one place" action={anyUnread && <button onClick={() => router.post('/notifications/read-all', {}, { preserveScroll: true })} className="min-h-10 px-2 text-sm font-bold text-indigo-600">Mark all read</button>} />
            <div className="mb-5"><PushSetup /></div>
            {notifications.data.length ? <List>{notifications.data.map((n) => <Row key={n.id} href={`/notifications/${n.id}/open`} icon="bell" tone={n.read ? 'gray' : 'violet'} unread={!n.read} title={n.title} meta={`${n.body} · ${n.when}`} />)}</List>
                : <Empty icon="bell" title="No alerts yet" hint="You'll see announcements and updates here." />}
            <Pager data={notifications} />
        </>
    );
}

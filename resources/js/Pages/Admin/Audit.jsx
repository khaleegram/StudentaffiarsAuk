import { Head } from '@inertiajs/react';
import { Empty, List, PageTitle, Pager, Row } from '../../Components/ui';

export default function Audit({ logs }) {
    return (
        <>
            <Head title="Activity log" />
            <PageTitle title="Activity log" back="/admin" subtitle="Important actions, newest first" />
            {logs.data.length ? <List>{logs.data.map((l) => <Row key={l.id} icon="shield" tone="gray" title={l.action.replaceAll('.', ' · ')} meta={`${l.user} · ${l.when}`} />)}</List> : <Empty icon="shield" title="Nothing recorded yet" />}
            <Pager data={logs} />
        </>
    );
}

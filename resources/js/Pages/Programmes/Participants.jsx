import { Head } from '@inertiajs/react';
import { Empty, List, PageTitle, Row, StatusBadge } from '../../Components/ui';

export default function Participants({ programme, participants }) {
    return (
        <>
            <Head title="Participants" />
            <PageTitle title="Participants" subtitle={`${programme.title} · ${participants.length}${programme.capacity ? ' of ' + programme.capacity : ''}`} back={`/programmes/${programme.id}`} />
            {participants.length ? <List>{participants.map((p) => <Row key={p.id} icon="user" tone="sky" title={p.name} meta={[p.student_id, p.phone].filter(Boolean).join(' · ') || ' '} right={<StatusBadge status={p.status} />} />)}</List>
                : <Empty icon="users" title="No one has joined yet" />}
        </>
    );
}

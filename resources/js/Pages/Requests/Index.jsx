import { Head, Link, router } from '@inertiajs/react';
import { Badge, Button, Empty, Icon, List, PageTitle, Pager, Row, Segmented, StatusBadge } from '../../Components/ui';

const TYPE = { request: ['sky', 'Request'], complaint: ['rose', 'Complaint'], feedback: ['emerald', 'Feedback'] };

export default function Index({ requests, isAdmin, status }) {
    return (
        <>
            <Head title={isAdmin ? 'Requests' : 'Help'} />
            <PageTitle title={isAdmin ? 'Student requests' : 'Get help'} subtitle={isAdmin ? 'Requests, complaints and feedback' : 'Ask Student Affairs, report a problem or share feedback'}
                action={!isAdmin && <Button href="/requests/new" className="!min-h-10 !px-3 text-sm"><Icon name="plus" className="h-5 w-5" />New</Button>} />
            {isAdmin && <div className="mb-4"><Segmented options={[['', 'All'], ['open', 'Open'], ['in_review', 'In review'], ['resolved', 'Done']]} value={status ?? ''} onChange={(v) => router.get('/requests', v ? { status: v } : {}, { preserveState: true })} /></div>}
            {requests.data.length ? <List>{requests.data.map((r) => <Row key={r.id} href={`/requests/${r.id}`} icon="chat" tone={TYPE[r.type][0]} title={r.subject} meta={`${isAdmin ? r.from + ' · ' : ''}${TYPE[r.type][1]} · ${r.when}`} right={<StatusBadge status={r.status === 'open' ? 'submitted' : r.status} />} />)}</List>
                : <Empty icon="chat" title="Nothing here" hint={isAdmin ? 'No requests match.' : 'Need something? Send Student Affairs a message.'} action={!isAdmin && <Button href="/requests/new">Send a message</Button>} />}
            <Pager data={requests} />
        </>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import { Badge, Button, Empty, Icon, List, PageTitle, Pager, Row, Segmented, StatusBadge } from '../../Components/ui';

const TYPE = { request: ['sky', 'Request'], complaint: ['rose', 'Complaint'], feedback: ['emerald', 'Feedback'] };

export default function Index({ requests, isAdmin, status, category, q, categories }) {
    const go = (extra) => router.get('/requests', { status, category, q, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title={isAdmin ? 'Requests' : 'Help'} />
            <PageTitle title={isAdmin ? 'Student requests' : 'Get help'} subtitle={isAdmin ? 'Requests, complaints and feedback' : 'Ask Student Affairs, report a problem or share feedback'}
                action={!isAdmin && <Button href="/requests/new" className="!min-h-10 !px-3 text-sm"><Icon name="plus" className="h-5 w-5" />New</Button>} />
            {isAdmin && (
                <div className="mb-4 space-y-3">
                    <form onSubmit={(e) => { e.preventDefault(); go({ q: new FormData(e.target).get('q') }); }}><input name="q" defaultValue={q} placeholder="Search name, reg. number or title" className="w-full rounded-2xl border-0 bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200 outline-none focus:ring-2 focus:ring-emerald-600" /></form>
                    <select value={category ?? ''} onChange={(e) => go({ category: e.target.value })} className="w-full rounded-2xl border-0 bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200"><option value="">All topics</option>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                </div>
            )}
            {isAdmin && <div className="mb-4"><Segmented options={[['', 'All'], ['open', 'Open'], ['in_review', 'In review'], ['resolved', 'Done']]} value={status ?? ''} onChange={(v) => router.get('/requests', v ? { status: v } : {}, { preserveState: true })} /></div>}
            {requests.data.length ? <List>{requests.data.map((r) => <Row key={r.id} href={`/requests/${r.id}`} icon="chat" tone={TYPE[r.type][0]} title={r.subject} meta={`${isAdmin ? `${r.from} (${r.reg_no || 'no reg. no.'}) · ` : ''}${r.category} · ${r.when}`} right={<>{r.priority === 'urgent' && <Badge tone="rose">Urgent</Badge>}<StatusBadge status={r.status === 'open' ? 'submitted' : r.status} /></>} />)}</List>
                : <Empty icon="chat" title="Nothing here" hint={isAdmin ? 'No requests match.' : 'Need something? Send Student Affairs a message.'} action={!isAdmin && <Button href="/requests/new">Send a message</Button>} />}
            <Pager data={requests} />
        </>
    );
}

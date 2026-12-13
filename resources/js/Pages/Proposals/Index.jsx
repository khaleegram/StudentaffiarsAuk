import { Head, router } from '@inertiajs/react';
import { Button, Chip, Empty, Icon, List, PageTitle, Pager, Row, StatusBadge } from '../../Components/ui';

export default function Index({ proposals, isAdmin, canSubmit, status }) {
    return (
        <>
            <Head title="Proposals" />
            <PageTitle title="Proposals" subtitle={isAdmin ? 'Review event and programme proposals' : 'Ideas you sent to Student Affairs'} action={canSubmit && !isAdmin && <Button href="/proposals/new" className="!min-h-10 !px-3 text-sm"><Icon name="plus" className="h-5 w-5" />New</Button>} />
            {isAdmin && <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">{[['', 'All'], ['submitted', 'To review'], ['approved', 'Approved'], ['rejected', 'Declined']].map(([v, l]) => <Chip key={v} active={(status ?? '') === v} onClick={() => router.get('/proposals', v ? { status: v } : {}, { preserveState: true })}>{l}</Chip>)}</div>}
            {proposals.data.length ? <List>{proposals.data.map((p) => <Row key={p.id} href={`/proposals/${p.id}`} icon="file" tone="amber" title={p.title} meta={`${p.association} · ${p.when}`} right={<StatusBadge status={p.status} />} />)}</List>
                : <Empty icon="file" title="No proposals" hint={canSubmit ? 'Have an idea for an event? Send it for approval.' : undefined} action={canSubmit && !isAdmin && <Button href="/proposals/new">Send a proposal</Button>} />}
            <Pager data={proposals} />
        </>
    );
}

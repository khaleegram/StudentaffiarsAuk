import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, Icon, PageTitle, StatusBadge, Textarea } from '../../Components/ui';

export default function Show({ proposal: p, canReview }) {
    const f = useForm({ decision: 'approved', review_note: '' });
    const decide = (d) => f.transform((x) => ({ ...x, decision: d })).post(`/proposals/${p.id}/review`);
    return (
        <>
            <Head title={p.title} />
            <PageTitle title={p.title} back="/proposals" subtitle={`${p.association} · by ${p.by} · ${p.when}`} action={<StatusBadge status={p.status} />} />
            <Card><p className="whitespace-pre-line leading-relaxed text-gray-800">{p.summary}</p></Card>
            {p.files.map((x) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer" className="mt-3 flex min-h-14 items-center gap-3 rounded-2xl bg-white p-3 font-semibold text-indigo-700 shadow-sm ring-1 ring-black/5"><Icon name="download" />{x.name}</a>)}
            {p.review_note && <Card className="mt-3 bg-amber-50 ring-amber-200"><div className="mb-1 text-sm font-bold text-amber-900">Note from Student Affairs</div><p className="text-gray-800">{p.review_note}</p></Card>}
            {canReview && (
                <div className="mt-5 space-y-4">
                    <Field label="Note to the association (optional)"><Textarea rows={3} value={f.data.review_note} onChange={(e) => f.setData('review_note', e.target.value)} /></Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Button variant="danger" disabled={f.processing} onClick={() => decide('rejected')}>Decline</Button>
                        <Button disabled={f.processing} onClick={() => decide('approved')}>Approve</Button>
                    </div>
                    <p className="text-center text-sm text-gray-500">Approving creates a draft programme you can finish and publish.</p>
                </div>
            )}
        </>
    );
}

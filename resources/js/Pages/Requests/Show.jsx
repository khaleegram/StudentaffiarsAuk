import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, PageTitle, Select, StatusBadge, Textarea } from '../../Components/ui';

export default function Show({ item, canRespond }) {
    const f = useForm({ response: item.response ?? '', status: 'resolved' });
    return (
        <>
            <Head title={item.subject} />
            <PageTitle title={item.subject} back="/requests" subtitle={`${item.from} · ${item.when}`} action={<StatusBadge status={item.status === 'open' ? 'submitted' : item.status} />} />
            <Card><p className="whitespace-pre-line leading-relaxed text-gray-800">{item.body}</p></Card>
            {item.response && <Card className="mt-3 bg-emerald-50 ring-emerald-200"><div className="mb-1 text-sm font-bold text-emerald-800">Reply from Student Affairs</div><p className="whitespace-pre-line text-gray-800">{item.response}</p></Card>}
            {!item.response && !canRespond && <p className="mt-4 text-center text-gray-500">Student Affairs has not replied yet. We'll alert you when they do.</p>}
            {canRespond && (
                <form onSubmit={(e) => { e.preventDefault(); f.post(`/requests/${item.id}/respond`); }} className="mt-5 space-y-4">
                    <Field label="Your reply" error={f.errors.response}><Textarea rows={5} value={f.data.response} onChange={(e) => f.setData('response', e.target.value)} /></Field>
                    <Field label="Mark as"><Select value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}><option value="resolved">Resolved</option><option value="in_review">Still in review</option></Select></Field>
                    <Button disabled={f.processing} className="w-full">Send reply</Button>
                </form>
            )}
        </>
    );
}

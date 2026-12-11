import { Head, useForm } from '@inertiajs/react';
import { Badge, Button, Card, Field, Icon, PageTitle, Select, StatusBadge, Textarea } from '../../Components/ui';

export default function Show({ item, canRespond }) {
    const f = useForm({ response: item.response ?? '', status: 'resolved' });
    return (
        <>
            <Head title={item.subject} />
            <PageTitle title={item.subject} back="/requests" subtitle={`${item.category} · ${item.when}`} action={<StatusBadge status={item.status === 'open' ? 'submitted' : item.status} />} />
            <Card className="mb-3 bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">From</div>
                        <div className="text-lg font-bold text-gray-900">{item.from}</div>
                        <div className="font-semibold text-emerald-700">Reg. no. {item.reg_no || 'not provided'}</div>
                    </div>
                    {item.priority === 'urgent' && <Badge tone="rose">Urgent</Badge>}
                </div>
                {canRespond && (item.phone || item.email) && <div className="mt-3 space-y-0.5 border-t border-gray-200 pt-3 text-sm text-gray-700">{item.phone && <div>Phone: <a className="font-semibold text-amber-700" href={`tel:${item.phone}`}>{item.phone}</a></div>}<div>Email: {item.email}</div></div>}
                {item.programme && <div className="mt-2 text-sm text-gray-600">About: <span className="font-semibold">{item.programme}</span></div>}
            </Card>
            <Card><p className="whitespace-pre-line leading-relaxed text-gray-800">{item.body}</p></Card>
            {item.files?.length > 0 && <Card className="mt-3"><div className="mb-2 text-sm font-bold text-gray-700">Attached files</div>{item.files.map((f) => <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-2 font-semibold text-amber-700"><Icon name="file" className="h-5 w-5" />{f.name}</a>)}</Card>}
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

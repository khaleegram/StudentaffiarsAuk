import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Empty, Field, Input, PageTitle, Section, Segmented, Textarea } from '../../Components/ui';

function QForm({ initial, url, method, label, onDone }) {
    const f = useForm(initial);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-3">
            <Field label="Question" error={f.errors.question}><Input value={f.data.question} onChange={(e) => f.setData('question', e.target.value)} placeholder="e.g. How much have you memorised?" /></Field>
            <div><div className="mb-1.5 text-sm font-semibold text-gray-700">Answer type</div><Segmented options={[['text', 'Short answer'], ['choice', 'Pick one']]} value={f.data.type} onChange={(v) => f.setData('type', v)} /></div>
            {f.data.type === 'choice' && <Field label="Choices (one per line)" error={f.errors.options}><Textarea rows={4} value={f.data.options} onChange={(e) => f.setData('options', e.target.value)} /></Field>}
            <label className="flex min-h-12 items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={f.data.required} onChange={(e) => f.setData('required', e.target.checked)} className="h-5 w-5 rounded" />Students must answer</label>
            <div className="flex gap-2"><Button disabled={f.processing} className="flex-1">{label}</Button>{onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}</div>
        </form>
    );
}

function Item({ q, base, first, last }) {
    const [edit, setEdit] = useState(false);
    const move = (direction) => router.post(`${base}/questions/${q.id}/move`, { direction }, { preserveScroll: true });
    if (edit) return <Card><QForm initial={{ question: q.question, type: q.type, options: q.options, required: q.required }} url={`${base}/questions/${q.id}`} method="put" label="Save" onDone={() => setEdit(false)} /></Card>;
    return (
        <Card>
            <div className="flex items-start justify-between gap-2"><div className="font-bold text-gray-900">{q.question}</div><Badge tone={q.required ? 'amber' : 'gray'}>{q.required ? 'Required' : 'Optional'}</Badge></div>
            <div className="mt-1 text-sm text-gray-600">{q.type === 'choice' ? `Pick one: ${q.options.split('\n').join(', ')}` : 'Short answer'}</div>
            <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setEdit(true)} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">Edit</button>
                <button disabled={first} onClick={() => move('up')} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↑ Up</button>
                <button disabled={last} onClick={() => move('down')} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↓ Down</button>
                <button onClick={() => confirm('Remove this question?') && router.delete(`${base}/questions/${q.id}`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-4 text-sm font-semibold text-rose-700">Remove</button>
            </div>
        </Card>
    );
}

export default function Questions({ kind, group, questions }) {
    const base = `/groups/${kind}/${group.id}`;
    return (
        <>
            <Head title="Join questions" />
            <PageTitle title="Questions when joining" back={`${base}/tools`} subtitle={`Students answer these to join ${group.name}`} />
            <Section title="Your questions">
                {questions.length ? <div className="space-y-3">{questions.map((q, i) => <Item key={q.id} q={q} base={base} first={i === 0} last={i === questions.length - 1} />)}</div> : <Empty icon="chat" title="No questions yet" hint="Keep it short. Two or three is plenty." />}
            </Section>
            <Section title="Add a question"><Card><QForm initial={{ question: '', type: 'text', options: '', required: true }} url={`${base}/questions`} method="post" label="Add" /></Card></Section>
        </>
    );
}

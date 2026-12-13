import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Empty, Field, Input, PageTitle, Segmented, Textarea } from '../../Components/ui';
import Sheet from '../../Components/Sheet';
import { Act, SectionBar } from '../../Components/manage';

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

export default function Questions({ kind, group, questions }) {
    const base = `/groups/${kind}/${group.id}`;
    const [sheet, setSheet] = useState(null);
    const close = () => setSheet(null);
    const move = (q, direction) => router.post(`${base}/questions/${q.id}/move`, { direction }, { preserveScroll: true });
    return (
        <>
            <Head title="Join questions" />
            <PageTitle title="Questions when joining" back={`${base}/tools`} subtitle={`Students answer these to join ${group.name}`} />
            <SectionBar title="Your questions" onAdd={() => setSheet('new')} addLabel="Add a question" />
            {questions.length ? (
                <ol className="divide-y divide-zinc-200/80">
                    {questions.map((q, i) => (
                        <li key={q.id} className="flex gap-3.5 py-4 first:pt-1">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-100 text-[14px] font-semibold text-sky-800">{i + 1}</span>
                            <div className="min-w-0 flex-1">
                                <div className="text-[15.5px] font-semibold leading-snug text-zinc-900">{q.question}</div>
                                <div className="mt-0.5 text-[13px] text-zinc-500">{q.type === 'choice' ? `Pick one: ${q.options.split('\n').join(', ')}` : 'Short answer'} <span className={q.required ? 'font-semibold text-amber-700' : ''}>{q.required ? '· Required' : '· Optional'}</span></div>
                                <div className="mt-2 flex gap-2">
                                    <Act icon="edit" label="Edit" onClick={() => setSheet(q)} />
                                    <Act icon="up" label="Move up" disabled={i === 0} onClick={() => move(q, 'up')} />
                                    <Act icon="down" label="Move down" disabled={i === questions.length - 1} onClick={() => move(q, 'down')} />
                                    <Act icon="trash" label="Remove" tone="danger" onClick={() => confirm('Remove this question?') && router.delete(`${base}/questions/${q.id}`, { preserveScroll: true })} />
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            ) : <Empty icon="chat" title="No questions yet" hint="Keep it short. Two or three is plenty. Tap + to add one." />}

            {sheet === 'new' && <Sheet onClose={close} tall><h2 className="mb-4 text-[18px] font-semibold text-zinc-900">Add a question</h2><QForm initial={{ question: '', type: 'text', options: '', required: true }} url={`${base}/questions`} method="post" label="Add" onDone={close} /></Sheet>}
            {sheet && typeof sheet === 'object' && <Sheet onClose={close} tall><h2 className="mb-4 text-[18px] font-semibold text-zinc-900">Edit question</h2><QForm initial={{ question: sheet.question, type: sheet.type, options: sheet.options, required: sheet.required }} url={`${base}/questions/${sheet.id}`} method="put" label="Save" onDone={close} /></Sheet>}
        </>
    );
}

import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Empty, Field, Input, PageTitle, Textarea } from '../../Components/ui';
import Sheet from '../../Components/Sheet';
import { Act, SectionBar } from '../../Components/manage';
import Glyph from '../../Components/Glyph';
import { toneOf } from '../../lib/detailIcons';

function DetailForm({ initial, icons, url, method, label, onDone }) {
    const f = useForm(initial);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-3">
            <Field label="Title" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="e.g. Our method" /></Field>
            <Field label="Picture (optional)" error={f.errors.icon}>
                <div className="flex flex-wrap gap-2.5">
                    {icons.map((k) => (
                        <button key={k} type="button" aria-label={k} aria-pressed={f.data.icon === k} onClick={() => f.setData('icon', f.data.icon === k ? null : k)} className={`grid h-11 w-11 place-items-center rounded-full ${toneOf(k)} ${f.data.icon === k ? 'ring-2 ring-brand-700 ring-offset-2' : 'opacity-70'}`}><Glyph name={k} className="h-6 w-6" /></button>
                    ))}
                </div>
            </Field>
            <Field label="What should members know?" error={f.errors.body}><Textarea rows={5} value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
            <div className="flex gap-2"><Button disabled={f.processing} className="flex-1">{label}</Button>{onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}</div>
        </form>
    );
}

export default function Details({ kind, group, details, icons }) {
    const base = `/groups/${kind}/${group.id}`;
    const [sheet, setSheet] = useState(null);
    const close = () => setSheet(null);
    const move = (d, direction) => router.post(`${base}/details/${d.id}/move`, { direction }, { preserveScroll: true });
    return (
        <>
            <Head title="Key details" />
            <PageTitle title="Key details" back={`${base}/tools`} subtitle={`Shown on the page of ${group.name}`} />
            <SectionBar title="Your details" onAdd={() => setSheet('new')} addLabel="Add a detail" />
            {details.length ? (
                <div className="divide-y divide-zinc-200/80">
                    {details.map((d, i) => (
                        <div key={d.id} className="flex gap-3.5 py-4 first:pt-1">
                            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${toneOf(d.icon)}`}><Glyph name={d.icon ?? 'info'} className="h-6 w-6" /></span>
                            <div className="min-w-0 flex-1">
                                <div className="text-[15.5px] font-semibold leading-snug text-zinc-900">{d.title}</div>
                                <p className="line-clamp-3 whitespace-pre-line text-[14px] text-zinc-600">{d.body}</p>
                                <div className="mt-2 flex gap-2">
                                    <Act icon="edit" label="Edit" onClick={() => setSheet(d)} />
                                    <Act icon="up" label="Move up" disabled={i === 0} onClick={() => move(d, 'up')} />
                                    <Act icon="down" label="Move down" disabled={i === details.length - 1} onClick={() => move(d, 'down')} />
                                    <Act icon="trash" label="Remove" tone="danger" onClick={() => confirm(`Remove "${d.title}"?`) && router.delete(`${base}/details/${d.id}`, { preserveScroll: true })} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : <Empty icon="file" title="Nothing yet" hint="Add things like your method or what to bring. Tap + to start." />}

            {sheet === 'new' && <Sheet onClose={close} tall><h2 className="mb-4 text-[18px] font-semibold text-zinc-900">Add a detail</h2><DetailForm icons={icons} initial={{ title: '', icon: null, body: '' }} url={`${base}/details`} method="post" label="Add" onDone={close} /></Sheet>}
            {sheet && typeof sheet === 'object' && <Sheet onClose={close} tall><h2 className="mb-4 text-[18px] font-semibold text-zinc-900">Edit detail</h2><DetailForm icons={icons} initial={{ title: sheet.title, icon: sheet.icon, body: sheet.body }} url={`${base}/details/${sheet.id}`} method="put" label="Save" onDone={close} /></Sheet>}
        </>
    );
}

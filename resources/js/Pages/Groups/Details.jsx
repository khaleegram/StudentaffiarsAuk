import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Card, Empty, Field, Input, PageTitle, Section, Textarea } from '../../Components/ui';

function DetailForm({ initial, url, method, label, onDone }) {
    const f = useForm(initial);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-3">
            <Field label="Title" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="e.g. Our method" /></Field>
            <Field label="What should members know?" error={f.errors.body}><Textarea rows={5} value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
            <div className="flex gap-2"><Button disabled={f.processing} className="flex-1">{label}</Button>{onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}</div>
        </form>
    );
}

function Item({ d, base, first, last }) {
    const [edit, setEdit] = useState(false);
    const move = (direction) => router.post(`${base}/details/${d.id}/move`, { direction }, { preserveScroll: true });
    if (edit) return <Card><DetailForm initial={{ title: d.title, body: d.body }} url={`${base}/details/${d.id}`} method="put" label="Save" onDone={() => setEdit(false)} /></Card>;
    return (
        <Card>
            <div className="font-bold text-gray-900">{d.title}</div>
            <p className="mt-1 whitespace-pre-line text-gray-700">{d.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setEdit(true)} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">Edit</button>
                <button disabled={first} onClick={() => move('up')} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↑ Up</button>
                <button disabled={last} onClick={() => move('down')} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↓ Down</button>
                <button onClick={() => confirm(`Remove "${d.title}"?`) && router.delete(`${base}/details/${d.id}`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-4 text-sm font-semibold text-rose-700">Remove</button>
            </div>
        </Card>
    );
}

export default function Details({ kind, group, details }) {
    const base = `/groups/${kind}/${group.id}`;
    return (
        <>
            <Head title="Key details" />
            <PageTitle title="Key details" back={`${base}/tools`} subtitle={`Shown on the page of ${group.name}`} />
            <Section title="Your details">
                {details.length ? <div className="space-y-3">{details.map((d, i) => <Item key={d.id} d={d} base={base} first={i === 0} last={i === details.length - 1} />)}</div> : <Empty icon="file" title="Nothing yet" hint="Add things like your method, rules or what to bring." />}
            </Section>
            <Section title="Add a detail"><Card><DetailForm initial={{ title: '', body: '' }} url={`${base}/details`} method="post" label="Add" /></Card></Section>
        </>
    );
}

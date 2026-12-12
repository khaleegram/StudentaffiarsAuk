import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Card, Empty, Field, Input, PageTitle, Section } from '../../Components/ui';

function Copy({ link }) {
    const [done, setDone] = useState(false);
    const copy = async () => { try { await navigator.clipboard.writeText(link); setDone(true); setTimeout(() => setDone(false), 2000); } catch { window.prompt('Copy this link', link); } };
    return <button onClick={copy} className="h-10 shrink-0 rounded-xl bg-brand-700 px-4 text-[13.5px] font-medium text-white active:bg-brand-800">{done ? 'Copied' : 'Copy link'}</button>;
}

export default function Chats({ rooms }) {
    const f = useForm({ name: '' });
    return (
        <>
            <Head title="Chats" />
            <PageTitle title="Chats" back="/admin" subtitle="Every club and association has its own chat already. Make extra ones here and share the link." />
            <Card>
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/chats', { onSuccess: () => f.reset() }); }} className="space-y-3">
                    <Field label="New chat name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. 200 Level announcements" /></Field>
                    <Button disabled={f.processing} className="w-full">Create chat</Button>
                </form>
            </Card>
            <Section title="Your chats">
                {rooms.length ? (
                    <div className="space-y-3">
                        {rooms.map((r) => (
                            <Card key={r.id}>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0"><div className="truncate text-[15.5px] font-semibold text-zinc-900">{r.name}</div><div className="text-[12.5px] text-zinc-500">{r.members} {r.members === 1 ? 'member' : 'members'}</div></div>
                                    <a href={`/chat/${r.id}`} className="shrink-0 text-[13.5px] font-medium text-brand-700">Open</a>
                                </div>
                                <div className="mt-3 flex items-center gap-2"><input readOnly value={r.link} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 truncate rounded-lg border-0 bg-zinc-100 px-3 py-2.5 text-[12.5px] text-zinc-600 outline-none" /><Copy link={r.link} /></div>
                                <div className="mt-3 flex gap-5 text-[13px] font-medium">
                                    <button onClick={() => confirm('Make a new link? The old one will stop working.') && router.post(`/admin/chats/${r.id}/link`, {}, { preserveScroll: true })} className="text-zinc-600">New link</button>
                                    <button onClick={() => confirm(`Delete "${r.name}" and all its messages?`) && router.delete(`/admin/chats/${r.id}`, { preserveScroll: true })} className="text-rose-600">Delete</button>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : <Empty icon="chat" title="No custom chats yet" hint="Create one above, then share its link." />}
            </Section>
        </>
    );
}

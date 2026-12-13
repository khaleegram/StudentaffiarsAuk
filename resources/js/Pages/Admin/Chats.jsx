import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { Button, Empty, Field, Input, PageTitle } from '../../Components/ui';

function Copy({ link }) {
    const [done, setDone] = useState(false);
    const copy = async () => { try { await navigator.clipboard.writeText(link); setDone(true); setTimeout(() => setDone(false), 2000); } catch { window.prompt('Copy this link', link); } };
    return <button onClick={copy} className="min-h-10 shrink-0 rounded-full bg-brand-700 px-4 text-[13px] font-semibold text-white active:scale-95">{done ? 'Copied' : 'Copy link'}</button>;
}

export default function Chats({ rooms }) {
    const [adding, setAdding] = useState(false);
    const f = useForm({ name: '' });
    return (
        <>
            <Head title="Chats" />
            <PageTitle title="Chats" back="/admin" subtitle="Clubs and associations already have their own. Make extra ones and share the link."
                action={<button onClick={() => setAdding((a) => !a)} aria-label={adding ? 'Close' : 'New chat'} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full active:scale-95 ${adding ? 'bg-zinc-200 text-zinc-700' : 'bg-brand-700 text-white'}`}><Glyph name={adding ? 'close' : 'plus'} weight="bold" className="h-5 w-5" /></button>} />
            {adding && (
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/chats', { onSuccess: () => { f.reset(); setAdding(false); } }); }} className="panel mb-3 space-y-3 p-4">
                    <Field label="Chat name" error={f.errors.name}><Input autoFocus value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. 200 Level announcements" /></Field>
                    <Button disabled={f.processing} className="w-full">Create chat</Button>
                </form>
            )}
            {rooms.length ? (
                <div className="space-y-3">
                    {rooms.map((r) => (
                        <div key={r.id} className="panel p-3.5">
                            <div className="flex items-center gap-3">
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name="inbox" className="h-5 w-5" /></span>
                                <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold text-zinc-900">{r.name}</div><div className="text-xs text-zinc-500">{r.members} {r.members === 1 ? 'member' : 'members'}</div></div>
                                <a href={`/chat/${r.id}`} className="text-[13px] font-semibold text-brand-700">Open</a>
                            </div>
                            <div className="mt-3 flex items-center gap-2"><input readOnly value={r.link} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 truncate rounded-xl border-0 bg-zinc-100 px-3 py-2.5 text-[12.5px] text-zinc-600 outline-none" /><Copy link={r.link} /></div>
                            <div className="mt-2.5 flex gap-5 text-[13px] font-medium">
                                <button onClick={() => confirm('Make a new link? The old one will stop working.') && router.post(`/admin/chats/${r.id}/link`, {}, { preserveScroll: true })} className="text-zinc-600">New link</button>
                                <button onClick={() => confirm(`Delete "${r.name}" and all its messages?`) && router.delete(`/admin/chats/${r.id}`, { preserveScroll: true })} className="text-rose-600">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : !adding && <Empty icon="chat" title="No custom chats yet" hint="Tap + to make one, then share its link." />}
        </>
    );
}

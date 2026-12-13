import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { Button, Empty, Field, Input, PageTitle, Select } from '../../Components/ui';

const initials = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

export default function Coordinators({ coordinators, programmes }) {
    const [adding, setAdding] = useState(false);
    const f = useForm({ email: '', programme_id: programmes[0]?.id ?? '' });
    return (
        <>
            <Head title="Coordinators" />
            <PageTitle title="Coordinators" back="/admin" subtitle="People who run a programme" action={<button onClick={() => setAdding((a) => !a)} aria-label={adding ? 'Close' : 'Appoint a coordinator'} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full active:scale-95 ${adding ? 'bg-zinc-200 text-zinc-700' : 'bg-brand-700 text-white'}`}><Glyph name={adding ? 'close' : 'plus'} weight="bold" className="h-5 w-5" /></button>} />
            {adding && (
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/coordinators', { preserveScroll: true, onSuccess: () => { f.reset('email'); setAdding(false); } }); }} className="panel mb-3 space-y-3 p-4">
                    <Field label="Their email" error={f.errors.email} hint="They must already have an account."><Input type="email" inputMode="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
                    <Field label="Programme" error={f.errors.programme_id}><Select value={f.data.programme_id} onChange={(e) => f.setData('programme_id', e.target.value)}>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>
                    <Button disabled={f.processing} className="w-full">Appoint</Button>
                </form>
            )}
            {coordinators.length ? (
                <ul className="panel px-4">
                    {coordinators.map((c) => (
                        <li key={c.id} className="flex min-h-[58px] items-center gap-3 border-b border-zinc-100 py-2 last:border-0">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-800">{initials(c.name)}</span>
                            <span className="min-w-0"><span className="block truncate text-[15px] font-semibold text-zinc-900">{c.name}</span><span className="block truncate text-xs text-zinc-500">{c.programmes.length ? c.programmes.join(', ') : 'No programme yet'}</span></span>
                        </li>
                    ))}
                </ul>
            ) : !adding && <Empty icon="user" title="No coordinators yet" hint="Tap + to appoint one." />}
        </>
    );
}

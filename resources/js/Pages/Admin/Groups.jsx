import { Head, Link, router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Glyph from '../../Components/Glyph';
import { Button, Chip, Field, Input, Select, Textarea } from '../../Components/ui';

const initials = (name = '') => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const DOT = { active: 'bg-brand-600', pending: 'bg-gold-500', suspended: 'bg-rose-500' };
const WORD = { active: 'Live', pending: 'Waiting', suspended: 'Suspended' };

/* One group in the register: tap the name to open it, "⋯" for the office's actions. */
function Item({ g, nested, last }) {
    const [open, setOpen] = useState(false);
    const set = (status) => router.put(`/admin/groups/${g.kind}/${g.id}/status`, { status }, { preserveScroll: true });
    const club = g.kind === 'clubs';
    return (
        <li className={`relative ${nested ? 'pl-7' : ''}`}>
            {nested && <><span className="absolute left-[22px] top-0 w-px bg-zinc-200" style={{ height: last ? '28px' : '100%' }} /><span className="absolute left-[22px] top-[28px] h-px w-4 bg-zinc-200" /></>}
            <div className="flex items-center gap-1 py-1.5">
                <Link href={`/groups/${g.kind}/${g.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-1 active:opacity-70">
                    {g.logo ? <img src={g.logo} alt="" className={`shrink-0 rounded-full object-cover ring-1 ring-zinc-200 ${club ? 'h-9 w-9' : 'h-11 w-11'}`} />
                        : <span className={`grid shrink-0 place-items-center rounded-full font-semibold ${club ? 'h-9 w-9 bg-zinc-100 text-[12px] text-zinc-600' : 'h-11 w-11 bg-white text-[14px] text-brand-800 ring-[1.5px] ring-gold-300'}`}>{initials(g.name)}</span>}
                    <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-zinc-900">{g.name}</span>
                        <span className="flex items-center gap-1.5 text-xs text-zinc-500"><span className={`h-1.5 w-1.5 rounded-full ${DOT[g.status]}`} />{WORD[g.status]} · {g.members} member{g.members === 1 ? '' : 's'}{club && !g.parent ? ' · Independent' : ''}</span>
                    </span>
                </Link>
                {g.status === 'pending' && <button onClick={() => set('active')} className="min-h-9 rounded-full bg-brand-700 px-3.5 text-[13px] font-semibold text-white active:scale-95">Approve</button>}
                <button onClick={() => setOpen((o) => !o)} aria-label={`Actions for ${g.name}`} className="grid h-10 w-10 shrink-0 place-items-center text-zinc-400 active:text-zinc-700"><span className="text-xl leading-none">⋯</span></button>
            </div>
            {open && (
                <div className="mb-2 flex flex-wrap gap-2 rounded-xl bg-zinc-50 px-3 py-2.5">
                    <Link href={`/groups/${g.kind}/${g.id}/members`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-zinc-800 ring-1 ring-zinc-300"><Glyph name="users" className="h-4 w-4" />People</Link>
                    {g.status !== 'active' && g.status !== 'pending' && <button onClick={() => set('active')} className="min-h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold text-brand-700 ring-1 ring-zinc-300">Reactivate</button>}
                    {g.status === 'active' && <button onClick={() => confirm(`Suspend ${g.name}? Students will no longer see it.`) && set('suspended')} className="min-h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold text-rose-700 ring-1 ring-zinc-300">Suspend</button>}
                    {g.status === 'pending' && <button onClick={() => confirm(`Decline ${g.name}?`) && set('suspended')} className="min-h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold text-rose-700 ring-1 ring-zinc-300">Decline</button>}
                </div>
            )}
        </li>
    );
}

export default function Groups({ types, categories, associations, clubs }) {
    const [q, setQ] = useState('');
    const [view, setView] = useState('all');          // all | waiting | suspended
    const [adding, setAdding] = useState(null);       // null | 'choose' | 'association' | 'club'
    const f = useForm({ name: '', type: 'general', description: '' });
    const c = useForm({ name: '', category: 'general', description: '', association_id: '', join_policy: 'open' });
    const done = () => { setAdding(null); f.reset(); c.reset(); };

    const waiting = clubs.filter((c) => c.status === 'pending');
    const needle = q.trim().toLowerCase();
    const card = waiting.length > 0 && view === 'all' && !needle;   // new clubs show once, in the approval card
    const fit = (g) => (!needle || g.name.toLowerCase().includes(needle)) && (view === 'all' ? !(card && g.kind === 'clubs' && g.status === 'pending') : view === 'waiting' ? g.status === 'pending' : g.status === 'suspended');

    // Each association with its own clubs underneath; clubs without a parent stand on their own.
    const tree = useMemo(() => {
        const mine = (a) => clubs.filter((c) => c.parent_id === a.id);
        const blocks = associations.map((a) => ({ a, kids: mine(a).filter(fit), self: fit(a) })).filter((b) => b.self || b.kids.length);
        const alone = clubs.filter((c) => !c.parent_id && fit(c));
        return { blocks, alone };
    }, [associations, clubs, needle, view, card]);   // eslint-disable-line react-hooks/exhaustive-deps

    const suspended = [...associations, ...clubs].filter((g) => g.status === 'suspended').length;
    const none = !tree.blocks.length && !tree.alone.length;

    return (
        <>
            <Head title="Clubs and associations" />
            <div className="flex items-center gap-2">
                <Link href="/admin" aria-label="Back" className="-ml-1 grid h-9 w-9 shrink-0 place-items-center text-zinc-500"><Glyph name="chevron" weight="bold" className="h-4 w-4 rotate-180" /></Link>
                <div className="min-w-0 flex-1 leading-tight"><div className="text-[19px] font-bold tracking-tight text-zinc-900">Clubs & associations</div><div className="text-xs text-zinc-500">{associations.length} association{associations.length === 1 ? '' : 's'} · {clubs.length} club{clubs.length === 1 ? '' : 's'}</div></div>
                <button onClick={() => setAdding((a) => (a ? null : 'choose'))} aria-label={adding ? 'Close' : 'Add an association or a club'} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition active:scale-95 ${adding ? 'bg-zinc-200 text-zinc-700' : 'bg-brand-700 text-white'}`}><Glyph name={adding ? 'close' : 'plus'} weight="bold" className="h-5 w-5" /></button>
            </div>

            {adding === 'choose' && (
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {[['association', 'a-union', 'Association', 'A parent body, like a faculty or society'], ['club', 'c-general', 'Club', 'Under an association, or on its own']].map(([k, icon, t, sub]) => (
                        <button key={k} onClick={() => setAdding(k)} className="panel flex flex-col items-start gap-2 p-3.5 text-left active:scale-[.98]">
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name={icon} className="h-5 w-5" /></span>
                            <span className="text-[15px] font-semibold text-zinc-900">{t}</span>
                            <span className="text-xs leading-snug text-zinc-500">{sub}</span>
                        </button>
                    ))}
                </div>
            )}

            {adding === 'association' && (
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/associations', { onSuccess: done }); }} className="panel mt-3 space-y-3 p-4">
                    <div className="text-[15px] font-semibold text-zinc-900">New association</div>
                    <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. Muslim Students' Society" /></Field>
                    <Field label="Kind" error={f.errors.type}><Select value={f.data.type} onChange={(e) => f.setData('type', e.target.value)}>{Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                    <Field label="About (optional)" error={f.errors.description}><Textarea rows={2} value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
                    <Button disabled={f.processing} className="w-full">Create, then add its leaders</Button>
                </form>
            )}

            {adding === 'club' && (
                <form onSubmit={(e) => { e.preventDefault(); c.post('/clubs', { onSuccess: done }); }} className="panel mt-3 space-y-3 p-4">
                    <div className="text-[15px] font-semibold text-zinc-900">New club</div>
                    <Field label="Name" error={c.errors.name}><Input value={c.data.name} onChange={(e) => c.setData('name', e.target.value)} placeholder="e.g. Quran Recitation Circle" /></Field>
                    <Field label="Belongs to" error={c.errors.association_id}>
                        <Select value={c.data.association_id} onChange={(e) => c.setData('association_id', e.target.value)}>
                            <option value="">No association (independent club)</option>
                            {associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </Select>
                    </Field>
                    <Field label="Kind" error={c.errors.category}><Select value={c.data.category} onChange={(e) => c.setData('category', e.target.value)}>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                    <Field label="What is it about?" hint="At least 20 characters, so students know what they are joining." error={c.errors.description}><Textarea rows={3} value={c.data.description} onChange={(e) => c.setData('description', e.target.value)} /></Field>
                    <Button disabled={c.processing} className="w-full">Create club</Button>
                </form>
            )}

            {card && (
                <div className="mt-3 rounded-2xl border border-gold-200 bg-gold-50 p-3.5">
                    <div className="text-[13px] font-semibold text-gold-800">{waiting.length} new club{waiting.length === 1 ? '' : 's'} waiting for approval</div>
                    <ul className="mt-1">{waiting.map((g) => <Item key={g.id} g={g} />)}</ul>
                </div>
            )}

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a club or association" className="min-h-11 w-full border-0 bg-transparent text-[15px] outline-none" />
            </div>
            <div className="no-scrollbar -mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4">
                <Chip active={view === 'all'} onClick={() => setView('all')}>All</Chip>
                {waiting.length > 0 && <Chip active={view === 'waiting'} onClick={() => setView('waiting')}>Waiting {waiting.length}</Chip>}
                {suspended > 0 && <Chip active={view === 'suspended'} onClick={() => setView('suspended')}>Suspended {suspended}</Chip>}
            </div>

            {none ? <p className="mt-10 text-center text-sm text-zinc-500">{needle || view !== 'all' ? 'Nothing matches.' : 'No associations yet. Tap "Association" to add the first.'}</p> : (
                <div className="mt-3 space-y-3">
                    {tree.blocks.map(({ a, kids }) => (
                        <ul key={a.id} className="panel px-3.5 py-1.5">
                            <Item g={a} />
                            {kids.map((c, i) => <Item key={c.id} g={c} nested last={i === kids.length - 1} />)}
                        </ul>
                    ))}
                    {tree.alone.length > 0 && (
                        <div>
                            <div className="mb-1.5 px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Independent clubs</div>
                            <ul className="panel px-3.5 py-1.5">{tree.alone.map((g) => <Item key={g.id} g={g} />)}</ul>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}

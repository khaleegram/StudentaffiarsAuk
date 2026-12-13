import { Head, Link, router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Glyph from '../../Components/Glyph';
import Sheet from '../../Components/Sheet';
import { Button, Field, Input, PageTitle, Select, Textarea } from '../../Components/ui';
import { Act, AddButton } from '../../Components/manage';

const DOT = { active: 'bg-brand-600', pending: 'bg-gold-500', suspended: 'bg-rose-500' };
const WORD = { active: 'Live', pending: 'Waiting', suspended: 'Suspended' };

/** The crest: an association is a big ringed seal, a club a small coloured circle with its interest. */
function Crest({ g }) {
    const club = g.kind === 'clubs';
    if (g.logo) return <img src={g.logo} alt="" className={`shrink-0 rounded-full object-cover ring-1 ring-zinc-200 ${club ? 'h-10 w-10' : 'h-14 w-14'}`} />;
    return club
        ? <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-100 text-gold-800"><Glyph name={g.icon} className="h-5 w-5" /></span>
        : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-brand-800 ring-2 ring-gold-300"><Glyph name={g.icon} className="h-7 w-7" /></span>;
}

/* One group in the register: tap the name to open it, the round buttons are the office's actions. */
function Item({ g, nested, last }) {
    const [open, setOpen] = useState(false);
    const set = (status) => router.put(`/admin/groups/${g.kind}/${g.id}/status`, { status }, { preserveScroll: true });
    const club = g.kind === 'clubs';
    return (
        <li className={`relative ${nested ? 'pl-9' : ''}`}>
            {nested && <><span className="absolute left-[27px] top-0 w-px bg-zinc-300" style={{ height: last ? '30px' : '100%' }} /><span className="absolute left-[27px] top-[30px] h-px w-5 bg-zinc-300" /></>}
            <div className="flex items-center gap-1 py-1.5">
                <Link href={`/groups/${g.kind}/${g.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-1 active:opacity-70">
                    <Crest g={g} />
                    <span className="min-w-0">
                        <span className={`block truncate font-semibold text-zinc-900 ${club ? 'text-[15px]' : 'text-[17px] tracking-tight'}`}>{g.name}</span>
                        <span className="flex items-center gap-1.5 text-[12.5px] text-zinc-500"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[g.status]}`} />{WORD[g.status]} · {g.members} member{g.members === 1 ? '' : 's'}{club && ! g.parent ? ' · Independent' : ''}</span>
                    </span>
                </Link>
                {g.status === 'pending' && <button onClick={() => set('active')} aria-label={`Approve ${g.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white active:bg-brand-800"><Glyph name="check" weight="bold" className="h-5 w-5" /></button>}
                <button onClick={() => setOpen((o) => ! o)} aria-label={`Actions for ${g.name}`} aria-expanded={open} className="grid h-10 w-10 shrink-0 place-items-center text-zinc-400 active:text-zinc-700"><span className="text-xl leading-none">⋯</span></button>
            </div>
            {open && (
                <div className="mb-2 ml-1 flex items-center gap-2 pb-1">
                    <Link href={`/groups/${g.kind}/${g.id}/members`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-50 px-3.5 text-[13px] font-semibold text-brand-800"><Glyph name="users" className="h-4 w-4" />People</Link>
                    {g.status !== 'active' && g.status !== 'pending' && <button onClick={() => set('active')} className="min-h-10 rounded-full bg-brand-50 px-3.5 text-[13px] font-semibold text-brand-800">Reactivate</button>}
                    {g.status === 'active' && <button onClick={() => confirm(`Suspend ${g.name}? Students will no longer see it.`) && set('suspended')} className="min-h-10 rounded-full bg-rose-50 px-3.5 text-[13px] font-semibold text-rose-700">Suspend</button>}
                    {g.status === 'pending' && <button onClick={() => confirm(`Decline ${g.name}?`) && set('suspended')} className="min-h-10 rounded-full bg-rose-50 px-3.5 text-[13px] font-semibold text-rose-700">Decline</button>}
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

    const waiting = clubs.filter((x) => x.status === 'pending');
    const needle = q.trim().toLowerCase();
    const band = waiting.length > 0 && view === 'all' && ! needle;   // new clubs show once, in the approval band
    const fit = (g) => (! needle || g.name.toLowerCase().includes(needle)) && (view === 'all' ? ! (band && g.kind === 'clubs' && g.status === 'pending') : view === 'waiting' ? g.status === 'pending' : g.status === 'suspended');

    // Each association with its own clubs underneath; clubs without a parent stand on their own.
    const tree = useMemo(() => {
        const mine = (a) => clubs.filter((x) => x.parent_id === a.id);
        const blocks = associations.map((a) => ({ a, kids: mine(a).filter(fit), self: fit(a) })).filter((b) => b.self || b.kids.length);
        const alone = clubs.filter((x) => ! x.parent_id && fit(x));
        return { blocks, alone };
    }, [associations, clubs, needle, view, band]);   // eslint-disable-line react-hooks/exhaustive-deps

    const suspended = [...associations, ...clubs].filter((g) => g.status === 'suspended').length;
    const none = ! tree.blocks.length && ! tree.alone.length;

    return (
        <>
            <Head title="Clubs and associations" />
            <PageTitle title="Clubs & associations" subtitle={`${associations.length} association${associations.length === 1 ? '' : 's'} · ${clubs.length} club${clubs.length === 1 ? '' : 's'}`} back="/dashboard" action={<AddButton onClick={() => setAdding('choose')} label="Add an association or a club" />} />

            {band && (
                <div className="-mx-4 bg-gold-100/60 px-4 pb-3 pt-4">
                    <h2 className="text-[12px] font-semibold uppercase tracking-wider text-gold-800">{`${waiting.length} new club${waiting.length === 1 ? '' : 's'} waiting for approval`}</h2>
                    <ul className="mt-1">{waiting.map((g) => <Item key={g.id} g={g} />)}</ul>
                </div>
            )}

            <div className="mt-3 flex items-center gap-2 border-b border-zinc-300 px-1 focus-within:border-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a club or association" aria-label="Find a club or association" className="min-h-11 w-full border-0 bg-transparent text-[15px] outline-none focus:ring-0" />
            </div>
            {(waiting.length > 0 || suspended > 0) && (
                <Select value={view} onChange={(e) => setView(e.target.value)} aria-label="Show" className="mt-2.5">
                    <option value="all">Show everything</option>
                    {waiting.length > 0 && <option value="waiting">Only waiting for approval ({waiting.length})</option>}
                    {suspended > 0 && <option value="suspended">Only suspended ({suspended})</option>}
                </Select>
            )}

            {none ? <p className="mt-10 text-center text-sm text-zinc-500">{needle || view !== 'all' ? 'Nothing matches.' : 'No associations yet. Tap + to add the first.'}</p> : (
                <div className="mt-2">
                    {tree.blocks.map(({ a, kids }) => (
                        <ul key={a.id} className="border-b border-zinc-200/80 py-3 last:border-0">
                            <Item g={a} />
                            {kids.map((k, i) => <Item key={k.id} g={k} nested last={i === kids.length - 1} />)}
                        </ul>
                    ))}
                    {tree.alone.length > 0 && (
                        <div className="-mx-4 mt-4 bg-brand-50 px-4 pb-3 pt-4">
                            <h2 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Independent clubs</h2>
                            <ul>{tree.alone.map((g) => <Item key={g.id} g={g} />)}</ul>
                        </div>
                    )}
                </div>
            )}

            {adding === 'choose' && (
                <Sheet onClose={() => setAdding(null)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">What are you adding?</h2>
                    <div className="mt-5 flex justify-around">
                        {[['association', 'a-union', 'Association', 'A parent body, like a faculty or society', 'bg-white text-brand-800 ring-2 ring-gold-300'], ['club', 'c-general', 'Club', 'Under an association, or on its own', 'bg-gold-100 text-gold-800']].map(([k, icon, t, sub, tone]) => (
                            <button key={k} onClick={() => setAdding(k)} className="flex w-36 flex-col items-center text-center">
                                <span className={`grid h-20 w-20 place-items-center rounded-full ${tone}`}><Glyph name={icon} className="h-10 w-10" /></span>
                                <span className="mt-2.5 text-[16px] font-semibold text-zinc-900">{t}</span>
                                <span className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">{sub}</span>
                            </button>
                        ))}
                    </div>
                </Sheet>
            )}
            {adding === 'association' && (
                <Sheet onClose={() => setAdding(null)} tall>
                    <h2 className="text-[18px] font-semibold text-zinc-900">New association</h2>
                    <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/associations', { onSuccess: done }); }} className="mt-4 space-y-3">
                        <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. Muslim Students' Society" /></Field>
                        <Field label="Kind" error={f.errors.type}><Select value={f.data.type} onChange={(e) => f.setData('type', e.target.value)}>{Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                        <Field label="About (optional)" error={f.errors.description}><Textarea rows={2} value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
                        <Button disabled={f.processing} className="w-full">Create, then add its leaders</Button>
                    </form>
                </Sheet>
            )}
            {adding === 'club' && (
                <Sheet onClose={() => setAdding(null)} tall>
                    <h2 className="text-[18px] font-semibold text-zinc-900">New club</h2>
                    <form onSubmit={(e) => { e.preventDefault(); c.post('/clubs', { onSuccess: done }); }} className="mt-4 space-y-3">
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
                </Sheet>
            )}
        </>
    );
}

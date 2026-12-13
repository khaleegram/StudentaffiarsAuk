import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Empty, Field, Icon, Input, PageTitle, Select } from '../../Components/ui';
import Glyph from '../../Components/Glyph';
import Sheet from '../../Components/Sheet';
import { Act, Initials } from '../../Components/manage';

function Person({ m, base, levels, levelLabel, canLead }) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState(m.position === 'member' ? '' : m.position);
    const act = (data) => router.put(`${base}/members/${m.id}`, data, { preserveScroll: true });
    const level = levels.find((l) => l.id === m.level_id);
    return (
        <div className="border-b border-zinc-200/70 last:border-0">
            <button type="button" onClick={() => setOpen(! open)} aria-expanded={open} className="flex w-full items-center gap-3 py-3 text-left">
                <Initials name={m.name} />
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-zinc-900">{m.name}</span>
                    <span className="block truncate text-[12.5px] text-zinc-500">{[m.reg_no || 'No reg. number', level?.name].filter(Boolean).join(' · ')}</span>
                </span>
                {m.executive && <span className="shrink-0 text-[12px] font-semibold text-gold-700">{m.position}</span>}
                <Glyph name="chevron" weight="bold" className={`h-4 w-4 shrink-0 text-zinc-400 transition ${open ? 'rotate-90' : ''}`} />
            </button>
            {open && (
                <div className="space-y-3 pb-4 pl-14">
                    {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-2 text-[14px] font-semibold text-brand-700"><Glyph name="phone" className="h-4 w-4" />{m.phone}</a>}
                    {m.answers?.length > 0 && <div className="space-y-0.5 border-l-[3px] border-sky-200 pl-3 text-[13.5px]">{m.answers.map((a, i) => <div key={i} className="text-zinc-700"><span className="font-semibold">{a.q}</span> {a.a}</div>)}</div>}
                    {levels.length > 0 && (
                        <Select value={m.level_id ?? ''} onChange={(e) => router.put(`${base}/members/${m.id}/level`, { level_id: e.target.value || null }, { preserveScroll: true })} aria-label={`${levelLabel} for ${m.name}`}>
                            <option value="">No {levelLabel.toLowerCase()} yet</option>{levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </Select>
                    )}
                    {canLead && (m.executive
                        ? <button onClick={() => act({ is_executive: false })} className="min-h-10 text-[14px] font-semibold text-zinc-700">Make a normal member</button>
                        : (
                            <div className="flex gap-2">
                                <Input list="positions" value={pos} onChange={(e) => setPos(e.target.value)} placeholder="Position, e.g. Treasurer" />
                                <button onClick={() => pos.trim() && act({ is_executive: true, position: pos.trim() })} className="min-h-12 shrink-0 rounded-full bg-gold-100 px-4 text-[14px] font-semibold text-gold-800">Make leader</button>
                            </div>
                        ))}
                    {(! m.executive || canLead) && <button onClick={() => confirm(`Remove ${m.name}?`) && router.delete(`${base}/members/${m.id}`, { preserveScroll: true })} className="flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-rose-600"><Glyph name="trash" className="h-4 w-4" />{`Remove ${m.name.split(' ')[0]}`}</button>}
                </div>
            )}
        </div>
    );
}

function Head2({ children }) { return <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{children}</h2>; }

function AddRow({ icon, tone, title, hint, onClick }) {
    return (
        <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${tone}`}><Glyph name={icon} className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">{title}</span><span className="block text-[12.5px] text-zinc-500">{hint}</span></span>
            <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-400" />
        </button>
    );
}

export default function Members({ kind, group, pending, members, positions, invites, canLead, levels = [], level_label = 'Level' }) {
    const base = `/groups/${kind}/${group.id}`;
    const leader = useForm({ email: '', position: '' });
    const coord = useForm({ email: '' });
    const [sheet, setSheet] = useState(null);   // 'leader' | 'coordinator'
    const decide = (m, decision) => router.post(`${base}/members/${m.id}/decide`, { decision }, { preserveScroll: true });
    return (
        <>
            <Head title="People" />
            <PageTitle title="People" back={base} subtitle={group.name} action={<a href={`${base}/list/print`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold text-brand-700 ring-1 ring-zinc-300"><Icon name="file" className="h-4 w-4" />Print list</a>} />
            <datalist id="positions">{positions.map((p) => <option key={p} value={p} />)}</datalist>

            <Head2>{`Join requests${pending.length ? ` (${pending.length})` : ''}`}</Head2>
            {pending.length ? (
                <div className="divide-y divide-zinc-200/80">
                    {pending.map((m) => {
                        const lv = levels.find((l) => l.id === m.level_id);
                        return (
                            <div key={m.id} className="flex items-start gap-3 py-3.5">
                                <Initials name={m.name} />
                                <div className="min-w-0 flex-1">
                                    <div className="text-[15px] font-semibold text-zinc-900">{m.name}</div>
                                    <div className="text-[12.5px] text-zinc-500">{[m.reg_no || 'No reg. number', m.phone, lv && `${level_label}: ${lv.name}`].filter(Boolean).join(' · ')}</div>
                                    {m.answers?.length > 0 && <div className="mt-1.5 space-y-0.5 border-l-[3px] border-sky-200 pl-3 text-[13.5px]">{m.answers.map((a, i) => <div key={i} className="text-zinc-700"><span className="font-semibold">{a.q}</span> {a.a}</div>)}</div>}
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <button onClick={() => decide(m, 'approve')} aria-label={`Approve ${m.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-white active:bg-brand-800"><Glyph name="check" weight="bold" className="h-5 w-5" /></button>
                                    <button onClick={() => decide(m, 'reject')} aria-label={`Decline ${m.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-zinc-100 text-zinc-600 active:bg-zinc-200"><Glyph name="close" weight="bold" className="h-5 w-5" /></button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : <div className="flex items-center gap-2 text-[14px] text-zinc-500"><Glyph name="check" className="h-5 w-5 text-brand-600" />No requests waiting</div>}

            <div className="-mx-4 mt-7 bg-gold-100/60 px-4 pb-4 pt-5">
                <Head2>Leaders and coordinator</Head2>
                <div className="divide-y divide-zinc-200/60">
                    {canLead && <AddRow icon="add" tone="bg-gold-200 text-gold-900" title="Add a leader" hint="Give someone a position" onClick={() => setSheet('leader')} />}
                    {group.coordinator ? (
                        <div className="flex items-center gap-3 py-3">
                            <Initials name={group.coordinator.name} />
                            <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold text-zinc-900">{group.coordinator.name}</div><div className="truncate text-[12.5px] text-zinc-500">{`Coordinator · ${group.coordinator.email}`}</div></div>
                            {canLead && <Act icon="trash" label="Remove coordinator" tone="danger" onClick={() => confirm('Remove the coordinator?') && router.delete(`${base}/members/coordinator`, { preserveScroll: true })} />}
                        </div>
                    ) : canLead && <AddRow icon="shield" tone="bg-sky-100 text-sky-800" title="Assign a coordinator" hint="An outside helper, such as a staff member" onClick={() => setSheet('coordinator')} />}
                </div>
            </div>

            <div className="mt-6">
                <Head2>{`Members (${members.length})`}</Head2>
                {members.length ? <div>{members.map((m) => <Person key={m.id} m={m} base={base} levels={levels} levelLabel={level_label} canLead={canLead} />)}</div> : <Empty icon="users" title="No members yet" />}
            </div>

            {invites.length > 0 && (
                <div className="mt-6">
                    <Head2>Invitations waiting</Head2>
                    <div className="divide-y divide-zinc-200/80">{invites.map((i) => <div key={i.id} className="flex items-center gap-3 py-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-100 text-zinc-500"><Glyph name="mail" className="h-5 w-5" /></span><div className="min-w-0"><div className="truncate text-[14.5px] font-semibold text-zinc-900">{i.email}</div><div className="text-[12.5px] text-zinc-500">{i.as_coordinator ? 'Coordinator' : i.position}</div></div></div>)}</div>
                </div>
            )}

            {sheet === 'leader' && (
                <Sheet onClose={() => setSheet(null)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">Add a leader</h2>
                    <form onSubmit={(e) => { e.preventDefault(); leader.post(`${base}/members/leader`, { preserveScroll: true, onSuccess: () => { leader.reset(); setSheet(null); } }); }} className="mt-4 space-y-3">
                        <Field label="Their email" hint="If they have no account yet, we email them an invitation." error={leader.errors.email}><Input type="email" inputMode="email" value={leader.data.email} onChange={(e) => leader.setData('email', e.target.value)} /></Field>
                        <Field label="Position" error={leader.errors.position}><Input list="positions" value={leader.data.position} onChange={(e) => leader.setData('position', e.target.value)} placeholder="e.g. President" /></Field>
                        <Button disabled={leader.processing} className="w-full">Add leader</Button>
                    </form>
                </Sheet>
            )}
            {sheet === 'coordinator' && (
                <Sheet onClose={() => setSheet(null)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">Assign a coordinator</h2>
                    <p className="mt-1 text-[13.5px] text-zinc-500">They can help run this group's programmes but cannot change its leaders.</p>
                    <form onSubmit={(e) => { e.preventDefault(); coord.post(`${base}/members/coordinator`, { preserveScroll: true, onSuccess: () => { coord.reset(); setSheet(null); } }); }} className="mt-4 space-y-3">
                        <Field label="Coordinator's email" hint="We invite them if they have no account." error={coord.errors.email}><Input type="email" inputMode="email" value={coord.data.email} onChange={(e) => coord.setData('email', e.target.value)} /></Field>
                        <Button disabled={coord.processing} className="w-full">Assign coordinator</Button>
                    </form>
                </Sheet>
            )}
        </>
    );
}

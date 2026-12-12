import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Empty, Field, Icon, Input, List, PageTitle, Section } from '../../Components/ui';

function Person({ m, base, positions, levels, levelLabel, canLead }) {
    const [pos, setPos] = useState(m.position === 'member' ? '' : m.position);
    const act = (data) => router.put(`${base}/members/${m.id}`, data, { preserveScroll: true });
    return (
        <div className="py-3">
            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-gray-900">{m.name}{m.executive && <span className="ml-2"><Badge tone="amber">{m.position}</Badge></span>}</div>
                    <div className="truncate text-sm text-gray-500">{m.reg_no || 'No reg. number'}{m.phone ? ` · ${m.phone}` : ''}</div>
                </div>
                {(!m.executive || canLead) && <button onClick={() => confirm(`Remove ${m.name}?`) && router.delete(`${base}/members/${m.id}`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-3 text-sm font-semibold text-rose-700">Remove</button>}
            </div>
            {levels.length > 0 && (
                <select value={m.level_id ?? ''} onChange={(e) => router.put(`${base}/members/${m.id}/level`, { level_id: e.target.value || null }, { preserveScroll: true })} aria-label={`${levelLabel} for ${m.name}`} className="mt-2 w-full rounded-2xl border-0 bg-gray-50 px-3 py-2.5 text-sm font-semibold ring-1 ring-gray-200">
                    <option value="">No {levelLabel.toLowerCase()} yet</option>{levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
            )}
            {m.answers?.length > 0 && <div className="mt-2 rounded-2xl bg-gray-50 p-3 text-sm">{m.answers.map((a, i) => <div key={i} className="text-gray-700"><span className="font-semibold">{a.q}</span> {a.a}</div>)}</div>}
            {canLead && <div className="mt-2 flex gap-2">
                {!m.executive ? (
                    <>
                        <input list="positions" value={pos} onChange={(e) => setPos(e.target.value)} placeholder="Position, e.g. Treasurer" className="min-w-0 flex-1 rounded-2xl border-0 bg-gray-50 px-3 py-2.5 text-sm ring-1 ring-gray-200" />
                        <button onClick={() => pos.trim() && act({ is_executive: true, position: pos.trim() })} className="min-h-10 shrink-0 rounded-full bg-brand-50 px-4 text-sm font-semibold text-brand-800">Make leader</button>
                    </>
                ) : <button onClick={() => act({ is_executive: false })} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">Make a normal member</button>}
            </div>}
        </div>
    );
}

export default function Members({ kind, group, pending, members, positions, invites, canLead, levels = [], level_label = 'Level' }) {
    const base = `/groups/${kind}/${group.id}`;
    const leader = useForm({ email: '', position: '' });
    const coord = useForm({ email: '' });
    return (
        <>
            <Head title="People" />
            <PageTitle title="People" back={base} subtitle={group.name} action={<a href={`${base}/list/print`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold text-brand-700 ring-1 ring-zinc-300"><Icon name="file" className="h-4 w-4" />Print list</a>} />
            <datalist id="positions">{positions.map((p) => <option key={p} value={p} />)}</datalist>

            <Section title={`Join requests${pending.length ? ` (${pending.length})` : ''}`}>
                {pending.length ? <List>{pending.map((m) => (
                    <div key={m.id} className="py-3">
                        <div className="font-bold text-gray-900">{m.name}</div>
                        <div className="text-sm text-gray-500">{m.reg_no || 'No reg. number'}{m.phone ? ` · ${m.phone}` : ''}</div>
                        {m.level_id && levels.find((l) => l.id === m.level_id) && <div className="text-sm font-semibold text-gray-700">{level_label}: {levels.find((l) => l.id === m.level_id).name}</div>}
                        {m.answers?.length > 0 && <div className="mt-1 rounded-2xl bg-gray-50 p-3 text-sm">{m.answers.map((a, i) => <div key={i} className="text-gray-700"><span className="font-semibold">{a.q}</span> {a.a}</div>)}</div>}
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <Button variant="amber" onClick={() => router.post(`${base}/members/${m.id}/decide`, { decision: 'approve' }, { preserveScroll: true })} className="!min-h-11 text-sm">Approve</Button>
                            <Button variant="danger" onClick={() => router.post(`${base}/members/${m.id}/decide`, { decision: 'reject' }, { preserveScroll: true })} className="!min-h-11 text-sm">Decline</Button>
                        </div>
                    </div>
                ))}</List> : <Empty icon="users" title="No requests waiting" />}
            </Section>

            {canLead && <Section title="Add a leader">
                <Card>
                    <form onSubmit={(e) => { e.preventDefault(); leader.post(`${base}/members/leader`, { preserveScroll: true, onSuccess: () => leader.reset() }); }} className="space-y-3">
                        <Field label="Their email" hint="If they have no account yet, we email them an invitation." error={leader.errors.email}><Input type="email" inputMode="email" value={leader.data.email} onChange={(e) => leader.setData('email', e.target.value)} /></Field>
                        <Field label="Position" error={leader.errors.position}><input list="positions" value={leader.data.position} onChange={(e) => leader.setData('position', e.target.value)} placeholder="e.g. President" className="w-full rounded-2xl border-0 bg-white px-4 py-3.5 text-base shadow-sm ring-1 ring-gray-200 outline-none focus:ring-2 focus:ring-brand-600" /></Field>
                        <Button disabled={leader.processing} className="w-full">Add leader</Button>
                    </form>
                </Card>
            </Section>}

            <Section title="Coordinator">
                <Card>
                    {group.coordinator ? (
                        <div className="flex items-center justify-between gap-3"><div><div className="font-bold text-gray-900">{group.coordinator.name}</div><div className="text-sm text-gray-500">{group.coordinator.email}</div></div>{canLead && <button onClick={() => router.delete(`${base}/members/coordinator`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-3 text-sm font-semibold text-rose-700">Remove</button>}</div>
                    ) : <p className="mb-3 text-sm text-gray-600">An outside coordinator, such as a staff member, can help run this group's programmes. They cannot change its leaders.</p>}
                    {!group.coordinator && canLead && (
                        <form onSubmit={(e) => { e.preventDefault(); coord.post(`${base}/members/coordinator`, { preserveScroll: true, onSuccess: () => coord.reset() }); }} className="space-y-3">
                            <Field label="Coordinator's email" hint="We invite them if they have no account." error={coord.errors.email}><Input type="email" inputMode="email" value={coord.data.email} onChange={(e) => coord.setData('email', e.target.value)} /></Field>
                            <Button disabled={coord.processing} variant="indigo" className="w-full">Assign coordinator</Button>
                        </form>
                    )}
                </Card>
            </Section>

            <Section title={`Members (${members.length})`}>
                {members.length ? <List>{members.map((m) => <Person key={m.id} m={m} base={base} positions={positions} levels={levels} levelLabel={level_label} canLead={canLead} />)}</List> : <Empty icon="users" title="No members yet" />}
            </Section>

            {invites.length > 0 && <Section title="Invitations waiting"><List>{invites.map((i) => <div key={i.id} className="py-3 text-sm"><div className="font-semibold text-gray-900">{i.email}</div><div className="text-gray-500">{i.as_coordinator ? 'Coordinator' : i.position}</div></div>)}</List></Section>}
        </>
    );
}

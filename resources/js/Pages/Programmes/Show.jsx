import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Field, Icon, Input, List, Row, Section, StatusBadge, Textarea, feeLabel, naira } from '../../Components/ui';

function Detail({ icon, children }) {
    return <div className="flex items-start gap-2 text-zinc-700"><Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" /><span>{children}</span></div>;
}

function JoinPanel({ p, registration, canRegister }) {
    const [busy, setBusy] = useState(false);
    const free = p.fee_kobo === 0;
    const act = (fn) => { setBusy(true); fn({ onFinish: () => setBusy(false) }); };

    if (registration?.status === 'pending_payment')
        return (
            <Card className="space-y-3 !border-amber-300 !bg-amber-50/60">
                <div className="flex items-center gap-2 font-bold text-amber-900"><Icon name="alert" />Your spot is reserved. Pay to confirm it.</div>
                <Button variant="amber" className="w-full" disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/pay`, {}, o))}>Pay {naira(p.fee_kobo)} now</Button>
                <button className="w-full py-2 text-sm font-semibold text-zinc-500" onClick={() => router.delete(`/programmes/${p.id}/register`)}>Cancel my spot</button>
            </Card>
        );
    if (registration?.status === 'confirmed')
        return (
            <Card className="space-y-3 !border-brand-200">
                <div className="flex items-center gap-2 font-bold text-brand-800"><Icon name="check" />You're in this programme.</div>
                {p.billing_period === 'monthly' && !registration.paid_this_period && <Button variant="amber" className="w-full" disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/pay`, {}, o))}>Pay this month's dues ({naira(p.fee_kobo)})</Button>}
                {p.billing_period === 'monthly' && registration.paid_this_period && <div className="text-sm font-medium text-brand-700">This month's dues are paid. Thank you!</div>}
                <button className="w-full py-2 text-sm font-semibold text-zinc-500" onClick={() => confirm('Leave this programme?') && router.delete(`/programmes/${p.id}/register`)}>Leave programme</button>
            </Card>
        );
    if (!canRegister) return p.status !== 'open' ? <Card className="text-center font-semibold text-zinc-500">Registration is {p.status === 'closed' ? 'closed' : 'not open yet'}.</Card> : null;
    if (p.spots_left === 0) return <Card className="text-center font-semibold text-rose-600">This programme is full.</Card>;
    return <Button className="w-full" disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/register`, {}, o))}>{free ? 'Join this programme' : `Join · ${feeLabel(p.fee_kobo, p.billing_period)}`}</Button>;
}

function SessionForm({ id }) {
    const f = useForm({ title: '', venue: '', starts_at: '', notes: '' });
    return (
        <form onSubmit={(e) => { e.preventDefault(); f.post(`/programmes/${id}/sessions`, { onSuccess: () => f.reset() }); }} className="space-y-3">
            <Field label="Session title" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="Week 1: Introduction" /></Field>
            <Field label="Date and time" error={f.errors.starts_at}><Input type="datetime-local" value={f.data.starts_at} onChange={(e) => f.setData('starts_at', e.target.value)} /></Field>
            <Field label="Venue"><Input value={f.data.venue} onChange={(e) => f.setData('venue', e.target.value)} /></Field>
            <Field label="Notes (optional)"><Textarea rows={2} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
            <Button variant="indigo" disabled={f.processing} className="w-full">Add session & notify participants</Button>
        </form>
    );
}

const initialsOf = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function Show({ programme: p, registration, canManage, canRegister, participantCount }) {
    return (
        <>
            <Head title={p.title} />
            <Link href="/programmes" className="-ml-1 mb-2 inline-flex min-h-10 items-center gap-1 text-[13.5px] font-medium text-zinc-500"><Icon name="back" className="h-4 w-4" />Programmes</Link>
            {p.banner
                ? <img src={p.banner} alt="" className="h-48 w-full rounded-xl object-cover" />
                : (
                    <div className="hero-green relative flex h-40 items-end overflow-hidden rounded-xl p-5">
                        <div className="star-lattice absolute inset-0" aria-hidden="true" />
                        <span className="relative text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-200">{p.association ?? 'Student Affairs'}</span>
                    </div>
                )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <StatusBadge status={p.status} />
                <Badge tone={p.fee_kobo === 0 ? 'emerald' : 'amber'}>{feeLabel(p.fee_kobo, p.billing_period)}</Badge>
            </div>
            <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-zinc-900">{p.title}</h1>
            {p.association && p.banner && <div className="mt-1 text-[14px] text-zinc-500">{p.association}</div>}

            <div className="mt-5"><JoinPanel p={p} registration={registration} canRegister={canRegister} /></div>

            <div className="panel mt-5 space-y-3.5 rounded-xl p-4">
                {p.starts_at && <Detail icon="clock">{p.starts_at}{p.ends_at ? ` – ${p.ends_at}` : ''}</Detail>}
                {p.venue && <Detail icon="pin">{p.venue}</Detail>}
                {p.coordinator && <Detail icon="user">Coordinator: {p.coordinator}</Detail>}
                {p.capacity && <Detail icon="users">{p.spots_left} of {p.capacity} places left</Detail>}
                {!p.starts_at && !p.venue && !p.coordinator && !p.capacity && <span className="text-[14px] text-zinc-500">Details will be added soon.</span>}
            </div>

            {p.description && <Section title="About"><p className="whitespace-pre-line text-[15px] leading-relaxed text-zinc-700">{p.description}</p></Section>}

            <Section title="Sessions">
                {p.sessions.length ? (
                    <div className="panel divide-y divide-zinc-100 rounded-xl">
                        {p.sessions.map((s) => (
                            <div key={s.id} className={`flex items-center gap-3.5 px-4 py-3 ${s.past ? 'opacity-55' : ''}`}>
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon name="calendar" className="h-[18px] w-[18px]" /></span>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[14.5px] font-medium text-zinc-900">{s.title}</div>
                                    <div className="truncate text-[12.5px] text-zinc-500">{s.when}{s.venue ? ` · ${s.venue}` : ''}</div>
                                </div>
                                {canManage && <button onClick={() => confirm('Remove this session?') && router.delete(`/sessions/${s.id}`, { preserveScroll: true })} className="px-2 text-[13px] font-medium text-rose-600">Remove</button>}
                            </div>
                        ))}
                    </div>
                ) : <p className="text-[14px] text-zinc-500">No sessions scheduled yet.</p>}
            </Section>

            {canManage && (
                <Section title="Manage this programme">
                    <div className="mb-4 flex gap-6">
                        {[['Edit', `/programmes/${p.id}/edit`, 'file'], [`${participantCount} people`, `/programmes/${p.id}/participants`, 'users']].map(([label, href, icon]) => (
                            <Link key={label} href={href} className="flex flex-col items-center gap-1.5">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name={icon} className="h-5 w-5" /></span>
                                <span className="text-[12px] font-medium text-zinc-700">{label}</span>
                            </Link>
                        ))}
                    </div>
                    <Card><div className="mb-3 text-[15px] font-semibold">Add a session</div><SessionForm id={p.id} /></Card>
                </Section>
            )}
        </>
    );
}

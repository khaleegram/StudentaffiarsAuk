import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Field, Icon, Input, List, Row, Section, StatusBadge, Textarea, feeLabel, naira } from '../../Components/ui';

function Detail({ icon, children }) {
    return <div className="flex items-start gap-2 text-gray-700"><Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" /><span>{children}</span></div>;
}

function JoinPanel({ p, registration, canRegister }) {
    const [busy, setBusy] = useState(false);
    const free = p.fee_kobo === 0;
    const act = (fn) => { setBusy(true); fn({ onFinish: () => setBusy(false) }); };

    if (registration?.status === 'pending_payment')
        return (
            <Card className="space-y-3 ring-amber-200">
                <div className="flex items-center gap-2 font-bold text-amber-800"><Icon name="alert" />Your spot is reserved. Pay to confirm it.</div>
                <Button variant="amber" className="w-full" disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/pay`, {}, o))}>Pay {naira(p.fee_kobo)} now</Button>
                <button className="w-full py-2 text-sm font-semibold text-gray-500" onClick={() => router.delete(`/programmes/${p.id}/register`)}>Cancel my spot</button>
            </Card>
        );
    if (registration?.status === 'confirmed')
        return (
            <Card className="space-y-3 ring-emerald-200">
                <div className="flex items-center gap-2 font-bold text-emerald-800"><Icon name="check" />You're in this programme.</div>
                {p.billing_period === 'monthly' && !registration.paid_this_period && <Button variant="amber" className="w-full" disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/pay`, {}, o))}>Pay this month's dues ({naira(p.fee_kobo)})</Button>}
                {p.billing_period === 'monthly' && registration.paid_this_period && <div className="text-sm font-medium text-emerald-700">This month's dues are paid. Thank you!</div>}
                <button className="w-full py-2 text-sm font-semibold text-gray-500" onClick={() => confirm('Leave this programme?') && router.delete(`/programmes/${p.id}/register`)}>Leave programme</button>
            </Card>
        );
    if (!canRegister) return p.status !== 'open' ? <Card className="text-center font-semibold text-gray-500">Registration is {p.status === 'closed' ? 'closed' : 'not open yet'}.</Card> : null;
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

export default function Show({ programme: p, registration, canManage, canRegister, participantCount }) {
    return (
        <>
            <Head title={p.title} />
            <Link href="/programmes" className="mb-2 -ml-1 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-gray-500"><Icon name="back" className="h-5 w-5" />Programmes</Link>
            {p.banner ? <img src={p.banner} alt="" className="mb-4 h-44 w-full rounded-3xl object-cover shadow" /> : <div className="mb-4 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 via-sky-500 to-violet-600 shadow" />}
            <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={p.status} />
                <Badge tone={p.fee_kobo === 0 ? 'emerald' : 'amber'}>{feeLabel(p.fee_kobo, p.billing_period)}</Badge>
                {p.association && <Badge tone="indigo">{p.association}</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">{p.title}</h1>
            <div className="mt-4 space-y-2">
                {p.starts_at && <Detail icon="clock">{p.starts_at}{p.ends_at ? ` – ${p.ends_at}` : ''}</Detail>}
                {p.venue && <Detail icon="pin">{p.venue}</Detail>}
                {p.coordinator && <Detail icon="user">Coordinator: {p.coordinator}</Detail>}
                {p.capacity && <Detail icon="users">{p.spots_left} of {p.capacity} spots left</Detail>}
            </div>
            {p.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-700">{p.description}</p>}

            <div className="mt-5"><JoinPanel p={p} registration={registration} canRegister={canRegister} /></div>

            <Section title="Sessions">
                {p.sessions.length ? <List>{p.sessions.map((s) => (
                    <Row key={s.id} icon="calendar" tone={s.past ? 'gray' : 'indigo'} title={s.title} meta={`${s.when}${s.venue ? ' · ' + s.venue : ''}`}
                        right={canManage && <button onClick={() => confirm('Remove this session?') && router.delete(`/sessions/${s.id}`, { preserveScroll: true })} className="px-2 text-sm font-semibold text-rose-600">Remove</button>} />
                ))}</List> : <Card className="text-center text-gray-500">No sessions scheduled yet.</Card>}
            </Section>

            {canManage && (
                <Section title="Manage this programme">
                    <div className="mb-4 grid grid-cols-2 gap-3">
                        <Button href={`/programmes/${p.id}/edit`} variant="soft"><Icon name="file" className="h-5 w-5" />Edit</Button>
                        <Button href={`/programmes/${p.id}/participants`} variant="soft"><Icon name="users" className="h-5 w-5" />{participantCount} people</Button>
                    </div>
                    <Card><div className="mb-3 font-bold">Add a session</div><SessionForm id={p.id} /></Card>
                </Section>
            )}
        </>
    );
}

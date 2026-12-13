import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Card, Field, Icon, Input, Section, Textarea, feeLabel, naira } from '../../Components/ui';

const initialsOf = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const STATE_PILL = { open: 'Open for registration', closed: 'Registration closed', draft: 'Not open yet', archived: 'Archived' };

/** One fact: small icon, label, value. */
function Fact({ icon, label, children }) {
    return (
        <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name={icon} className="h-[18px] w-[18px]" /></span>
            <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{label}</div>
                <div className="mt-0.5 text-[14.5px] font-medium leading-snug text-zinc-900">{children}</div>
            </div>
        </div>
    );
}

/** What the person can do right now, as one primary action pinned above the tab bar. */
function ActionBar({ p, registration, canRegister }) {
    const { auth } = usePage().props;
    const [busy, setBusy] = useState(false);
    const free = p.fee_kobo === 0;
    const act = (fn) => { setBusy(true); fn({ onFinish: () => setBusy(false) }); };
    const pay = () => act((o) => router.post(`/programmes/${p.id}/pay`, {}, o));

    let left = null; let button = null;
    if (registration?.status === 'pending_payment') {
        left = <><div className="text-[12px] text-amber-800">Spot reserved</div><div className="text-[17px] font-semibold text-zinc-900">{naira(p.fee_kobo)}</div></>;
        button = <button disabled={busy} onClick={pay} className="h-12 rounded-xl bg-brand-700 px-7 text-[15px] font-medium text-white active:bg-brand-800 disabled:opacity-60">Pay now</button>;
    } else if (registration?.status === 'confirmed') {
        const due = p.billing_period === 'monthly' && !registration.paid_this_period;
        left = <div className="flex items-center gap-2 text-[15px] font-semibold text-brand-800"><Icon name="check" className="h-5 w-5" />{due ? 'You\'re in · dues due' : 'You\'re in'}</div>;
        if (due) button = <button disabled={busy} onClick={pay} className="h-12 rounded-xl bg-brand-700 px-6 text-[15px] font-medium text-white active:bg-brand-800 disabled:opacity-60">Pay {naira(p.fee_kobo)}</button>;
    } else if (!canRegister) {
        left = <div className="text-[14px] text-zinc-600">{p.status === 'closed' ? 'Registration is closed.' : 'Registration is not open yet.'}</div>;
    } else if (p.spots_left === 0) {
        left = <div className="text-[15px] font-semibold text-rose-600">This programme is full</div>;
    } else {
        left = <><div className="text-[12px] text-zinc-500">{free ? 'Entry' : p.billing_period === 'monthly' ? 'Per month' : 'Fee'}</div><div className="text-[17px] font-semibold text-zinc-900">{free ? 'Free' : naira(p.fee_kobo)}</div></>;
        button = auth.user
            ? <button disabled={busy} onClick={() => act((o) => router.post(`/programmes/${p.id}/register`, {}, o))} className="h-12 flex-1 rounded-xl bg-brand-700 px-7 text-[15px] font-medium text-white active:bg-brand-800 disabled:opacity-60 sm:flex-none">Join this programme</button>
            : <Link href="/register" className="flex h-12 flex-1 items-center justify-center rounded-xl bg-brand-700 px-5 text-[15px] font-medium text-white active:bg-brand-800 sm:flex-none">Create account to join</Link>;
    }
    return (
        <div className="fixed inset-x-0 bottom-[calc(3.7rem+env(safe-area-inset-bottom))] z-10 border-t border-zinc-200 bg-white">
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">{left}</div>
                {button}
            </div>
        </div>
    );
}

function SessionForm({ id }) {
    const f = useForm({ title: '', venue: '', starts_at: '', notes: '' });
    return (
        <form onSubmit={(e) => { e.preventDefault(); f.post(`/programmes/${id}/sessions`, { onSuccess: () => f.reset() }); }} className="space-y-3">
            <Field label="Session title" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="Week 1: Introduction" /></Field>
            <Field label="Date and time" error={f.errors.starts_at}><Input type="datetime-local" value={f.data.starts_at} onChange={(e) => f.setData('starts_at', e.target.value)} /></Field>
            <Field label="Venue"><Input value={f.data.venue} onChange={(e) => f.setData('venue', e.target.value)} /></Field>
            <Field label="Notes (optional)"><Textarea rows={2} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
            <button disabled={f.processing} className="h-12 w-full rounded-xl bg-brand-700 text-[15px] font-medium text-white disabled:opacity-60">Add session &amp; notify participants</button>
        </form>
    );
}

export default function Show({ programme: p, registration, canManage, canRegister, participantCount }) {
    const pct = p.capacity ? Math.min(100, Math.round(((p.capacity - (p.spots_left ?? 0)) / p.capacity) * 100)) : null;
    const when = p.starts_at ? `${p.starts_at}${p.ends_at ? ` – ${p.ends_at}` : ''}` : null;
    return (
        <>
            <Head title={p.title} />
            <div className="pb-24">
                <Link href="/programmes" className="-ml-1 mb-2 inline-flex min-h-10 items-center gap-1 text-[13.5px] font-medium text-zinc-500"><Icon name="back" className="h-4 w-4" />Programmes</Link>

                <div className="hero-green relative flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-2xl p-5 text-white">
                    {p.banner ? <img src={p.banner} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="star-lattice absolute inset-0" aria-hidden="true" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent" aria-hidden="true" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[12px] font-medium text-brand-800">{STATE_PILL[p.status] ?? p.status}</span>
                    <div className="relative">
                        {p.association && <div className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-gold-200">{p.association}</div>}
                        <h1 className="mt-1.5 text-[27px] font-semibold leading-[1.15] tracking-[-0.02em]">{p.title}</h1>
                    </div>
                </div>

                {registration?.status === 'pending_payment' && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4">
                        <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                        <div className="min-w-0 flex-1 text-[14px] text-amber-900">Your place is saved, but not confirmed until you pay.
                            <button className="mt-1 block text-[13px] font-medium text-amber-800 underline" onClick={() => router.delete(`/programmes/${p.id}/register`)}>Cancel my place</button></div>
                    </div>
                )}
                {registration?.status === 'confirmed' && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
                        <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                        <div className="min-w-0 flex-1 text-[14px] text-brand-900">
                            {p.billing_period === 'monthly' ? (registration.paid_this_period ? "You're registered and this month's dues are paid." : "You're registered. This month's dues are not paid yet.") : "You're registered for this programme."}
                            <button className="mt-1 block text-[13px] font-medium text-brand-800 underline" onClick={() => confirm('Leave this programme?') && router.delete(`/programmes/${p.id}/register`)}>Leave programme</button>
                        </div>
                    </div>
                )}

                <div className="panel mt-4 grid gap-5 rounded-xl p-5 sm:grid-cols-2">
                    {when && <Fact icon="clock" label="When">{when}</Fact>}
                    {p.venue && <Fact icon="pin" label="Where">{p.venue}</Fact>}
                    <Fact icon="wallet" label="Fee">{feeLabel(p.fee_kobo, p.billing_period)}</Fact>
                    {p.capacity && (
                        <Fact icon="users" label="Places">
                            {p.spots_left === 0 ? 'Full' : `${p.spots_left} of ${p.capacity} left`}
                            <div className="mt-1.5 h-1.5 w-full max-w-[9rem] overflow-hidden rounded-full bg-zinc-100"><div className={`h-full rounded-full ${p.spots_left === 0 ? 'bg-rose-500' : 'bg-brand-600'}`} style={{ width: `${pct}%` }} /></div>
                        </Fact>
                    )}
                    {p.coordinator && <Fact icon="user" label="Coordinator">{p.coordinator}</Fact>}
                </div>

                {p.description && <Section title="About this programme"><p className="whitespace-pre-line text-[15px] leading-[1.65] text-zinc-700">{p.description}</p></Section>}

                {p.association && (
                    <Section title="Hosted by">
                        <div className="flex items-center gap-3.5">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-semibold text-brand-800 ring-[1.5px] ring-gold-300">{initialsOf(p.association)}</span>
                            <div className="text-[15px] font-medium text-zinc-900">{p.association}</div>
                        </div>
                    </Section>
                )}

                <Section title="Sessions">
                    {p.sessions.length ? (
                        <ol className="relative ml-[1.15rem] space-y-5 border-l border-zinc-200 pl-6">
                            {p.sessions.map((x, n) => (
                                <li key={x.id} className={`relative ${x.past ? 'opacity-55' : ''}`}>
                                    <span className={`absolute -left-[1.95rem] top-0.5 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ring-4 ring-paper ${x.past ? 'bg-zinc-300 text-white' : 'bg-brand-700 text-white'}`}>{n + 1}</span>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="text-[15px] font-medium text-zinc-900">{x.title}</div>
                                            <div className="mt-0.5 text-[13px] text-zinc-500">{x.when}{x.venue ? ` · ${x.venue}` : ''}</div>
                                        </div>
                                        {canManage && <button onClick={() => confirm('Remove this session?') && router.delete(`/sessions/${x.id}`, { preserveScroll: true })} className="shrink-0 text-[13px] font-medium text-rose-600">Remove</button>}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    ) : <p className="text-[14px] text-zinc-500">The schedule will be shared soon.</p>}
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
            </div>
            <ActionBar p={p} registration={registration} canRegister={canRegister} />
        </>
    );
}

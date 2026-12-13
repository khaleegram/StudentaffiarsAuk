import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { UnderTabs } from '../../Components/pickers';
import { Button, Empty, Icon, Pager, feeLabel } from '../../Components/ui';

const MINE = { confirmed: ['Registered', 'bg-brand-50 text-brand-800'], pending_payment: ['Payment needed', 'bg-amber-50 text-amber-800'] };

/** A programme as a poster: picture or AUK pattern, who runs it, when, what it costs, how many places are left. */
function Poster({ p }) {
    const free = p.fee_kobo === 0;
    const mine = MINE[p.my_status];
    const full = p.spots_left === 0;
    return (
        <Link href={`/programmes/${p.id}`} className="panel block overflow-hidden rounded-xl transition hover:border-zinc-300 active:bg-zinc-50">
            {p.banner
                ? <img src={p.banner} alt="" loading="lazy" className="h-36 w-full object-cover" />
                : (
                    <div className="hero-green relative flex h-36 items-end overflow-hidden p-4">
                        <div className="star-lattice absolute inset-0" aria-hidden="true" />
                        <span className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-200">{p.association ?? 'Student Affairs'}</span>
                    </div>
                )}
            <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[17px] font-semibold leading-snug text-zinc-900">{p.title}</h3>
                    {mine ? <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${mine[1]}`}>{mine[0]}</span>
                        : p.status !== 'open' && <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[12px] font-medium text-zinc-600">{p.status === 'closed' ? 'Closed' : 'Draft'}</span>}
                </div>
                {p.banner && p.association && <div className="mt-0.5 text-[13px] text-zinc-500">{p.association}</div>}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-zinc-600">
                    {p.starts_at && <span className="flex items-center gap-1"><Icon name="clock" className="h-3.5 w-3.5" />{p.starts_at}</span>}
                    <span className={`rounded-full px-2 py-0.5 font-medium ${free ? 'bg-brand-50 text-brand-800' : 'bg-gold-50 text-gold-600'}`}>{feeLabel(p.fee_kobo, p.billing_period)}</span>
                    {p.spots_left !== null && <span className={full ? 'font-medium text-rose-600' : ''}>{full ? 'Full' : `${p.spots_left} places left`}</span>}
                </div>
            </div>
        </Link>
    );
}

export default function Index({ programmes, filters, canCreate }) {
    const { auth } = usePage().props;
    const [q, setQ] = useState(filters.q);
    const go = (extra = {}) => router.get('/programmes', { q, scope: filters.scope, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title="Join a programme" />
            <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.02em] text-zinc-900">Join a programme</h1>
                    <p className="mt-1 text-[14px] text-zinc-600">Pick one and register in a minute.</p>
                </div>
                {canCreate && <Button href="/programmes/create" className="!min-h-10 !px-3.5 text-[13.5px]"><Icon name="plus" className="h-4 w-4" />New</Button>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="relative">
                <Glyph name="search" weight="regular" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search programmes" className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 text-[15px] outline-none ring-1 ring-zinc-300 focus:ring-2 focus:ring-brand-600" />
            </form>
            <div className="mb-5 mt-3">{auth.user && <UnderTabs items={[['all', 'Open to join'], ['mine', 'My programmes']]} value={filters.scope} onChange={(v) => go({ scope: v })} />}</div>
            {programmes.data.length
                ? <div className="space-y-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">{programmes.data.map((p) => <Poster key={p.id} p={p} />)}</div>
                : <Empty icon="grid" title={filters.scope === 'mine' ? 'You have not joined a programme yet' : 'Nothing found'} hint={filters.scope === 'mine' ? 'Programmes you join will be listed here.' : 'Try a different word.'} action={filters.scope === 'mine' ? <Button href="/programmes">See what is open</Button> : null} />}
            <Pager data={programmes} />
        </>
    );
}

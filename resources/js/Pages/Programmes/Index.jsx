import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Empty, Icon, Pager, PageTitle, StatusBadge, feeLabel, Segmented } from '../../Components/ui';

function ProgrammeCard({ p }) {
    const free = p.fee_kobo === 0;
    return (
        <Link href={`/programmes/${p.id}`} className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition active:scale-[0.99]">
            {p.banner
                ? <img src={p.banner} alt="" loading="lazy" className="h-32 w-full object-cover" />
                : <div className="h-2 bg-gradient-to-r from-emerald-500 via-sky-500 to-violet-500" />}
            <div className="p-4">
                <div className="mb-1 flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-gray-900">{p.title}</h3>
                    {p.my_status ? <StatusBadge status={p.my_status} /> : p.status !== 'open' && <StatusBadge status={p.status} />}
                </div>
                {p.association && <div className="text-sm text-gray-500">{p.association}</div>}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    {p.starts_at && <span className="inline-flex items-center gap-1 text-gray-600"><Icon name="clock" className="h-4 w-4" />{p.starts_at}</span>}
                    <Badge tone={free ? 'emerald' : 'amber'}>{feeLabel(p.fee_kobo, p.billing_period)}</Badge>
                    {p.spots_left !== null && <Badge tone={p.spots_left === 0 ? 'rose' : 'sky'}>{p.spots_left === 0 ? 'Full' : `${p.spots_left} spots left`}</Badge>}
                </div>
            </div>
        </Link>
    );
}

export default function Index({ programmes, filters, canCreate }) {
    const [q, setQ] = useState(filters.q);
    const go = (extra = {}) => router.get('/programmes', { q, scope: filters.scope, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title="Programmes" />
            <PageTitle title="Programmes" subtitle="Clubs, classes and events you can join" action={canCreate && <Button href="/programmes/create" className="!min-h-10 !px-3 text-sm"><Icon name="plus" className="h-5 w-5" />New</Button>} />
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="relative mb-3">
                <Icon name="search" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search programmes" className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 text-base shadow-sm outline-none ring-1 ring-gray-300 focus:ring-2 focus:ring-indigo-500" />
            </form>
            <div className="mb-4"><Segmented options={[['all', 'All'], ['mine', 'Mine']]} value={filters.scope} onChange={(v) => go({ scope: v })} /></div>
            {programmes.data.length ? <div className="space-y-3">{programmes.data.map((p) => <ProgrammeCard key={p.id} p={p} />)}</div>
                : <Empty icon="grid" title="Nothing found" hint={filters.scope === 'mine' ? 'You have not joined any programme yet.' : 'Try a different search.'} />}
            <Pager data={programmes} />
        </>
    );
}

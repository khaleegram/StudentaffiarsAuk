import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Avatar, Badge, Button, Card, Empty, Icon, PageTitle, Pager, Segmented } from '../../Components/ui';

export function GroupCard({ g }) {
    return (
        <Link href={`/groups/${g.kind}/${g.id}`} className="soft-shadow flex gap-3 rounded-3xl bg-white p-4 ring-1 ring-gray-200 transition active:scale-[0.98]">
            <Avatar name={g.name} logo={g.logo} size="h-14 w-14" />
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <div className="line-clamp-2 text-base font-bold leading-snug text-gray-900">{g.name}</div>
                    {g.mine === 'active' && <Badge tone="emerald">Member</Badge>}
                    {g.mine === 'pending' && <Badge tone="amber">Requested</Badge>}
                </div>
                <div className="mt-0.5 text-sm text-gray-500">{g.label}{g.parent ? ` · ${g.parent}` : ''}</div>
                {g.about && <div className="mt-1 line-clamp-2 text-sm text-gray-600">{g.about}</div>}
                <div className="mt-2 flex items-center gap-1 text-sm font-semibold text-gray-500"><Icon name="users" className="h-4 w-4" />{g.members} member{g.members === 1 ? '' : 's'}</div>
            </div>
        </Link>
    );
}

export default function Index({ tab, q, filter, items, filters, canCreateClub }) {
    const [term, setTerm] = useState(q);
    const go = (extra = {}) => router.get('/groups', { tab, q: term, filter, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title="Clubs and associations" />
            <PageTitle title="Groups" subtitle="Associations and clubs at AUK" action={<Link href="/my-groups" className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700">Mine</Link>} />
            <Segmented options={[['associations', 'Associations'], ['clubs', 'Clubs']]} value={tab} onChange={(v) => router.get('/groups', { tab: v }, { replace: true })} />
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="relative mt-3">
                <Icon name="search" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={`Search ${tab}`} className="w-full rounded-2xl border-0 bg-white py-3 pl-11 pr-4 shadow-sm outline-none ring-1 ring-gray-200 focus:ring-2 focus:ring-emerald-600" />
            </form>
            <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
                {[['', 'All'], ...Object.entries(filters)].map(([k, v]) => <button key={k} onClick={() => go({ filter: k })} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold ${filter === k ? 'bg-emerald-700 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'}`}>{v}</button>)}
            </div>
            <div className="mt-4 space-y-3">
                {items.data.length ? items.data.map((g) => <GroupCard key={`${g.kind}${g.id}`} g={g} />)
                    : <Empty icon="users" title={`No ${tab} found`} hint="Try another word or filter." action={tab === 'clubs' && canCreateClub ? <Button href="/clubs/new">Start a club</Button> : null} />}
            </div>
            <Pager data={items} />
            {tab === 'clubs' && canCreateClub && items.data.length > 0 && <Card className="mt-6 bg-amber-100 !ring-0"><div className="font-bold text-gray-900">Can't find your kind of club?</div><div className="mb-3 text-sm text-gray-700">Start one. Student Affairs checks new clubs before they go live.</div><Button href="/clubs/new" variant="primary">Start a club</Button></Card>}
        </>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { Button, Empty, Pager, Segmented } from '../../Components/ui';

const initials = (name = '') => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

/** An association is who you are: a round crest. */
export function Crest({ g }) {
    return (
        <Link href={`/groups/${g.kind}/${g.id}`} className="group flex flex-col items-center text-center">
            <span className="relative">
                {g.logo
                    ? <img src={g.logo} alt="" className="h-[4.5rem] w-[4.5rem] rounded-full bg-white object-cover shadow-sm ring-[1.5px] ring-gold-300" />
                    : <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-white text-[19px] font-semibold tracking-wide text-brand-800 shadow-sm ring-[1.5px] ring-gold-300">{initials(g.name)}</span>}
                {g.mine === 'active' && <span title="You are a member" className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-white ring-2 ring-paper"><Glyph name="check" weight="bold" className="h-3.5 w-3.5" /></span>}
                {g.mine === 'pending' && <span title="Request sent" className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white ring-2 ring-paper"><Glyph name="clock" weight="bold" className="h-3.5 w-3.5" /></span>}
            </span>
            <span className="mt-2.5 line-clamp-2 text-[13px] font-medium leading-tight text-zinc-900 group-hover:text-brand-800">{g.name}</span>
            <span className="mt-1 line-clamp-1 text-[11.5px] text-zinc-500">{g.label}</span>
        </Link>
    );
}

/** A club is what you are into: its interest, what it does, how many are in. */
export function ClubRow({ g }) {
    return (
        <Link href={`/groups/${g.kind}/${g.id}`} className="group flex gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600 ring-1 ring-gold-200/70"><Glyph name={`c-${g.key}`} weight="regular" className="h-6 w-6" /></span>
            <span className="min-w-0 flex-1 border-b border-zinc-200/70 pb-5">
                <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                        <span className="block text-[15.5px] font-semibold leading-snug text-zinc-900 group-hover:text-brand-800">{g.name}</span>
                        <span className="block text-[12.5px] text-zinc-500">{[g.label, g.parent && `Part of ${g.parent}`].filter(Boolean).join(' · ')}</span>
                    </span>
                    {g.mine === 'active' ? <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-medium text-brand-800">Member</span>
                        : g.mine === 'pending' ? <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-[12px] font-medium text-zinc-600">Requested</span>
                            : <span className="shrink-0 rounded-full border border-brand-700 px-3 py-1 text-[12.5px] font-medium text-brand-700">Join</span>}
                </span>
                {g.about && <span className="mt-1.5 line-clamp-2 block text-[13.5px] leading-snug text-zinc-700">{g.about}</span>}
                <span className="mt-2 flex items-center gap-1 text-[12.5px] text-zinc-500"><Glyph name="users" weight="regular" className="h-3.5 w-3.5" />{g.members} member{g.members === 1 ? '' : 's'}</span>
            </span>
        </Link>
    );
}

export default function Index({ tab, q, filter, items, filters, canCreateClub }) {
    const [term, setTerm] = useState(q);
    const go = (extra = {}) => router.get('/groups', { tab, q: term, filter, ...extra }, { preserveState: true, replace: true });
    const assoc = items.data.filter((g) => g.kind === 'associations');
    const clubs = items.data.filter((g) => g.kind === 'clubs');
    return (
        <>
            <Head title="Clubs and associations" />
            <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.02em] text-zinc-900">Clubs and associations</h1>
                    <p className="mt-1 text-[14px] text-zinc-600">Find your people at AUK.</p>
                </div>
                <Link href="/my-groups" className="shrink-0 rounded-xl px-3.5 py-2 text-[13.5px] font-medium text-brand-700 ring-1 ring-zinc-300">Mine</Link>
            </div>
            <Segmented options={[['all', 'All'], ['associations', 'Associations'], ['clubs', 'Clubs']]} value={tab} onChange={(v) => router.get('/groups', { tab: v }, { replace: true })} />
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="relative mt-3">
                <Glyph name="search" weight="regular" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-zinc-400" />
                <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={tab === 'all' ? 'Search clubs and associations' : `Search ${tab}`} className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 text-[15px] outline-none ring-1 ring-zinc-300 focus:ring-2 focus:ring-brand-600" />
            </form>
            {Object.keys(filters).length > 0 && (
                <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
                    {[['', 'All'], ...Object.entries(filters)].map(([k, v]) => <button key={k} onClick={() => go({ filter: k })} className={`min-h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium ${filter === k ? 'bg-brand-700 text-white' : 'bg-white text-zinc-700 ring-1 ring-zinc-300'}`}>{v}</button>)}
                </div>
            )}

            {assoc.length > 0 && (
                <section className="mt-7">
                    {tab === 'all' && <h2 className="mb-3.5 text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">Associations</h2>}
                    <div className="grid grid-cols-3 gap-x-3 gap-y-6 lg:grid-cols-6">{assoc.map((g) => <Crest key={g.id} g={g} />)}</div>
                </section>
            )}
            {clubs.length > 0 && (
                <section className="mt-8">
                    {tab === 'all' && <h2 className="mb-4 text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">Clubs</h2>}
                    <div className="space-y-5">{clubs.map((g) => <ClubRow key={g.id} g={g} />)}</div>
                </section>
            )}
            {!items.data.length && <div className="mt-6"><Empty icon="users" title={`No ${tab === 'all' ? 'groups' : tab} found`} hint="Try another word or filter." action={tab !== 'associations' && canCreateClub ? <Button href="/clubs/new">Start a club</Button> : null} /></div>}
            <Pager data={items} />
        </>
    );
}

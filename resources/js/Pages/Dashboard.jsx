import { Head, Link, router, usePage } from '@inertiajs/react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import Glyph from '../Components/Glyph';
import { feeLabel } from '../Components/ui';

/*
 * Home. The app exists so students can join programmes, associations and clubs,
 * and so Student Affairs keeps one record of them (see docs/SCREENS.md).
 * Each role's home is built around that:
 *   student      what can I join, and what have I joined
 *   leader       the associations and clubs I run, and their programmes
 *   coordinator  the programmes I run
 *   admin        the whole record, and what waits for approval
 */

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const initials = (name = '') => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

/* ---------- Building blocks ---------- */

function Title({ children, sub }) {
    const { auth } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    return (
        <div className="mt-7">
            <p className="text-[14px] text-zinc-500">Hello, {first}</p>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-zinc-900">{children}</h1>
            {sub && <p className="mt-1.5 text-[14px] text-zinc-600">{sub}</p>}
        </div>
    );
}

function Section({ title, more, children, className = '' }) {
    return (
        <section className={`mt-9 ${className}`}>
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">{title}</h2>
                {more && <Link href={more.href} className="shrink-0 text-[13.5px] font-medium text-brand-700">{more.label}</Link>}
            </div>
            <div className="mt-3">{children}</div>
        </section>
    );
}

const Panel = ({ children }) => <div className="panel divide-y divide-zinc-100 overflow-hidden rounded-xl">{children}</div>;

/** Logo, or initials on deep green. */
function Logo({ name, logo, size = 'h-11 w-11', text = 'text-[14px]' }) {
    return logo
        ? <img src={logo} alt="" className={`${size} shrink-0 rounded-xl bg-white object-cover ring-1 ring-zinc-200`} />
        : <span className={`${size} ${text} flex shrink-0 items-center justify-center rounded-xl bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-100`}>{initials(name)}</span>;
}

const PILL = {
    Member: 'bg-brand-50 text-brand-800', Leader: 'bg-gold-50 text-gold-600 ring-1 ring-gold-200', Registered: 'bg-brand-50 text-brand-800',
    'Payment needed': 'bg-amber-50 text-amber-800', Requested: 'bg-zinc-100 text-zinc-600', open: 'bg-brand-50 text-brand-800',
    draft: 'bg-zinc-100 text-zinc-600', closed: 'bg-zinc-100 text-zinc-600', archived: 'bg-zinc-100 text-zinc-500', pending: 'bg-amber-50 text-amber-800',
};
const PILL_WORD = { open: 'Open', draft: 'Draft', closed: 'Closed', archived: 'Archived', pending: 'Waiting approval' };
const Pill = ({ s }) => <span className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-medium ${PILL[s] ?? 'bg-zinc-100 text-zinc-600'}`}>{PILL_WORD[s] ?? s}</span>;

function GroupRow({ g, right }) {
    const sub = [g.label, g.parent && `Part of ${g.parent}`, plural(g.members, 'member')].filter(Boolean).join(' · ');
    return (
        <Link href={g.href} className="flex min-h-[4.25rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-zinc-50 active:bg-zinc-100/70">
            <Logo name={g.name} logo={g.logo} />
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-medium text-zinc-900">{g.name}</div>
                <div className="mt-0.5 truncate text-[12.5px] text-zinc-500">{sub}</div>
            </div>
            {right ?? <Glyph name="chevron" weight="regular" className="h-4 w-4 shrink-0 text-zinc-400" />}
        </Link>
    );
}

/** Registrations against capacity, for people who run programmes. */
function Taken({ taken, capacity }) {
    if (!capacity) return <span className="text-[12.5px] text-zinc-500">{taken} registered</span>;
    const pct = Math.min(100, Math.round((taken / capacity) * 100));
    return (
        <span className="flex items-center gap-2">
            <span className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100"><span className="block h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} /></span>
            <span className="text-[12.5px] tabular-nums text-zinc-500">{taken}/{capacity}</span>
        </span>
    );
}

function ProgrammeRow({ p }) {
    return (
        <Link href={`/programmes/${p.id}`} className="block px-4 py-3 transition-colors hover:bg-zinc-50 active:bg-zinc-100/70">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="truncate text-[15px] font-medium text-zinc-900">{p.title}</div>
                    <div className="mt-0.5 truncate text-[12.5px] text-zinc-500">{[p.by, p.when].filter(Boolean).join(' · ')}</div>
                </div>
                <Pill s={p.status} />
            </div>
            <div className="mt-2"><Taken taken={p.taken} capacity={p.capacity} /></div>
        </Link>
    );
}

/** A programme open for registration, poster first. */
function Poster({ p }) {
    const full = p.spots_left === 0;
    return (
        <Link href={`/programmes/${p.id}`} className="panel flex w-[15.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-xl transition hover:border-zinc-300 lg:w-auto">
            {p.banner
                ? <img src={p.banner} alt="" loading="lazy" className="h-28 w-full object-cover" />
                : (
                    <div className="hero-green relative flex h-28 items-end overflow-hidden p-3.5">
                        <div className="star-lattice absolute inset-0" aria-hidden="true" />
                        <span className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-200">{p.by}</span>
                    </div>
                )}
            <div className="flex flex-1 flex-col p-3.5">
                <div className="line-clamp-2 text-[15px] font-semibold leading-snug text-zinc-900">{p.title}</div>
                {p.banner && <div className="mt-0.5 truncate text-[12.5px] text-zinc-500">{p.by}</div>}
                <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-[12.5px] text-zinc-600">
                    {p.when && <span>{p.when}</span>}
                    <span className={`rounded-full px-2 py-0.5 font-medium ${p.fee_kobo > 0 ? 'bg-gold-50 text-gold-600' : 'bg-brand-50 text-brand-800'}`}>{feeLabel(p.fee_kobo, p.billing_period)}</span>
                    {p.spots_left !== null && <span className={full ? 'font-medium text-rose-600' : ''}>{full ? 'Full' : `${p.spots_left} places left`}</span>}
                </div>
            </div>
        </Link>
    );
}

/** Shortcuts: small icons with a label, nothing more. */
function Shortcuts({ guest }) {
    const items = [['Programmes', '/programmes', 'grid'], ['Clubs', '/groups?tab=clubs', 'users'], ['Associations', '/groups?tab=associations', 'flag'], guest ? ['News', '/announcements', 'megaphone'] : ['My groups', '/my-groups', 'check'], ['Quran', '/quran', 'book']];
    return (
        <nav aria-label="Shortcuts" className="mt-6 grid grid-cols-5 gap-0.5">
            {items.map(([label, href, icon]) => (
                <Link key={label} href={href} className="flex flex-col items-center gap-1.5 rounded-xl py-1.5 active:bg-zinc-100">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Glyph name={icon} weight="regular" className="h-[22px] w-[22px]" /></span>
                    <span className="text-[11.5px] font-medium text-zinc-700">{label}</span>
                </Link>
            ))}
        </nav>
    );
}

/** Unfinished joins: unpaid places, requests waiting for leaders. Hidden when empty. */
function Finish({ items }) {
    if (!items?.length) return null;
    return (
        <Section title="Finish joining">
            <Panel>
                {items.map((f, i) => (
                    <Link key={i} href={f.href} className="flex min-h-[3.75rem] items-center gap-3 px-4 py-3 hover:bg-zinc-50">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${f.action ? 'bg-amber-500' : 'bg-zinc-300'}`} />
                        <span className="min-w-0 flex-1 text-[14px] text-zinc-800">{f.text}</span>
                        {f.action && <span className="shrink-0 rounded-lg bg-brand-700 px-3 py-1.5 text-[13px] font-medium text-white">{f.action}</span>}
                    </Link>
                ))}
            </Panel>
        </Section>
    );
}

function Empty({ children }) {
    return <div className="panel rounded-xl px-4 py-5 text-center text-[14px] text-zinc-500">{children}</div>;
}

const Setup = () => <div className="mt-9 empty:hidden"><InstallBanner /><AlertsBanner /></div>;

/** Quick links into the full directory, one per type or interest that exists. */
function KindChips({ kinds, href, prefix }) {
    if (!kinds || kinds.length < 2) return null;
    return (
        <div className="no-scrollbar -mx-5 mb-4 flex gap-4 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
            {kinds.map((k) => (
                <Link key={k.key} href={`${href}&filter=${k.key}`} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5 active:scale-95">
                    <span className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-zinc-200"><Glyph name={`${prefix}-${k.key}`} className="h-[22px] w-[22px]" /><span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-zinc-200 px-1 text-[10px] font-bold text-zinc-700 ring-2 ring-paper">{k.count}</span></span>
                    <span className="line-clamp-2 text-center text-[11px] leading-tight text-zinc-500">{k.label}</span>
                </Link>
            ))}
        </div>
    );
}

/** Associations are who you are: faculty, department, state, union. A wall of crests, with types to find yours. */
function Associations({ items, types, count }) {
    if (!items.length) return null;
    return (
        <Section title="Associations" more={{ href: '/groups?tab=associations', label: `See all ${count}` }}>
            <KindChips kinds={types} href="/groups?tab=associations" prefix="a" />
            <div className="grid grid-cols-3 gap-x-3 gap-y-6 lg:grid-cols-6">
                {items.map((g) => (
                    <Link key={g.id} href={g.href} className="group flex flex-col items-center text-center">
                        <span className="relative">
                            {g.logo
                                ? <img src={g.logo} alt="" className="h-[4.5rem] w-[4.5rem] rounded-full bg-white object-cover shadow-sm ring-[1.5px] ring-gold-300" />
                                : <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-white text-[19px] font-semibold tracking-wide text-brand-800 shadow-sm ring-[1.5px] ring-gold-300">{initials(g.name)}</span>}
                            {g.mine === 'pending' && <span title="Request sent" className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white ring-2 ring-paper"><Glyph name="clock" weight="bold" className="h-3.5 w-3.5" /></span>}
                        </span>
                        <span className="mt-2.5 line-clamp-2 text-[13px] font-medium leading-tight text-zinc-900 group-hover:text-brand-800">{g.name}</span>
                        <span className="mt-1 text-[11.5px] text-zinc-500">{g.mine === 'pending' ? 'Request sent' : plural(g.members, 'member')}</span>
                    </Link>
                ))}
            </div>
        </Section>
    );
}

/** Clubs are what you're into: pick an interest, see what each club does and when it meets. */
function Clubs({ items, kinds, count }) {
    if (!items.length) return null;
    return (
        <Section title="Clubs" more={{ href: '/groups?tab=clubs', label: `See all ${count}` }}>
            <KindChips kinds={kinds} href="/groups?tab=clubs" prefix="c" />
            <div className="space-y-5">
                {items.map((g) => (
                    <Link key={g.id} href={g.href} className="group flex gap-3.5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600 ring-1 ring-gold-200/70">
                            <Glyph name={`c-${g.key}`} weight="regular" className="h-6 w-6" />
                        </span>
                        <span className="min-w-0 flex-1 border-b border-zinc-200/70 pb-5">
                            <span className="flex items-start justify-between gap-3">
                                <span className="min-w-0">
                                    <span className="block text-[15.5px] font-semibold leading-snug text-zinc-900 group-hover:text-brand-800">{g.name}</span>
                                    <span className="block text-[12.5px] text-zinc-500">{[g.label, g.parent && `Part of ${g.parent}`].filter(Boolean).join(' · ')}</span>
                                </span>
                                {g.mine === 'pending'
                                    ? <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-[12px] font-medium text-zinc-600">Requested</span>
                                    : <span className="shrink-0 rounded-full border border-brand-700 px-3 py-1 text-[12.5px] font-medium text-brand-700">Join</span>}
                            </span>
                            {g.about && <span className="mt-1.5 line-clamp-2 block text-[13.5px] leading-snug text-zinc-700">{g.about}</span>}
                            <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-zinc-500">
                                {g.meets && <span className="flex items-center gap-1"><Glyph name="clock" weight="regular" className="h-3.5 w-3.5" />{g.meets}</span>}
                                <span className="flex items-center gap-1"><Glyph name="users" weight="regular" className="h-3.5 w-3.5" />{plural(g.members, 'member')}</span>
                            </span>
                        </span>
                    </Link>
                ))}
            </div>
        </Section>
    );
}

/** What you've joined: a quick row of round logos, ringed by your status. */
function Joined({ items }) {
    if (!items.length) return null;
    const ring = { Leader: 'ring-gold-400', 'Payment needed': 'ring-amber-400', Registered: 'ring-brand-600', Member: 'ring-brand-600' };
    return (
        <Section title="You've joined">
            <div className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
                {items.map((j) => (
                    <Link key={j.href} href={j.href} className="flex w-[5.25rem] shrink-0 snap-start flex-col items-center text-center">
                        <span className={`flex h-16 w-16 items-center justify-center rounded-full bg-white p-[3px] ring-2 ${ring[j.status] ?? 'ring-zinc-300'}`}>
                            {j.logo
                                ? <img src={j.logo} alt="" className="h-full w-full rounded-full object-cover" />
                                : j.kind === 'Programme'
                                    ? <span className="flex h-full w-full items-center justify-center rounded-full bg-zinc-100 text-zinc-600"><Glyph name="grid" weight="regular" className="h-6 w-6" /></span>
                                    : <span className="flex h-full w-full items-center justify-center rounded-full bg-brand-50 text-[15px] font-semibold text-brand-800">{initials(j.name)}</span>}
                        </span>
                        <span className="mt-2 line-clamp-2 text-[12px] font-medium leading-tight text-zinc-900">{j.name}</span>
                        <span className={`mt-0.5 truncate text-[11px] ${j.status === 'Payment needed' ? 'font-medium text-amber-700' : 'text-zinc-500'}`}>{j.status === 'Member' || j.status === 'Leader' ? (j.sub || j.status) : j.status}</span>
                    </Link>
                ))}
            </div>
        </Section>
    );
}

/* ---------- Student ---------- */

function StudentHome({ p, guest }) {
    return (
        <>
            {guest ? <GuestWelcome /> : <Title>What would you like to join?</Title>}
            <Shortcuts guest={guest} />
            {!guest && <Finish items={p.finish} />}

            <Section title="Open for registration" more={p.openCount > 0 && { href: '/programmes', label: `See all ${p.openCount}` }}>
                {p.open.length
                    ? <div className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">{p.open.map((x) => <Poster key={x.id} p={x} />)}</div>
                    : <Empty>No programme is open for registration right now. New ones will show here.</Empty>}
            </Section>

            <Associations items={p.associations} types={p.associationTypes} count={p.associationCount} />
            <Clubs items={p.clubs} kinds={p.clubKinds} count={p.clubCount} />
            {!guest && <Joined items={p.joined} />}
            {!guest && <Setup />}
            {guest && <GuestJoin />}
        </>
    );
}

/** A visitor: they can look at everything, and make an account when they want to join. */
function GuestWelcome() {
    return (
        <div className="mt-5">
            <div className="text-[13px] text-zinc-500">Al-Qalam University, Katsina</div>
            <h1 className="mt-0.5 text-[26px] font-bold leading-tight tracking-tight text-zinc-900">Programmes, clubs and associations</h1>
            <p className="mt-1.5 text-[14.5px] text-zinc-600">See what is happening at AUK. Make an account when you are ready to join.</p>
            <div className="mt-4 flex gap-2.5">
                <Link href="/register" className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-brand-700 px-4 text-[15px] font-semibold text-white active:bg-brand-800">Create account</Link>
                <Link href="/login" className="flex min-h-12 items-center justify-center rounded-xl bg-white px-5 text-[15px] font-semibold text-brand-800 ring-1 ring-zinc-300 active:bg-zinc-50">Sign in</Link>
            </div>
        </div>
    );
}

function GuestJoin() {
    return (
        <div className="panel mt-8 p-4 text-center">
            <div className="text-[16px] font-semibold text-zinc-900">Ready to join something?</div>
            <p className="mt-1 text-[13.5px] text-zinc-500">It takes less than a minute to make an account.</p>
            <Link href="/register" className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-brand-700 text-[15px] font-semibold text-white active:bg-brand-800">Create account</Link>
        </div>
    );
}

/* ---------- Leader and coordinator ---------- */

/** One association or club the person runs: who it is, then small icon actions. */
function RunCard({ g, today }) {
    const acts = [
        ['Members', `${g.href}/members`, 'users', g.pending],
        ['Set up', `${g.href}/tools`, 'gear'],
        ['Announce', '/announcements/create', 'megaphone'],
        today && ['Attendance', today.url, 'attendance'],
    ].filter(Boolean);
    return (
        <div className="panel rounded-xl p-4">
            <Link href={g.href} className="flex items-center gap-3.5">
                <Logo name={g.name} logo={g.logo} size="h-14 w-14" text="text-[17px]" />
                <div className="min-w-0 flex-1">
                    <div className="truncate text-[16.5px] font-semibold text-zinc-900">{g.name}</div>
                    <div className="mt-0.5 truncate text-[13px] text-zinc-500">{g.label} · {plural(g.members, 'member')}</div>
                </div>
                {g.status !== 'active' && <Pill s={g.status} />}
            </Link>
            {today && <div className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-[13px] text-brand-800">Meeting today, {today.when}{today.taken ? ` · ${today.taken} marked` : ''}</div>}
            <div className="mt-4 flex justify-around">
                {acts.map(([label, href, icon, badge]) => (
                    <Link key={label} href={href} className="flex flex-col items-center gap-1.5">
                        <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                            <Glyph name={icon} weight="regular" className="h-5 w-5" />
                            {badge > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-500 px-1 text-[10.5px] font-semibold text-white">{badge}</span>}
                        </span>
                        <span className="text-[11.5px] font-medium text-zinc-700">{label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function RunList({ groups, attendance }) {
    const todayFor = (g) => (attendance ?? []).find((a) => a.url?.startsWith(`${g.href}/`));
    return <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">{groups.map((g) => <RunCard key={`${g.kind}${g.id}`} g={g} today={todayFor(g)} />)}</div>;
}

/** People asking to join: approve or decline right here. */
function Requests({ items }) {
    if (!items?.length) return null;
    const decide = (r, decision) => router.post(`${r.base}/members/${r.id}/decide`, { decision }, { preserveScroll: true });
    return (
        <Section title="Asking to join" className="!mt-7">
            <div className="space-y-2.5">
                {items.map((r) => (
                    <div key={`${r.base}${r.id}`} className="panel flex items-center gap-3 rounded-xl p-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-50 text-[14px] font-semibold text-gold-600 ring-1 ring-gold-200">{initials(r.name)}</span>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-[14.5px] font-medium text-zinc-900">{r.name}</div>
                            <div className="truncate text-[12.5px] text-zinc-500">{[r.reg, r.group].filter(Boolean).join(' · ')}</div>
                        </div>
                        <button onClick={() => decide(r, 'reject')} aria-label={`Decline ${r.name}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-500 ring-1 ring-zinc-200 active:bg-zinc-100"><Glyph name="close" weight="bold" className="h-4 w-4" /></button>
                        <button onClick={() => decide(r, 'approve')} className="h-10 shrink-0 rounded-full bg-brand-700 px-4 text-[13.5px] font-medium text-white active:bg-brand-800">Approve</button>
                    </div>
                ))}
            </div>
        </Section>
    );
}

const NewButton = ({ href, children }) => (
    <Link href={href} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 text-[14px] font-medium text-brand-700 hover:bg-white">
        <Glyph name="plus" weight="regular" className="h-[18px] w-[18px]" />{children}
    </Link>
);

function LeaderHome({ p }) {
    const one = p.groups.length === 1;
    return (
        <>
            <Title sub={one ? `${p.groups[0].label} · ${plural(p.groups[0].members, 'member')}` : null}>{one ? p.groups[0].name : 'Your associations and clubs'}</Title>
            <Requests items={p.requests} />
            <Section title={one ? 'Run it' : 'What you run'} className="!mt-7">
                {p.groups.length ? <RunList groups={p.groups} attendance={p.attendanceToday} /> : <Empty>You don't lead an association or club yet. Student Affairs adds leaders.</Empty>}
                {p.canStartClub && <NewButton href="/clubs/new">Start a club under your association</NewButton>}
            </Section>
            <Finish items={(p.dues ?? []).map((d) => ({ href: d.href, text: d.text, action: 'Pay' }))} />
            <Section title="Your programmes" more={p.programmes.length > 0 && { href: '/programmes?scope=mine', label: 'See all' }}>
                {p.programmes.length ? <Panel>{p.programmes.map((x) => <ProgrammeRow key={x.id} p={x} />)}</Panel> : <Empty>No programmes yet.</Empty>}
                {p.canCreate && <NewButton href="/programmes/create">New programme</NewButton>}
            </Section>
            <Setup />
        </>
    );
}

/** A programme the coordinator runs: how full it is, then small icon actions. */
function RunProgramme({ p }) {
    const pct = p.capacity ? Math.min(100, Math.round((p.taken / p.capacity) * 100)) : null;
    const acts = [['People', `/programmes/${p.id}/participants`, 'users'], ['Sessions', `/programmes/${p.id}`, 'calendar'], ['Edit', `/programmes/${p.id}/edit`, 'file'], ['Announce', '/announcements/create', 'megaphone']];
    return (
        <div className="panel rounded-xl p-4">
            <Link href={`/programmes/${p.id}`} className="block">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <div className="text-[16px] font-semibold leading-snug text-zinc-900">{p.title}</div>
                        <div className="mt-0.5 truncate text-[12.5px] text-zinc-500">{[p.by, p.when].filter(Boolean).join(' · ')}</div>
                    </div>
                    <Pill s={p.status} />
                </div>
                <div className="mt-4 flex items-end justify-between">
                    <span className="text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-zinc-900">{p.taken}<span className="ml-1.5 text-[13px] font-normal tracking-normal text-zinc-500">{p.capacity ? `of ${p.capacity} places` : 'registered'}</span></span>
                    {pct !== null && <span className="text-[12.5px] tabular-nums text-zinc-500">{pct}%</span>}
                </div>
                {pct !== null && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} /></div>}
            </Link>
            <div className="mt-4 flex justify-around border-t border-zinc-100 pt-4">
                {acts.map(([label, href, icon]) => (
                    <Link key={label} href={href} className="flex flex-col items-center gap-1.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Glyph name={icon} weight="regular" className="h-[18px] w-[18px]" /></span>
                        <span className="text-[11.5px] font-medium text-zinc-700">{label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function CoordinatorHome({ p }) {
    return (
        <>
            <Title sub={`${plural(p.programmes.length, 'programme')} assigned to you`}>Your programmes</Title>
            <div className="mt-6 space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
                {p.programmes.length ? p.programmes.map((x) => <RunProgramme key={x.id} p={x} />) : <div className="lg:col-span-2"><Empty>No programme is assigned to you yet.</Empty></div>}
            </div>
            {p.canCreate && <NewButton href="/programmes/create">New programme</NewButton>}
            {p.groups.length > 0 && <Section title="Groups you coordinate"><RunList groups={p.groups} attendance={p.attendanceToday} /></Section>}
            <Setup />
        </>
    );
}

/* ---------- Student Affairs ---------- */

/** The record at a glance: one line, not a row of cards. */
function Glance({ t }) {
    const items = [[t.associations, 'associations', '/admin/groups'], [t.clubs, 'clubs', '/admin/groups'], [t.open, 'programmes open', '/programmes'], [t.joined, 'places taken', '/admin/reports']];
    return (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14.5px] text-zinc-600">
            {items.map(([n, label, href]) => (
                <Link key={label} href={href} className="whitespace-nowrap"><b className="font-semibold tabular-nums text-zinc-900">{n}</b> {label}</Link>
            ))}
        </p>
    );
}

/** Round icon shortcuts for the office's everyday jobs. */
function OfficeIcons({ onGreen = false }) {
    const items = [['Announce', '/announcements/create', 'megaphone'], ['New programme', '/programmes/create', 'plus'], ['Clubs', '/admin/groups', 'users'], ['People', '/admin/users', 'user'], ['Invite', '/admin/invitations', 'mail'], ['Reports', '/admin/reports', 'chart']];
    return (
        <nav aria-label="Shortcuts" className={`grid grid-cols-6 gap-1 ${onGreen ? 'mt-5 border-t border-white/15 pt-4' : 'mt-6'}`}>
            {items.map(([label, href, icon]) => (
                <Link key={label} href={href} className={`flex flex-col items-center gap-1.5 rounded-xl py-1.5 ${onGreen ? 'active:bg-white/10' : 'active:bg-zinc-100'}`}>
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full ${onGreen ? 'bg-white/12 text-white ring-1 ring-white/25' : 'bg-brand-50 text-brand-700 ring-1 ring-brand-100'}`}><Glyph name={icon} weight="regular" className="h-5 w-5" /></span>
                    <span className={`text-center text-[11px] font-medium leading-tight ${onGreen ? 'text-white/85' : 'text-zinc-700'}`}>{label}</span>
                </Link>
            ))}
        </nav>
    );
}

/** A programme's fill as a ring, the way a gauge would show it. */
function Ring({ taken, capacity }) {
    const r = 15; const c = 2 * Math.PI * r;
    const f = capacity ? Math.min(1, taken / capacity) : 0;
    return (
        <span className="relative grid h-11 w-11 shrink-0 place-items-center" role="img" aria-label={capacity ? `${taken} of ${capacity} places taken` : `${taken} registered`}>
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" className="stroke-zinc-200" />{capacity ? <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${f * c} ${c}`} className={f >= 1 ? 'stroke-gold-500' : 'stroke-brand-600'} /> : null}</svg>
            <span className="text-[12px] font-semibold tabular-nums text-zinc-800">{taken}</span>
        </span>
    );
}

/** A club as a face: a coloured circle with its interest, and its name. */
function ClubFace({ c }) {
    return (
        <Link href={c.href} className="flex w-[4.5rem] flex-col items-center text-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-100 text-gold-800"><Glyph name={`c-${c.key}`} className="h-5 w-5" /></span>
            <span className="mt-1 line-clamp-2 text-[12px] font-medium leading-tight text-zinc-800">{c.name}</span>
            <span className="text-[11px] text-zinc-500">{c.members}</span>
        </Link>
    );
}

const WAIT_LOOK = { club: ['users', 'bg-gold-100 text-gold-800'], proposal: ['file', 'bg-sky-100 text-sky-800'], request: ['chat', 'bg-rose-100 text-rose-700'] };

function AdminHome({ p }) {
    const { auth } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    const w = p.waiting;
    const waiting = [
        ...w.clubs.map((c) => ({ kind: 'club', id: c.id, href: '/admin/groups', title: c.name, sub: `New club · asked ${c.when}` })),
        ...w.proposals.map((x) => ({ kind: 'proposal', href: `/proposals/${x.id}`, title: x.name, sub: `Proposal${x.by ? ` from ${x.by}` : ''} · ${x.when}` })),
        w.requests > 0 && { kind: 'request', href: '/requests', title: plural(w.requests, 'help request'), sub: 'From students' },
    ].filter(Boolean);
    const approve = (id) => router.put(`/admin/groups/clubs/${id}/status`, { status: 'active' }, { preserveScroll: true });
    const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const t = p.totals;
    const figures = [[t.associations, 'Associations', '/admin/groups'], [t.clubs, 'Clubs', '/admin/groups'], [t.open, 'Open now', '/programmes'], [t.joined, 'Places taken', '/admin/reports']];
    return (
        <>
            <div className="-mx-5 -mt-1 rounded-b-[28px] bg-brand-800 px-5 pb-5 pt-6 text-white shadow-[0_18px_34px_-22px_rgba(8,33,26,.9)] lg:mx-0 lg:mt-6 lg:rounded-2xl lg:px-8 lg:pb-6">
                <p className="text-[13px] font-medium text-white/65">{`${today} · Hello, ${first}`}</p>
                <h1 className="mt-1 text-[30px] font-semibold leading-tight tracking-[-0.02em]">{waiting.length ? <>{waiting.length} {waiting.length === 1 ? 'thing needs' : 'things need'} <span className="text-gold-300">you</span></> : 'All clear'}</h1>
                <dl className="mt-5 grid grid-cols-4 divide-x divide-white/15">
                    {figures.map(([n, label, href]) => (
                        <Link key={label} href={href} className="block px-2 text-center first:pl-0 last:pr-0 active:opacity-70">
                            <dd className="text-[32px] font-semibold leading-none tabular-nums tracking-tight">{n}</dd>
                            <dt className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.04em] text-white/60">{label}</dt>
                        </Link>
                    ))}
                </dl>
                <OfficeIcons onGreen />
            </div>

        <div className="lg:mt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
            <div>
                {waiting.length > 0 && (
                    <div className="-mx-5 mt-6 bg-gold-100/60 px-5 pb-2 pt-4 lg:mx-0 lg:border-l-4 lg:border-gold-400 lg:bg-transparent lg:pb-0 lg:pl-4 lg:pr-0">
                        <h2 className="text-[12px] font-semibold uppercase tracking-wider text-gold-800">Waiting for you</h2>
                        <div className="divide-y divide-gold-200/70">
                            {waiting.map((x, i) => {
                                const [icon, tone] = WAIT_LOOK[x.kind];
                                return (
                                    <div key={i} className="flex items-center gap-3 py-3">
                                        <Link href={x.href} className="flex min-w-0 flex-1 items-center gap-3">
                                            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${tone}`}><Glyph name={icon} className="h-5 w-5" /></span>
                                            <span className="min-w-0"><span className="block truncate text-[15px] font-semibold text-zinc-900">{x.title}</span><span className="block truncate text-[12.5px] text-zinc-600">{x.sub}</span></span>
                                        </Link>
                                        {x.kind === 'club'
                                            ? <button onClick={() => approve(x.id)} aria-label={`Approve ${x.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-700 text-white active:bg-brand-800"><Glyph name="check" weight="bold" className="h-5 w-5" /></button>
                                            : <Link href={x.href} aria-label={`Open ${x.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-gold-300"><Glyph name="arrow" weight="bold" className="h-5 w-5" /></Link>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <section className="mt-9">
                    <div className="flex items-baseline justify-between gap-3">
                        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">Associations and clubs</h2>
                        <Link href="/admin/groups" className="shrink-0 text-[13.5px] font-medium text-brand-700">Manage</Link>
                    </div>
                    {p.associations.length === 0 && p.independent.length === 0 && <Empty>No associations or clubs yet.</Empty>}
                    <div className="mt-2 divide-y divide-zinc-200/80">
                        {p.associations.map((a) => (
                            <div key={a.id} className="py-4">
                                <Link href={a.href} className="flex items-center gap-3.5">
                                    {a.logo
                                        ? <img src={a.logo} alt="" className="h-14 w-14 shrink-0 rounded-full bg-white object-cover ring-2 ring-gold-300" />
                                        : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-[17px] font-semibold text-brand-800 ring-2 ring-gold-300">{initials(a.name)}</span>}
                                    <span className="min-w-0"><span className="block truncate text-[17px] font-semibold tracking-tight text-zinc-900">{a.name}</span><span className="block text-[12.5px] text-zinc-500">{`${plural(a.members, 'member')} · ${plural(a.clubs.length, 'club')}`}</span></span>
                                </Link>
                                {a.clubs.length > 0 && <div className="ml-[4.25rem] mt-3 flex flex-wrap gap-x-2 gap-y-3">{a.clubs.map((c) => <ClubFace key={c.id} c={c} />)}</div>}
                            </div>
                        ))}
                        {p.independent.length > 0 && (
                            <div className="-mx-5 bg-brand-50 px-5 py-4 lg:mx-0 lg:rounded-none lg:px-0">
                                <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Independent clubs</h3>
                                <div className="flex flex-wrap gap-x-2 gap-y-3">{p.independent.map((c) => <ClubFace key={c.id} c={c} />)}</div>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            <section className="mt-9 lg:mt-0">
                <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">Programmes</h2>
                    <Link href="/programmes" className="shrink-0 text-[13.5px] font-medium text-brand-700">See all</Link>
                </div>
                {p.programmes.length ? (
                    <ol className="mt-4">
                        {p.programmes.map((x) => (
                            <li key={x.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                                <span aria-hidden="true" className="absolute left-[23px] top-12 bottom-0 w-px bg-zinc-200" />
                                <div className="w-12 shrink-0 text-center">
                                    <div className="text-[22px] font-semibold leading-none tabular-nums text-zinc-900">{x.day ?? '–'}</div>
                                    <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-700">{x.mon ?? 'TBC'}</div>
                                </div>
                                <Link href={`/programmes/${x.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[15px] font-semibold text-zinc-900">{x.title}</span>
                                        <span className="block truncate text-[12.5px] text-zinc-500">{x.by}{x.status !== 'open' && <span className="font-semibold text-amber-700">{` · ${x.status}`}</span>}</span>
                                    </span>
                                    <Ring taken={x.taken} capacity={x.capacity} />
                                </Link>
                            </li>
                        ))}
                    </ol>
                ) : <Empty>No programmes yet.</Empty>}
            </section>
            <div className="lg:col-span-2"><Setup /></div>
        </div>
        </>
    );
}

export default function Dashboard(props) {
    return (
        <div className="mx-auto max-w-2xl px-5 pb-6 pt-1 lg:max-w-5xl lg:px-10">
            <Head title="Home" />
            <div className="mt-5 empty:hidden"><Flash /></div>
            {props.role === 'student' && <StudentHome p={props} />}
            {props.role === 'guest' && <StudentHome p={props} guest />}
            {props.role === 'leader' && <LeaderHome p={props} />}
            {props.role === 'coordinator' && <CoordinatorHome p={props} />}
            {props.role === 'admin' && <AdminHome p={props} />}
        </div>
    );
}

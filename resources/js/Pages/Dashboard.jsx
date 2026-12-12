import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import { Icon, STATUS } from '../Components/ui';

/*
 * Home screen, dark. Same shape for every role:
 * greeting row, a short headline, key numbers, the one thing that needs attention,
 * round quick actions, then recent activity. Gold is the only strong accent;
 * small coloured icons tell the numbers apart.
 */

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs' };
const HEADLINE = {
    student: ['Your campus life, all in one', 'place.'],
    leader: ['Lead your groups with', 'ease.'],
    coordinator: ['Keep every programme on', 'track.'],
    admin: ['Manage student life with', 'ease.'],
};
const TINT = { violet: 'text-[#a594f9]', blue: 'text-[#6ea8fe]', gold: 'text-sun-400', pink: 'text-[#f28bb4]', sky: 'text-[#7cc7f5]', light: 'text-gray-200' };
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Dark status bar and page background while home is open. */
function useDarkChrome() {
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const prev = meta?.content;
        const { documentElement: html, body } = document;
        if (meta) meta.content = '#0b0d12';
        html.style.background = body.style.background = '#0b0d12';
        html.style.colorScheme = 'dark';
        return () => {
            if (meta && prev) meta.content = prev;
            html.style.background = body.style.background = html.style.colorScheme = '';
        };
    }, []);
}

/* ---------- Top ---------- */

function Top({ role }) {
    const { auth, unreadNotifications } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
    const [lead, gold] = HEADLINE[role];

    return (
        <>
            <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg shadow-black/30"><img src="/images/logo-128.png" alt="Al-Qalam University" className="h-full w-full object-contain" /></span>
                <span className="h-10 w-px shrink-0 bg-white/25" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold text-white">{hello}, {first}</div>
                    <div className="truncate text-[12.5px] text-gray-400">{date} • {ROLE[role]}</div>
                </div>
                <Link href="/notifications" aria-label={unreadNotifications ? `Alerts, ${unreadNotifications} unread` : 'Alerts'} className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white active:bg-white/10">
                    <Icon name="bell" className="h-6 w-6" />
                    {unreadNotifications > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-night-950" />}
                </Link>
                <Link href="/profile" aria-label="My profile" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-700 text-base font-semibold text-white ring-1 ring-white/10 active:bg-night-600">{(first[0] || '?').toUpperCase()}</Link>
            </div>

            <div className="relative mt-7">
                <div className="absolute right-1 top-9 grid grid-cols-3 gap-3" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <span key={i} className="h-1 w-1 rounded-full bg-white/60" />)}</div>
                <span className="inline-block rounded-md border border-sun-400/60 px-2.5 py-0.5 text-[12px] font-medium tracking-wide text-sun-300">{ROLE[role]}</span>
                <h1 className="mt-3 max-w-[17.5rem] text-[2rem] font-bold leading-[1.13] tracking-tight text-white">{lead} <span className="text-sun-400">{gold}</span></h1>
                <div className="mt-5 h-px w-4/5 bg-white/10" />
            </div>
        </>
    );
}

/** Key numbers in one card; each opens its list. items: [value, label, href, icon, tint] */
function Numbers({ items }) {
    const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[items.length];
    return (
        <div className={`mt-6 grid ${cols} rounded-2xl bg-night-800 py-4 ring-1 ring-white/[0.06]`}>
            {items.map(([n, label, href, icon, tint], i) => (
                <Link key={label} href={href} className="relative flex flex-col items-center px-1 text-center">
                    {i > 0 && <span className="absolute left-0 top-1/2 h-14 w-px -translate-y-1/2 bg-white/10" aria-hidden="true" />}
                    <Icon name={icon} className={`h-7 w-7 ${TINT[tint]}`} />
                    <span className="mt-2 text-2xl font-bold leading-none tabular-nums text-white">{n ?? 0}</span>
                    <span className="mt-1.5 text-[12px] leading-tight text-gray-400">{label}</span>
                </Link>
            ))}
        </div>
    );
}

/** Gold-tinted card for the one thing to look at now. */
function Attention({ href, title, sub, icon = 'info', action }) {
    return (
        <Link href={href} className="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-sun-500/[0.16] via-sun-500/[0.05] to-transparent p-4 ring-1 ring-sun-400/25 active:from-sun-500/[0.22]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun-400/15">
                {icon === 'info'
                    ? <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun-400 font-serif text-lg font-bold text-night-950">i</span>
                    : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun-400 text-night-950"><Icon name={icon} className="h-[18px] w-[18px]" /></span>}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-white">{title}</span>
                {sub && <span className="block text-[13px] leading-snug text-gray-400">{sub}</span>}
            </span>
            {action ? <span className="shrink-0 rounded-full bg-sun-400 px-4 py-2 text-sm font-bold text-night-950">{action}</span> : <Icon name="chevron" className="h-5 w-5 shrink-0 text-white/80" />}
        </Link>
    );
}

/** Next class or meeting. */
function UpNext({ item }) {
    return (
        <Link href={item.href} className="mt-4 block rounded-2xl bg-night-800 p-4 ring-1 ring-white/[0.06] active:bg-night-700">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-sun-400">Up next</span>
                <span className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-xs font-semibold text-gray-200">{item.day}</span>
            </div>
            <div className="mt-2 text-[1.1rem] font-bold leading-snug text-white">{item.title}</div>
            {item.sub && <div className="text-sm text-gray-400">{item.sub}</div>}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-300">
                {item.time && <span className="flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4 text-sun-400" />{item.time}</span>}
                {item.where && <span className="flex items-center gap-1.5"><Icon name="pin" className="h-4 w-4 text-sun-400" />{item.where}</span>}
            </div>
        </Link>
    );
}

/** On a meeting day: solid gold call to take attendance. */
function AttendanceCall({ a }) {
    return (
        <Link href={a.url} className="mt-4 flex items-center gap-3 rounded-2xl bg-sun-400 p-4 text-night-950 shadow-lg shadow-sun-500/10 active:bg-sun-300">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-950/10"><Icon name="check" /></span>
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-night-950/60">Today · {a.when}</span>
                <span className="block truncate text-base font-bold">Take attendance: {a.group}</span>
                {a.taken > 0 && <span className="block text-xs font-semibold text-night-950/60">{a.taken} marked so far</span>}
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0" />
        </Link>
    );
}

/* ---------- Sections ---------- */

function Heading({ title, icon, more }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-3 text-[1.3rem] font-bold tracking-tight text-white">{icon && <Icon name={icon} className="h-7 w-7 text-sun-400" />}{title}</h2>
            {more && <Link href={more.href} className="flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-sun-400">{more.label}<Icon name="arrow" className="h-4 w-4" /></Link>}
        </div>
    );
}

/** Round shortcuts. items: [label, href, icon, tint, badge] */
function QuickActions({ items, more }) {
    const list = items.filter(Boolean);
    const fits = list.length <= 5;
    return (
        <section className="mt-8">
            <Heading title="Quick actions" more={more} />
            <div className={fits ? `mt-4 grid ${['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5'][list.length]}` : '-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}>
                {list.map(([label, href, icon, tint = 'light', badge]) => (
                    <Link key={label} href={href} className={`flex flex-col items-center gap-2 ${fits ? '' : 'w-[4.6rem] shrink-0'}`}>
                        <span className="relative flex h-[3.6rem] w-[3.6rem] items-center justify-center rounded-full bg-night-700 ring-1 ring-white/[0.06] active:bg-night-600">
                            <Icon name={icon} className={`h-6 w-6 ${TINT[tint]}`} />
                            {badge > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-[1.2rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.2rem] text-white ring-2 ring-night-950">{badge > 9 ? '9+' : badge}</span>}
                        </span>
                        <span className="text-center text-[12px] leading-tight text-gray-200">{label}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** Timeline of recent things. items: {title, sub, url, when, icon} */
function Activity({ items, more }) {
    return (
        <section className="mt-8 border-t border-white/[0.07] pt-6">
            <Heading title="Recent activity" icon="pulse" more={items.length ? more : null} />
            {items.length ? (
                <ol className="mt-3">
                    {items.map((a, i) => (
                        <li key={i} className="relative flex gap-3">
                            <div className="relative flex w-4 shrink-0 justify-center" aria-hidden="true">
                                {i < items.length - 1 && <span className="absolute bottom-0 top-8 w-px bg-white/15" />}
                                {i > 0 && <span className="absolute top-0 h-6 w-px bg-white/15" />}
                                <span className={`relative mt-6 h-3 w-3 rounded-full ${i === 0 ? 'bg-sun-400 ring-4 ring-sun-400/15' : 'bg-gray-500'}`} />
                            </div>
                            <Link href={a.url} className={`flex min-w-0 flex-1 items-center gap-3 py-3 ${i ? 'border-t border-white/[0.06]' : ''}`}>
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-night-700"><Icon name={a.icon} className={`h-6 w-6 ${i === 0 ? TINT.gold : TINT.light}`} /></span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-[15px] font-semibold text-white">{a.title}</span>
                                    {a.sub && <span className="block truncate text-[13px] text-gray-400">{a.sub}</span>}
                                </span>
                                {a.when && <span className="shrink-0 self-start pt-1 text-[12px] text-gray-400">{a.when}</span>}
                            </Link>
                        </li>
                    ))}
                </ol>
            ) : <p className="mt-3 rounded-2xl bg-night-800 px-4 py-5 text-center text-sm text-gray-400 ring-1 ring-white/[0.06]">Nothing yet. New alerts and updates will show here.</p>}
        </section>
    );
}

function List({ title, more, children }) {
    return (
        <section className="mt-8">
            <Heading title={title} more={more} />
            <div className="mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-night-800 ring-1 ring-white/[0.06]">{children}</div>
        </section>
    );
}

function Item({ href, lead, title, meta, right }) {
    return (
        <Link href={href} className="flex min-h-[3.9rem] items-center gap-3 px-3.5 py-3 active:bg-white/[0.04]">
            {lead}
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-white">{title}</div>
                {meta && <div className="mt-0.5 truncate text-[13px] text-gray-400">{meta}</div>}
            </div>
            {right ?? <Icon name="chevron" className="h-4 w-4 shrink-0 text-gray-500" />}
        </Link>
    );
}

const Lead = ({ icon, tint = 'light' }) => <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-night-700"><Icon name={icon} className={`h-5 w-5 ${TINT[tint]}`} /></span>;

function DateLead({ iso }) {
    if (!iso) return <Lead icon="calendar" tint="sky" />;
    const d = toDate(iso);
    return (
        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-night-700 leading-none">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-sun-400">{WEEKDAY[d.getDay()]}</span>
            <span className="mt-0.5 text-[17px] font-bold text-white">{d.getDate()}</span>
        </span>
    );
}

function Status({ status }) {
    const [tone, label] = STATUS[status] ?? ['gray', status];
    const dot = { emerald: 'bg-emerald-400', amber: 'bg-sun-400', sky: 'bg-sky-400', rose: 'bg-rose-400' }[tone] ?? 'bg-gray-500';
    return <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-gray-300"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}</span>;
}

function Meetings({ meetings, more }) {
    if (!meetings?.length) return null;
    return (
        <List title="Coming up" more={more}>
            {meetings.map((m, i) => <Item key={i} href={m.url} lead={<DateLead iso={m.date} />} title={m.group} meta={`${['Today', 'Tomorrow'].includes(m.day) ? `${m.day} · ` : ''}${m.title} · ${m.time}${m.venue ? ` · ${m.venue}` : ''}`} />)}
        </List>
    );
}

function Dues({ dues }) {
    return (dues ?? []).map((d) => <Attention key={d.id} href={d.href} icon="wallet" title="Payment due" sub={d.text} action="Pay" />);
}

/** Alerts if there are any, otherwise the latest news, so the timeline is never empty for no reason. */
const timeline = (p) => (p.activity?.length ? p.activity : (p.news ?? []).map((n) => ({ title: n.title, sub: n.meta, url: `/announcements/${n.id}`, when: '', icon: 'megaphone' })));
const timelineMore = (p) => ({ href: p.activity?.length ? '/notifications' : '/announcements', label: 'View all' });

/* ---------- Next-up helpers ---------- */

function fromSession(n) {
    if (!n) return null;
    const cut = n.when.lastIndexOf(', ');
    return { href: `/programmes/${n.id}`, title: n.programme ?? n.title, sub: n.session, day: cut > 0 ? n.when.slice(0, cut) : n.when, time: cut > 0 ? n.when.slice(cut + 2) : null, where: n.where, date: n.date };
}
const fromMeeting = (m) => m && { href: m.url, title: m.group, sub: m.title, day: m.day, time: m.time, where: m.venue, date: m.date };

/** The earliest of the next programme session and the next group meeting. */
function pickNext(next, meetings = []) {
    const s = fromSession(next), m = fromMeeting(meetings[0]);
    if (s && m) return (m.date && s.date && m.date < s.date) ? [m, meetings.slice(1)] : [s, meetings];
    return s ? [s, meetings] : m ? [m, meetings.slice(1)] : [null, meetings];
}

/* ---------- Roles ---------- */

function StudentHome({ p }) {
    const c = p.counts ?? {};
    const [up, rest] = pickNext(p.next, p.meetings);
    return (
        <>
            <Numbers items={[[c.programmes, 'Programmes', '/programmes?scope=mine', 'grid', 'blue'], [c.groups, 'Groups', '/my-groups', 'users', 'violet'], [c.requests, 'Requests', '/requests', 'chat', 'pink'], [c.unread, 'Alerts', '/notifications', 'bell', 'gold']]} />
            <Dues dues={p.dues} />
            {up ? <UpNext item={up} /> : <Attention href="/programmes" title="Nothing scheduled yet" sub="Join a programme or a club and your next class shows here." />}
            <QuickActions items={[['Programmes', '/programmes', 'grid'], ['Clubs', '/groups', 'users', 'violet'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Get help', '/requests/new', 'chat'], ['News', '/announcements', 'megaphone']]} />
            <Meetings meetings={rest} more={{ href: '/my-groups', label: 'My groups' }} />
            {p.programmes.length > 0 && (
                <List title="My programmes" more={{ href: '/programmes?scope=mine', label: 'See all' }}>
                    {p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" tint="blue" />} title={r.title} meta={r.meta} right={<Status status={r.status} />} />)}
                </List>
            )}
            <Activity items={timeline(p)} more={timelineMore(p)} />
        </>
    );
}

function LeaderHome({ p }) {
    const c = p.counts;
    return (
        <>
            <Numbers items={[[c.groups, 'Groups', '/my-groups', 'users', 'violet'], [c.programmes, 'Programmes', '/programmes?scope=mine', 'grid', 'blue'], [c.proposals_pending, 'In review', '/proposals', 'file', 'gold'], [c.join_requests, 'Join requests', '/my-groups', 'chat', 'pink']]} />
            {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
            <Dues dues={p.dues} />
            <Attention href="/my-groups" title="Needs your attention" sub={c.join_requests ? `${plural(c.join_requests, 'join request')} waiting for a decision.` : 'No join requests waiting.'} />
            <QuickActions more={{ href: '/my-groups', label: 'See all' }} items={[
                ['My groups', '/my-groups', 'users', 'light', c.join_requests], ['New programme', '/programmes/create', 'plus', 'violet'], ['Announce', '/announcements/create', 'megaphone'], ['Proposals', '/proposals', 'file', 'sky'],
                p.canStartClub && ['Start a club', '/clubs/new', 'flag', 'gold'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Get help', '/requests/new', 'chat'],
            ]} />
            <Meetings meetings={p.meetings} />
            {p.programmes.length > 0 && (
                <List title="Our programmes" more={{ href: '/programmes?scope=mine', label: 'See all' }}>
                    {p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" tint="blue" />} title={r.title} right={<Status status={r.status} />} />)}
                </List>
            )}
            <Activity items={timeline(p)} more={timelineMore(p)} />
        </>
    );
}

function CoordinatorHome({ p }) {
    const up = fromSession(p.next);
    return (
        <>
            <Numbers items={[[p.counts.programmes, 'Programmes', '/programmes', 'grid', 'blue'], [p.counts.participants, 'Participants', '/programmes', 'users', 'violet']]} />
            {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
            {up ? <UpNext item={up} /> : <Attention href="/programmes" title="Nothing scheduled yet" sub="Sessions for the programmes you coordinate will show here." />}
            <QuickActions items={[['Programmes', '/programmes', 'grid'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Announce', '/announcements/create', 'megaphone'], ['New programme', '/programmes/create', 'plus', 'violet'], ['Groups', '/groups', 'users']]} />
            {p.programmes.length > 0 && (
                <List title="Assigned programmes" more={{ href: '/programmes', label: 'See all' }}>
                    {p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" tint="blue" />} title={r.title} meta={plural(r.taken, 'participant')} right={<Status status={r.status} />} />)}
                </List>
            )}
            <Activity items={timeline(p)} more={timelineMore(p)} />
        </>
    );
}

function AdminHome({ p }) {
    const c = p.counts;
    const parts = [c.pending_proposals && plural(c.pending_proposals, 'proposal'), c.open_requests && plural(c.open_requests, 'request'), c.pending_groups && `${plural(c.pending_groups, 'club')} to approve`].filter(Boolean);
    const href = c.pending_proposals ? '/proposals' : c.open_requests ? '/requests' : c.pending_groups ? '/admin/groups' : '/requests';
    return (
        <>
            <Numbers items={[[c.students, 'Students', '/admin/users', 'users', 'violet'], [c.programmes, 'Programmes', '/programmes', 'grid', 'blue'], [c.pending_proposals, 'Proposals', '/proposals', 'file', 'gold'], [c.open_requests, 'Requests', '/requests', 'chat', 'pink']]} />
            <Attention href={href} title="Needs your attention" sub={parts.length ? `${parts.join(' · ')} waiting.` : 'No pending proposals or requests.'} />
            {p.proposals.length + p.requests.length > 0 && (
                <div className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-night-800 ring-1 ring-white/[0.06]">
                    {p.proposals.map((x) => <Item key={`p${x.id}`} href={`/proposals/${x.id}`} lead={<Lead icon="file" tint="gold" />} title={x.title} meta={`Proposal · ${x.meta}`} />)}
                    {p.requests.map((x) => <Item key={`r${x.id}`} href={`/requests/${x.id}`} lead={<Lead icon="chat" tint="pink" />} title={x.title} meta={x.meta} />)}
                </div>
            )}
            <QuickActions more={{ href: '/admin', label: 'See all' }} items={[['Clubs', '/admin/groups', 'users', 'light', c.pending_groups], ['New programme', '/programmes/create', 'plus', 'violet'], ['Announce', '/announcements/create', 'megaphone'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Admin', '/admin', 'gear']]} />
            <Activity items={p.activity ?? []} more={{ href: '/admin/audit', label: 'View all' }} />
        </>
    );
}

export default function Dashboard(props) {
    useDarkChrome();
    return (
        <div className="relative overflow-hidden">
            <Head title="Home" />
            <div className="pointer-events-none absolute -right-48 top-28 h-[26rem] w-[26rem] rounded-full bg-white/[0.025]" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))]">
                <Top role={props.role} />
                <div className="mt-5 empty:hidden"><Flash dark /><InstallBanner dark /><AlertsBanner dark /></div>
                {props.role === 'student' && <StudentHome p={props} />}
                {props.role === 'leader' && <LeaderHome p={props} />}
                {props.role === 'coordinator' && <CoordinatorHome p={props} />}
                {props.role === 'admin' && <AdminHome p={props} />}
            </div>
        </div>
    );
}

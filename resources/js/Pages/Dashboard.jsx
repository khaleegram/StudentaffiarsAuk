import { Head, Link, usePage } from '@inertiajs/react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import { Icon, STATUS } from '../Components/ui';

/*
 * Home screen. One direction for every role:
 * a deep AUK-green header holding the one thing that matters most right now,
 * a floating row of actions, then calm white lists on ivory.
 * Green is the only accent; gold is kept for highlights.
 */

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs' };
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };

/* ---------- Header ---------- */

function Hero({ children }) {
    const { auth, unreadNotifications } = usePage().props;
    const name = (auth.user?.name || '').trim();
    const first = name.split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <header className="hero-green relative overflow-hidden rounded-b-[2rem] text-white">
            <div className="star-lattice pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-gold-300/10 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl px-4 pb-14 pt-[max(0.9rem,env(safe-area-inset-top))]">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-sm"><img src="/images/logo-128.png" alt="Al-Qalam University" className="h-full w-full object-contain" /></span>
                    <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold-200/90">Al-Qalam University</div>
                        <div className="truncate text-[15px] font-bold">Student Affairs</div>
                    </div>
                    <Link href="/notifications" aria-label={unreadNotifications ? `Alerts, ${unreadNotifications} unread` : 'Alerts'} className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/15 active:bg-white/20">
                        <Icon name="bell" className="h-5 w-5" />
                        {unreadNotifications > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-gold-300 ring-2 ring-brand-800" />}
                    </Link>
                    <Link href="/profile" aria-label="My profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-300 text-[15px] font-bold text-brand-950 active:bg-gold-400">{(first[0] || '?').toUpperCase()}</Link>
                </div>

                <div className="mt-6">
                    <p className="text-sm text-white/70">{hello},</p>
                    <h1 className="text-[1.8rem] font-bold leading-tight tracking-tight">{first}</h1>
                    <p className="mt-1 text-[13px] text-white/60">{date} · {ROLE[auth.user?.role]}</p>
                </div>

                {children && <div className="mt-5 space-y-3">{children}</div>}
            </div>
        </header>
    );
}

const Eyebrow = ({ children, className = '' }) => <div className={`text-[11px] font-bold uppercase tracking-[0.14em] ${className}`}>{children}</div>;

/** The single most useful next thing, inside the green header. */
function UpNext({ item, emptyHint, emptyHref, emptyLabel }) {
    if (!item) {
        return (
            <div className="rounded-2xl bg-white/[0.08] p-4 ring-1 ring-inset ring-white/15">
                <Eyebrow className="text-gold-200">Up next</Eyebrow>
                <div className="mt-1.5 text-lg font-bold">Nothing scheduled yet</div>
                <p className="mt-0.5 text-sm text-white/70">{emptyHint}</p>
                {emptyHref && <Link href={emptyHref} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gold-300 px-4 text-sm font-bold text-brand-950 active:bg-gold-400">{emptyLabel}<Icon name="arrow" className="h-4 w-4" /></Link>}
            </div>
        );
    }
    return (
        <Link href={item.href} className="block rounded-2xl bg-white/[0.08] p-4 ring-1 ring-inset ring-white/15 transition-colors active:bg-white/[0.14]">
            <div className="flex items-center justify-between gap-2">
                <Eyebrow className="text-gold-200">Up next</Eyebrow>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white/90">{item.day}</span>
            </div>
            <div className="mt-2 text-[1.15rem] font-bold leading-snug">{item.title}</div>
            {item.sub && <div className="text-sm text-white/70">{item.sub}</div>}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/85">
                {item.time && <span className="flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4 text-gold-200" />{item.time}</span>}
                {item.where && <span className="flex items-center gap-1.5"><Icon name="pin" className="h-4 w-4 text-gold-200" />{item.where}</span>}
            </div>
        </Link>
    );
}

/** On a meeting day: the call to take attendance. */
function AttendanceCall({ a }) {
    return (
        <Link href={a.url} className="flex items-center gap-3 rounded-2xl bg-gold-300 p-3.5 text-brand-950 shadow-lg shadow-black/10 active:bg-gold-400">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-950/10"><Icon name="check" /></span>
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-brand-900/70">Today · {a.when}</span>
                <span className="block truncate text-base font-bold">Take attendance: {a.group}</span>
                {a.taken > 0 && <span className="block text-xs font-semibold text-brand-900/70">{a.taken} marked so far</span>}
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0" />
        </Link>
    );
}

/** A row of key numbers inside the header; each one opens its list. */
function Numbers({ items }) {
    const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[items.length];
    return (
        <div className={`grid ${cols} rounded-2xl bg-white/[0.07] py-3 ring-1 ring-inset ring-white/10`}>
            {items.map(([n, label, href], i) => (
                <Link key={label} href={href} className={`px-1.5 text-center ${i ? 'border-l border-white/10' : ''}`}>
                    <div className="text-[1.6rem] font-bold leading-none tabular-nums">{n ?? 0}</div>
                    <div className="mt-1.5 text-[11px] font-medium leading-tight text-white/65">{label}</div>
                </Link>
            ))}
        </div>
    );
}

/* ---------- Body ---------- */

/** Floating card of shortcuts that overlaps the bottom of the header. */
function Actions({ items }) {
    return (
        <div className="float-shadow relative -mt-10 rounded-[1.4rem] bg-white p-1.5">
            <div className="grid grid-cols-4">
                {items.filter(Boolean).map(([label, href, icon, badge]) => (
                    <Link key={label} href={href} className="flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 active:bg-brand-50">
                        <span className="relative flex h-11 w-11 items-center justify-center rounded-[0.9rem] bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
                            <Icon name={icon} className="h-[22px] w-[22px]" />
                            {badge > 0 && <span className="absolute -right-1.5 -top-1.5 min-w-[1.15rem] rounded-full bg-gold-500 px-1 text-center text-[10px] font-bold leading-[1.15rem] text-white ring-2 ring-white">{badge > 9 ? '9+' : badge}</span>}
                        </span>
                        <span className="text-center text-[12px] font-semibold leading-tight text-ink">{label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function Body({ actions, children }) {
    return (
        <div className="mx-auto max-w-2xl px-4">
            <Actions items={actions} />
            <div className="mt-3"><InstallBanner /><AlertsBanner /><Flash /></div>
            {children}
        </div>
    );
}

function Block({ title, more, children }) {
    return (
        <section className="mt-6">
            <div className="mb-2.5 flex items-baseline justify-between px-1">
                <h2 className="text-[1.05rem] font-bold tracking-tight text-ink">{title}</h2>
                {more && <Link href={more.href} className="text-[13px] font-semibold text-brand-700">{more.label ?? 'See all'}</Link>}
            </div>
            {children}
        </section>
    );
}

const Sheet = ({ children }) => <div className="card-shadow divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.03]">{children}</div>;

function Item({ href, lead, title, meta, right }) {
    return (
        <Link href={href} className="flex min-h-[3.9rem] items-center gap-3 px-3.5 py-3 active:bg-gray-50">
            {lead}
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-ink">{title}</div>
                {meta && <div className="mt-0.5 truncate text-[13px] text-gray-500">{meta}</div>}
            </div>
            {right ?? <Icon name="chevron" className="h-4 w-4 shrink-0 text-gray-300" />}
        </Link>
    );
}

const Lead = ({ icon }) => <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon name={icon} className="h-5 w-5" /></span>;

function DateLead({ iso }) {
    if (!iso) return <Lead icon="calendar" />;
    const d = toDate(iso);
    return (
        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 leading-none ring-1 ring-inset ring-brand-100">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-brand-600">{WEEKDAY[d.getDay()]}</span>
            <span className="mt-0.5 text-[17px] font-bold text-brand-800">{d.getDate()}</span>
        </span>
    );
}

function Status({ status }) {
    const [tone, label] = STATUS[status] ?? ['gray', status];
    const dot = { emerald: 'bg-emerald-500', amber: 'bg-amber-500', sky: 'bg-sky-500', rose: 'bg-rose-500' }[tone] ?? 'bg-gray-400';
    return <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-gray-600"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}</span>;
}

function Quiet({ icon, title, hint, action }) {
    return (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white/50 px-4 py-6 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon name={icon} className="h-5 w-5" /></span>
            <div className="mt-2.5 font-semibold text-ink">{title}</div>
            {hint && <p className="mx-auto mt-1 max-w-xs text-sm text-gray-500">{hint}</p>}
            {action && <Link href={action.href} className="mt-3 inline-flex min-h-10 items-center rounded-full bg-brand-700 px-4 text-sm font-bold text-white active:bg-brand-800">{action.label}</Link>}
        </div>
    );
}

function Dues({ dues }) {
    if (!dues?.length) return null;
    return (
        <div className="space-y-2.5">
            {dues.map((d) => (
                <Link key={d.id} href={d.href} className="card-shadow flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-gold-200">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-700"><Icon name="wallet" className="h-5 w-5" /></span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">Payment due</span>
                        <span className="block text-[15px] font-semibold leading-snug text-ink">{d.text}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-brand-700 px-4 py-2 text-sm font-bold text-white">Pay</span>
                </Link>
            ))}
        </div>
    );
}

function Meetings({ meetings, more }) {
    if (!meetings?.length) return null;
    return (
        <Block title="Coming up" more={more}>
            <Sheet>{meetings.map((m, i) => <Item key={i} href={m.url} lead={<DateLead iso={m.date} />} title={m.group} meta={`${['Today', 'Tomorrow'].includes(m.day) ? `${m.day} · ` : ''}${m.title} · ${m.time}${m.venue ? ` · ${m.venue}` : ''}`} />)}</Sheet>
        </Block>
    );
}

function News({ news }) {
    return (
        <Block title="Latest news" more={news.length ? { href: '/announcements' } : null}>
            {news.length
                ? <Sheet>{news.map((a) => <Item key={a.id} href={`/announcements/${a.id}`} lead={<Lead icon="megaphone" />} title={a.title} meta={a.meta} />)}</Sheet>
                : <Quiet icon="megaphone" title="No news yet" hint="Announcements from Student Affairs will show up here." />}
        </Block>
    );
}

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
    const [up, rest] = pickNext(p.next, p.meetings);
    return (
        <>
            <Hero><UpNext item={up} emptyHint="Join a programme or a club and your next class shows here." emptyHref="/programmes" emptyLabel="Browse programmes" /></Hero>
            <Body actions={[['Programmes', '/programmes', 'grid'], ['Clubs', '/groups', 'users'], ['Schedule', '/schedule', 'calendar'], ['Get help', '/requests/new', 'chat']]}>
                <Dues dues={p.dues} />
                <Meetings meetings={rest} more={{ href: '/my-groups', label: 'My groups' }} />
                <Block title="My programmes" more={p.programmes.length ? { href: '/programmes?scope=mine' } : null}>
                    {p.programmes.length
                        ? <Sheet>{p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" />} title={r.title} meta={r.meta} right={<Status status={r.status} />} />)}</Sheet>
                        : <Quiet icon="grid" title="You haven't joined anything yet" hint="Classes, events and trainings open to you are listed under Programmes." action={{ href: '/programmes', label: 'Browse programmes' }} />}
                </Block>
                {!p.groups && (
                    <Block title="Clubs and associations">
                        <Link href="/groups" className="card-shadow flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-black/[0.03] active:bg-gray-50">
                            <Lead icon="users" />
                            <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-ink">Find your people</span><span className="block text-[13px] text-gray-500">Join a club or association that fits you</span></span>
                            <Icon name="chevron" className="h-4 w-4 shrink-0 text-gray-300" />
                        </Link>
                    </Block>
                )}
                <News news={p.news} />
            </Body>
        </>
    );
}

function LeaderHome({ p }) {
    const c = p.counts;
    return (
        <>
            <Hero>
                {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
                <Numbers items={[[c.groups, 'Groups I lead', '/my-groups'], [c.join_requests, 'Join requests', '/my-groups'], [c.programmes, 'Programmes', '/programmes?scope=mine'], [c.proposals_pending, 'In review', '/proposals']]} />
            </Hero>
            <Body actions={[
                ['My groups', '/my-groups', 'users', c.join_requests], ['New programme', '/programmes/create', 'plus'], ['Announce', '/announcements/create', 'megaphone'], ['Proposals', '/proposals', 'file'],
                ...(p.canStartClub ? [['Start a club', '/clubs/new', 'flag'], ['Find groups', '/groups', 'search'], ['Schedule', '/schedule', 'calendar'], ['Get help', '/requests/new', 'chat']] : []),
            ]}>
                <Dues dues={p.dues} />
                <Meetings meetings={p.meetings} />
                <Block title="Our programmes" more={p.programmes.length ? { href: '/programmes?scope=mine' } : null}>
                    {p.programmes.length
                        ? <Sheet>{p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" />} title={r.title} right={<Status status={r.status} />} />)}</Sheet>
                        : <Quiet icon="grid" title="No programmes yet" hint="Create one, or send a proposal to Student Affairs." action={{ href: '/programmes/create', label: 'New programme' }} />}
                </Block>
                <News news={p.news} />
            </Body>
        </>
    );
}

function CoordinatorHome({ p }) {
    return (
        <>
            <Hero>
                {p.attendanceToday?.length ? p.attendanceToday.map((a, i) => <AttendanceCall key={i} a={a} />) : <UpNext item={fromSession(p.next)} emptyHint="Sessions for the programmes you coordinate will show here." />}
                <Numbers items={[[p.counts.programmes, 'Programmes', '/programmes'], [p.counts.participants, 'Participants', '/programmes']]} />
            </Hero>
            <Body actions={[['Programmes', '/programmes', 'grid'], ['Schedule', '/schedule', 'calendar'], ['Announce', '/announcements/create', 'megaphone'], ['New programme', '/programmes/create', 'plus']]}>
                <Block title="Assigned programmes" more={p.programmes.length ? { href: '/programmes' } : null}>
                    {p.programmes.length
                        ? <Sheet>{p.programmes.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" />} title={r.title} meta={`${r.taken} participant${r.taken === 1 ? '' : 's'}`} right={<Status status={r.status} />} />)}</Sheet>
                        : <Quiet icon="grid" title="No programmes assigned" hint="Student Affairs will assign programmes to you." />}
                </Block>
                <News news={p.news} />
            </Body>
        </>
    );
}

function AdminHome({ p }) {
    const c = p.counts;
    const waiting = p.proposals.length + p.requests.length;
    return (
        <>
            <Hero>
                <Numbers items={[[c.students, 'Students', '/admin/users'], [c.programmes, 'Programmes', '/programmes'], [c.open_requests, 'Requests', '/requests'], [c.pending_proposals, 'Proposals', '/proposals']]} />
            </Hero>
            <Body actions={[
                ['Clubs', '/admin/groups', 'users', c.pending_groups], ['New programme', '/programmes/create', 'plus'], ['Announce', '/announcements/create', 'megaphone'], ['People', '/admin/users', 'user'],
                ['Invite', '/admin/invitations', 'mail'], ['Coordinators', '/admin/coordinators', 'shield'], ['Reports', '/admin/reports', 'chart'], ['Activity', '/admin/audit', 'file'],
            ]}>
                <Block title="Needs your attention">
                    {waiting
                        ? <Sheet>
                            {p.proposals.map((x) => <Item key={`p${x.id}`} href={`/proposals/${x.id}`} lead={<Lead icon="file" />} title={x.title} meta={`Proposal · ${x.meta}`} />)}
                            {p.requests.map((x) => <Item key={`r${x.id}`} href={`/requests/${x.id}`} lead={<Lead icon="chat" />} title={x.title} meta={x.meta} />)}
                        </Sheet>
                        : <Quiet icon="check" title="All caught up" hint="No proposals or requests are waiting." />}
                </Block>
                <News news={p.news} />
            </Body>
        </>
    );
}

export default function Dashboard(props) {
    return (
        <>
            <Head title="Home" />
            {props.role === 'student' && <StudentHome p={props} />}
            {props.role === 'leader' && <LeaderHome p={props} />}
            {props.role === 'coordinator' && <CoordinatorHome p={props} />}
            {props.role === 'admin' && <AdminHome p={props} />}
        </>
    );
}

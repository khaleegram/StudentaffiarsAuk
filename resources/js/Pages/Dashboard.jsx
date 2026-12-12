import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import Glyph from '../Components/Glyph';
import { STATUS } from '../Components/ui';

/*
 * Home screen. Refined dark: neutral blacks, hairline borders, small radii,
 * Inter, thin icons, white primary buttons, and a muted champagne accent used
 * only for small details. One member card is the focal point; everything else
 * is quiet lists. Phones get one column; laptops get a side column.
 */

const TAG = { student: 'Student', leader: 'Student leader', coordinator: 'Coordinator', admin: 'Student Affairs' };
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const initials = (name = '') => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

/** Dark status bar and page background while home is open. */
function useDarkChrome() {
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const prev = meta?.content;
        const { documentElement: html, body } = document;
        if (meta) meta.content = '#09090b';
        html.style.background = body.style.background = '#09090b';
        html.style.colorScheme = 'dark';
        return () => {
            if (meta && prev) meta.content = prev;
            html.style.background = body.style.background = html.style.colorScheme = '';
        };
    }, []);
}

/* ---------- Building blocks ---------- */

const Label = ({ children, right }) => (
    <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{children}</h2>
        {right}
    </div>
);
const More = ({ href, children = 'View all' }) => <Link href={href} className="text-[13px] font-medium text-zinc-400 hover:text-white">{children}</Link>;

function Section({ label, more, children, className = '' }) {
    return (
        <section className={`mt-9 ${className}`}>
            <Label right={more && <More href={more.href}>{more.label}</More>}>{label}</Label>
            <div className="panel mt-2.5 divide-y divide-white/[0.06] overflow-hidden rounded-xl">{children}</div>
        </section>
    );
}

function Row({ href, lead, title, meta, right, wrap }) {
    return (
        <Link href={href} className="flex min-h-[3.75rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-white/[0.025] active:bg-white/[0.04]">
            {lead}
            <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-medium text-zinc-100">{title}</div>
                {meta && <div className={`mt-0.5 text-[12.5px] text-zinc-500 ${wrap ? 'line-clamp-2' : 'truncate'}`}>{meta}</div>}
            </div>
            {right ?? <Glyph name="chevron" weight="regular" className="h-4 w-4 shrink-0 text-zinc-600" />}
        </Link>
    );
}

const IconLead = ({ icon }) => <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300"><Glyph name={icon} weight="regular" className="h-[17px] w-[17px]" /></span>;

function DateLead({ iso }) {
    const d = toDate(iso);
    return (
        <span className="w-9 shrink-0 text-center leading-none">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-champ-400">{WEEKDAY[d.getDay()]}</span>
            <span className="mt-1 block text-[19px] font-semibold tabular-nums text-white">{d.getDate()}</span>
        </span>
    );
}

function Status({ status }) {
    const [tone, label] = STATUS[status] ?? ['gray', status];
    const dot = { emerald: 'bg-emerald-400', amber: 'bg-champ-400', sky: 'bg-sky-400', rose: 'bg-rose-400' }[tone] ?? 'bg-zinc-500';
    return <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-zinc-400"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{label}</span>;
}

/* ---------- Top ---------- */

function Header() {
    const { auth, unreadNotifications } = usePage().props;
    return (
        <header className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white p-[2px]"><img src="/images/logo-128.png" alt="Al-Qalam University" className="h-full w-full object-contain" /></span>
            <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-zinc-200">Student Affairs<span className="hidden text-zinc-500 lg:inline"> · Al-Qalam University, Katsina</span></span>
            <Link href="/notifications" aria-label={unreadNotifications ? `Alerts, ${unreadNotifications} unread` : 'Alerts'} className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:text-white">
                <Glyph name="bell" weight="regular" className="h-[18px] w-[18px]" />
                {unreadNotifications > 0 && <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-champ-400" />}
            </Link>
            <Link href="/profile" aria-label="My profile" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-[12.5px] font-semibold text-zinc-100 ring-1 ring-white/10">{initials(auth.user?.name)}</Link>
        </header>
    );
}

function Greeting() {
    const { auth } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    return (
        <div className="mt-9">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{date}</p>
            <h1 className="mt-1.5 text-[27px] font-semibold tracking-[-0.025em] text-white">{hello}, {first}</h1>
        </div>
    );
}

/** Wallet-pass style card: who you are at the university. */
function MemberCard({ tag, name, sub, mono }) {
    return (
        <div className="member-card relative mt-6 overflow-hidden rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white p-[3px]"><img src="/images/logo-128.png" alt="" className="h-full w-full object-contain" /></span>
                    <span className="min-w-0 leading-tight">
                        <span className="block truncate text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-300">Al-Qalam University</span>
                        <span className="block text-[11px] text-zinc-500">Katsina</span>
                    </span>
                </span>
                <span className="shrink-0 whitespace-nowrap pt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-champ-400">{tag}</span>
            </div>
            <div className="mt-9 truncate text-[19px] font-medium tracking-[-0.01em] text-white">{name}</div>
            {mono ? <div className="mt-1 font-mono text-[12.5px] tracking-[0.1em] text-zinc-400">{mono}</div> : sub && <div className="mt-1 truncate text-[12.5px] text-zinc-400">{sub}</div>}
            <div className="absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-champ-400/50 to-transparent" aria-hidden="true" />
        </div>
    );
}

/** Key numbers, label above value. 2 or 3 in a row; 4 become 2×2 on phones. stats: [value, label, href] */
function Stats({ items }) {
    const four = items.length === 4;
    const cols = four ? 'grid-cols-2 lg:grid-cols-4' : items.length === 3 ? 'grid-cols-3' : 'grid-cols-2';
    const edge = (i) => (four ? ['', 'border-l', 'border-t lg:border-t-0 lg:border-l', 'border-l border-t lg:border-t-0'][i] : i ? 'border-l' : '');
    return (
        <div className={`panel mt-3 grid ${cols} overflow-hidden rounded-xl`}>
            {items.map(([n, label, href], i) => (
                <Link key={label} href={href} className={`border-white/[0.07] px-4 py-3.5 transition-colors hover:bg-white/[0.025] ${edge(i)}`}>
                    <div className="truncate text-[12px] text-zinc-500">{label}</div>
                    <div className="mt-1 text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-white">{n ?? 0}</div>
                </Link>
            ))}
        </div>
    );
}

/** Things to do now. items: {href, icon, title, sub, action}. Hidden when empty. */
function Actions({ items }) {
    if (!items.length) return null;
    return (
        <Section label={<span className="flex items-center gap-2">Action required <span className="rounded-full bg-champ-400/15 px-1.5 py-px text-[10.5px] tracking-normal text-champ-300">{items.length}</span></span>}>
            {items.map((a, i) => (
                <Row key={i} href={a.href} lead={<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-champ-400/[0.12] text-champ-300"><Glyph name={a.icon} weight="regular" className="h-[17px] w-[17px]" /></span>}
                    title={a.title} meta={a.sub} wrap
                    right={a.action ? <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium text-black">{a.action}</span> : undefined} />
            ))}
        </Section>
    );
}

/** Calm shortcut tiles. items: [label, hint, href, icon, badge] */
function Shortcuts({ items }) {
    const list = items.filter(Boolean);
    const lg = list.length % 3 === 0 ? 'lg:grid-cols-3' : '';
    return (
        <section className="mt-9">
            <Label>Shortcuts</Label>
            <div className={`mt-2.5 grid grid-cols-2 gap-2.5 ${lg}`}>
                {list.map(([label, hint, href, icon, badge]) => (
                    <Link key={label} href={href} className="panel group flex flex-col items-start gap-3 rounded-xl p-3.5 transition-colors hover:border-white/15 active:bg-white/[0.03]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-200 group-hover:text-white"><Glyph name={icon} weight="regular" className="h-[18px] w-[18px]" /></span>
                        <span className="w-full min-w-0">
                            <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium text-zinc-100"><span className="truncate">{label}</span>{badge > 0 && <span className="rounded-full bg-champ-400/15 px-1.5 text-[10.5px] font-semibold text-champ-300">{badge}</span>}</span>
                            <span className="block truncate text-[12px] text-zinc-500">{hint}</span>
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** Next sessions and meetings, nearest first. */
function Upcoming({ items, more }) {
    if (!items.length) return null;
    return (
        <Section label="Coming up" more={more}>
            {items.map((u, i) => (
                <Row key={i} href={u.href} lead={u.date ? <DateLead iso={u.date} /> : <IconLead icon="calendar" />}
                    title={u.title} meta={[['Today', 'Tomorrow'].includes(u.day) ? u.day : null, u.sub, u.time, u.where].filter(Boolean).join(' · ')} />
            ))}
        </Section>
    );
}

function Programmes({ label, items, meta, more }) {
    if (!items?.length) return null;
    return (
        <Section label={label} more={more}>
            {items.map((r) => <Row key={r.id} href={`/programmes/${r.id}`} lead={<IconLead icon="grid" />} title={r.title} meta={meta(r)} right={<Status status={r.status} />} />)}
        </Section>
    );
}

function Activity({ items, more }) {
    if (!items.length) return null;
    return (
        <Section label="Recent activity" more={more}>
            {items.map((a, i) => <Row key={i} href={a.url} lead={<IconLead icon={a.icon} />} title={a.title} meta={a.sub} right={a.when ? <span className="shrink-0 self-start pt-0.5 text-[12px] text-zinc-500">{a.when}</span> : undefined} />)}
        </Section>
    );
}

/** Install and alerts prompts, at the end. */
const Setup = () => <div className="mt-9 empty:hidden"><InstallBanner dark /><AlertsBanner dark /></div>;

/** One column on phones; on laptops the side column sits on the right. */
function Columns({ main, side }) {
    const hasSide = side.some(Boolean);
    return (
        <div className={hasSide ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-12' : ''}>
            <div>{main}</div>
            {hasSide && <aside className="lg:sticky lg:top-8 lg:mt-6 lg:space-y-9 lg:[&>section]:mt-0">{side}</aside>}
        </div>
    );
}

/* ---------- Data helpers ---------- */

function fromSession(n) {
    if (!n) return null;
    const cut = n.when.lastIndexOf(', ');
    return { href: `/programmes/${n.id}`, title: n.programme ?? n.title, sub: n.session, day: cut > 0 ? n.when.slice(0, cut) : n.when, time: cut > 0 ? n.when.slice(cut + 2) : null, where: n.where, date: n.date };
}
const fromMeeting = (m) => ({ href: m.url, title: m.group, sub: m.title, day: m.day, time: m.time, where: m.venue, date: m.date });
const upcoming = (next, meetings = []) => [fromSession(next), ...meetings.map(fromMeeting)].filter(Boolean).sort((a, b) => (a.date ?? '9').localeCompare(b.date ?? '9'));

/** Alerts if there are any, otherwise the latest news. */
const feedOf = (p) => (p.activity?.length ? p.activity : (p.news ?? []).map((n) => ({ title: n.title, sub: n.meta, url: `/announcements/${n.id}`, when: '', icon: 'megaphone' })));
const feedMore = (p) => ({ href: p.activity?.length ? '/notifications' : '/announcements', label: 'View all' });
const dueActions = (dues) => (dues ?? []).map((d) => ({ href: d.href, icon: 'wallet', title: 'Payment due', sub: d.text, action: 'Pay' }));
const attendanceActions = (list) => (list ?? []).map((a) => ({ href: a.url, icon: 'attendance', title: `Take attendance · ${a.group}`, sub: `Today, ${a.when}${a.taken ? ` · ${a.taken} marked` : ''}`, action: 'Open' }));

/* ---------- Roles ---------- */

function StudentHome({ p }) {
    const c = p.counts ?? {};
    const feed = feedOf(p);
    const next = upcoming(p.next, p.meetings);
    return (
        <Columns
            main={<>
                <MemberCard tag="Student" name={p.me.name} mono={p.me.reg || 'Reg. no. not added yet'} />
                <Stats items={[[c.programmes, 'Programmes', '/programmes?scope=mine'], [c.groups, 'Groups', '/my-groups'], [c.requests, 'Open requests', '/requests']]} />
                <Actions items={dueActions(p.dues)} />
                <Shortcuts items={[['Programmes', 'Browse and join', '/programmes', 'grid'], ['Clubs', 'Find your people', '/groups', 'users'], ['Schedule', 'Your week', '/schedule', 'calendar'], ['Get help', 'Ask Student Affairs', '/requests/new', 'chat']]} />
                <Setup />
            </>}
            side={[
                next.length > 0 && <Upcoming key="u" items={next} more={{ href: '/schedule', label: 'Schedule' }} />,
                p.programmes.length > 0 && <Programmes key="p" label="My programmes" items={p.programmes} meta={(r) => r.meta} more={{ href: '/programmes?scope=mine', label: 'View all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={feedMore(p)} />,
            ]}
        />
    );
}

function LeaderHome({ p }) {
    const c = p.counts;
    const leads = p.me.leads ?? [];
    const feed = feedOf(p);
    const actions = [
        ...attendanceActions(p.attendanceToday),
        ...dueActions(p.dues),
        c.join_requests > 0 && { href: '/my-groups', icon: 'users', title: 'Join requests', sub: `${plural(c.join_requests, 'student')} waiting for your decision` },
        c.proposals_pending > 0 && { href: '/proposals', icon: 'file', title: 'Proposals in review', sub: `${plural(c.proposals_pending, 'proposal')} with Student Affairs` },
    ].filter(Boolean);
    const next = upcoming(null, p.meetings);
    return (
        <Columns
            main={<>
                <MemberCard tag="Student leader" name={p.me.name} sub={leads.length ? `${leads[0]}${leads.length > 1 ? ` and ${leads.length - 1} more` : ''}` : 'Student leader'} />
                <Stats items={[[c.groups, 'Groups', '/my-groups'], [c.programmes, 'Programmes', '/programmes?scope=mine'], [c.join_requests, 'Join requests', '/my-groups']]} />
                <Actions items={actions} />
                <Shortcuts items={[
                    ['My groups', 'Members and requests', '/my-groups', 'users', c.join_requests], ['New programme', 'Create a draft', '/programmes/create', 'plus'],
                    ['Announce', 'Message your members', '/announcements/create', 'megaphone'], ['Proposals', 'Track approvals', '/proposals', 'file'],
                    p.canStartClub && ['Start a club', 'Under your association', '/clubs/new', 'flag'], p.canStartClub && ['Schedule', 'Sessions and meetings', '/schedule', 'calendar'],
                ]} />
                <Setup />
            </>}
            side={[
                next.length > 0 && <Upcoming key="u" items={next} />,
                p.programmes.length > 0 && <Programmes key="p" label="Our programmes" items={p.programmes} meta={() => null} more={{ href: '/programmes?scope=mine', label: 'View all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={feedMore(p)} />,
            ]}
        />
    );
}

function CoordinatorHome({ p }) {
    const feed = feedOf(p);
    const next = upcoming(p.next, []);
    return (
        <Columns
            main={<>
                <MemberCard tag="Coordinator" name={p.me.name} sub="Programme coordinator" />
                <Stats items={[[p.counts.programmes, 'Programmes', '/programmes'], [p.counts.participants, 'Participants', '/programmes']]} />
                <Actions items={attendanceActions(p.attendanceToday)} />
                <Shortcuts items={[['Programmes', 'Your assigned list', '/programmes', 'grid'], ['Schedule', 'Upcoming sessions', '/schedule', 'calendar'], ['Announce', 'Message participants', '/announcements/create', 'megaphone'], ['New programme', 'Create a draft', '/programmes/create', 'plus']]} />
                <Setup />
            </>}
            side={[
                next.length > 0 && <Upcoming key="u" items={next} />,
                p.programmes.length > 0 && <Programmes key="p" label="Assigned programmes" items={p.programmes} meta={(r) => plural(r.taken, 'participant')} more={{ href: '/programmes', label: 'View all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={feedMore(p)} />,
            ]}
        />
    );
}

function AdminHome({ p }) {
    const c = p.counts;
    const feed = p.activity?.length ? p.activity : feedOf(p);
    const actions = [
        c.pending_groups > 0 && { href: '/admin/groups', icon: 'users', title: 'Clubs waiting for approval', sub: `${plural(c.pending_groups, 'club')} asked to be created` },
        ...p.proposals.map((x) => ({ href: `/proposals/${x.id}`, icon: 'file', title: x.title, sub: `Proposal · ${x.meta}`, action: 'Review' })),
        ...p.requests.map((x) => ({ href: `/requests/${x.id}`, icon: 'chat', title: x.title, sub: x.meta, action: 'Reply' })),
    ].filter(Boolean);
    return (
        <Columns
            main={<>
                <MemberCard tag="Administrator" name={p.me.name} sub="Student Affairs" />
                <Stats items={[[c.students, 'Students', '/admin/users'], [c.programmes, 'Programmes', '/programmes'], [c.pending_proposals, 'Proposals', '/proposals'], [c.open_requests, 'Open requests', '/requests']]} />
                <Actions items={actions} />
                <Shortcuts items={[['Announce', 'Message students', '/announcements/create', 'megaphone'], ['New programme', 'Create and publish', '/programmes/create', 'plus'], ['Clubs', 'Approve and manage', '/admin/groups', 'users', c.pending_groups], ['People', 'Accounts and roles', '/admin/users', 'user'], ['Invite', 'Send an account link', '/admin/invitations', 'mail'], ['Reports', 'Numbers and revenue', '/admin/reports', 'chart']]} />
                <Setup />
            </>}
            side={[feed.length > 0 && <Activity key="a" items={feed} more={p.activity?.length ? { href: '/admin/audit', label: 'View all' } : feedMore(p)} />]}
        />
    );
}

export default function Dashboard(props) {
    useDarkChrome();
    return (
        <div className="relative min-h-screen overflow-hidden">
            <Head title="Home" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(60%_50%_at_80%_0%,rgba(212,181,114,0.07),transparent_70%)]" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl px-5 pt-[max(1rem,env(safe-area-inset-top))] lg:max-w-6xl lg:px-10 lg:pt-8">
                <Header />
                <Greeting />
                <div className="mt-5 empty:hidden"><Flash dark /></div>
                {props.role === 'student' && <StudentHome p={props} />}
                {props.role === 'leader' && <LeaderHome p={props} />}
                {props.role === 'coordinator' && <CoordinatorHome p={props} />}
                {props.role === 'admin' && <AdminHome p={props} />}
            </div>
        </div>
    );
}

import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import Glyph from '../Components/Glyph';
import { STATUS } from '../Components/ui';

/*
 * Home screen, dark and gold.
 * One focal point: a gold-on-black card for the person (a digital student card for
 * students, an overview card for staff) holding their key numbers. Everything below
 * is calm: raised dark surfaces, white icons, gold only where something matters.
 * Phones get one column; laptops get a side panel.
 */

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Coordinator', admin: 'Student Affairs' };
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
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

function Greeting() {
    const { auth, unreadNotifications } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    return (
        <div className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
                <div className="text-[13px] text-gray-400">{hello} · {date}</div>
                <div className="truncate text-[1.45rem] font-bold leading-tight tracking-tight text-white">{first}</div>
            </div>
            <Link href="/notifications" aria-label={unreadNotifications ? `Alerts, ${unreadNotifications} unread` : 'Alerts'} className="surface relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-100 active:scale-95">
                <Glyph name="bell" weight="regular" className="h-[22px] w-[22px]" />
                {unreadNotifications > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-sun-400 ring-2 ring-night-900" />}
            </Link>
            <Link href="/profile" aria-label="My profile" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sun-300 to-sun-500 text-base font-bold text-night-950 shadow-[0_6px_18px_-6px_rgba(245,194,68,0.6)] active:scale-95">{(first[0] || '?').toUpperCase()}</Link>
        </div>
    );
}

/** The focal card. stats: [value, label, href] */
function HeroCard({ tag, name, line, mono, stats }) {
    const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[stats.length];
    return (
        <div className="gold-card relative mt-5 overflow-hidden rounded-[1.75rem] p-5">
            <div className="gold-lattice pointer-events-none absolute inset-0" aria-hidden="true" />
            <img src="/images/logo.png" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-14 h-56 w-56 opacity-[0.035] grayscale" />
            <div className="relative flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white p-[3px]"><img src="/images/logo-128.png" alt="Al-Qalam University" className="h-full w-full object-contain" /></span>
                    <span className="truncate text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sun-200/80">Al-Qalam University</span>
                </span>
                <span className="shrink-0 rounded-full bg-sun-400/[0.12] px-2.5 py-0.5 text-[11px] font-semibold text-sun-300 ring-1 ring-sun-400/30">{tag}</span>
            </div>
            <div className="relative mt-6">
                <div className="truncate text-[1.4rem] font-bold leading-tight text-white">{name}</div>
                {mono ? <div className="mt-1 font-mono text-[13px] tracking-[0.14em] text-white/60">{mono}</div> : line && <div className="mt-1 truncate text-[13px] text-white/60">{line}</div>}
            </div>
            <div className={`relative mt-5 grid ${cols} border-t border-white/10 pt-4`}>
                {stats.map(([n, label, href], i) => (
                    <Link key={label} href={href} className={`min-w-0 ${i ? `border-l border-white/10 ${stats.length > 3 ? 'pl-2' : 'pl-3'}` : ''}`}>
                        <div className="text-[1.35rem] font-bold leading-none tabular-nums text-white">{n ?? 0}</div>
                        <div className={`mt-1.5 truncate text-white/55 ${stats.length > 3 ? 'text-[11px]' : 'text-[11.5px]'}`}>{label}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

/* ---------- Cards ---------- */

/** Gold-edged card for something waiting. Only rendered when there is something. */
function Attention({ href, title, sub, icon = 'info', action }) {
    return (
        <Link href={href} className="mt-3 flex items-center gap-3.5 rounded-2xl border border-sun-400/25 bg-gradient-to-r from-sun-400/[0.13] to-sun-400/[0.03] p-3.5 active:scale-[0.99]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sun-400 text-night-950"><Glyph name={icon} weight="fill" className="h-[22px] w-[22px]" /></span>
            <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-white">{title}</span>
                {sub && <span className="block text-[13px] leading-snug text-gray-300/80">{sub}</span>}
            </span>
            {action ? <span className="shrink-0 rounded-full bg-sun-400 px-4 py-2 text-sm font-bold text-night-950">{action}</span> : <Glyph name="chevron" weight="bold" className="h-5 w-5 shrink-0 text-sun-300" />}
        </Link>
    );
}

/** Next class or meeting, with a calendar tile. */
function UpNext({ item }) {
    const d = item.date ? toDate(item.date) : null;
    const soon = ['Today', 'Tomorrow'].includes(item.day);
    return (
        <Link href={item.href} className="surface mt-3 flex items-center gap-4 rounded-2xl p-3.5 active:scale-[0.99]">
            {d && (
                <span className="flex h-[4.4rem] w-[3.9rem] shrink-0 flex-col items-center justify-center rounded-xl bg-night-950/60 ring-1 ring-white/[0.07]">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-sun-400">{WEEKDAY[d.getDay()]}</span>
                    <span className="text-[1.6rem] font-extrabold leading-none text-white">{d.getDate()}</span>
                    <span className="mt-0.5 text-[10.5px] text-gray-500">{MONTH[d.getMonth()]}</span>
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">{soon && <span className="h-1.5 w-1.5 rounded-full bg-sun-400" />}Up next{soon ? ` · ${item.day}` : ''}</span>
                <span className="mt-1 line-clamp-2 block text-[15.5px] font-semibold leading-snug text-white">{item.title}</span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-gray-400">
                    {item.time && <span className="flex items-center gap-1"><Glyph name="clock" weight="regular" className="h-3.5 w-3.5" />{item.time}</span>}
                    {item.where && <span className="flex items-center gap-1"><Glyph name="pin" weight="regular" className="h-3.5 w-3.5" />{item.where}</span>}
                </span>
            </span>
            <Glyph name="chevron" weight="bold" className="h-5 w-5 shrink-0 text-gray-500" />
        </Link>
    );
}

/** On a meeting day: solid gold call to take attendance. */
function AttendanceCall({ a }) {
    return (
        <Link href={a.url} className="mt-3 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-sun-300 to-sun-500 p-4 text-night-950 shadow-[0_14px_34px_-14px_rgba(245,194,68,0.65)] active:scale-[0.99]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-night-950/10"><Glyph name="attendance" weight="fill" className="h-6 w-6" /></span>
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-night-950/60">Today · {a.when}</span>
                <span className="block truncate text-base font-bold">Take attendance: {a.group}</span>
                {a.taken > 0 && <span className="block text-xs font-semibold text-night-950/60">{a.taken} marked so far</span>}
            </span>
            <Glyph name="chevron" weight="bold" className="h-5 w-5 shrink-0" />
        </Link>
    );
}

/* ---------- Sections ---------- */

function Heading({ title, more }) {
    return (
        <div className="flex items-baseline justify-between gap-3 px-0.5">
            <h2 className="text-[17px] font-semibold tracking-tight text-white">{title}</h2>
            {more && <Link href={more.href} className="shrink-0 text-[13px] font-semibold text-sun-400 hover:text-sun-300">{more.label}</Link>}
        </div>
    );
}

/** Round shortcuts. items: [label, href, icon, badge]. More than four scroll sideways on phones. */
function QuickActions({ items }) {
    const list = items.filter(Boolean);
    const fits = list.length <= 4;
    return (
        <section className="mt-7">
            <div className={fits ? 'grid grid-cols-4 gap-2' : '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden'}>
                {list.map(([label, href, icon, badge], i) => (
                    <Link key={label} href={href} className={`group flex flex-col items-center gap-2 ${fits ? '' : 'w-[4.75rem] shrink-0 lg:w-auto'}`}>
                        <span className={`relative flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-[1.15rem] transition group-active:scale-95 ${i === 0 ? 'bg-gradient-to-br from-sun-300 to-sun-500 text-night-950 shadow-[0_10px_24px_-10px_rgba(245,194,68,0.6)]' : 'surface text-gray-100'}`}>
                            <Glyph name={icon} weight={i === 0 ? 'fill' : 'duotone'} className="h-[26px] w-[26px]" />
                            {badge > 0 && <span className="absolute -right-1 -top-1 min-w-[1.25rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.25rem] text-white ring-2 ring-night-950">{badge > 9 ? '9+' : badge}</span>}
                        </span>
                        <span className="text-center text-[12px] font-medium leading-tight text-gray-300">{label}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function Section({ title, more, children }) {
    return (
        <section className="mt-7 lg:mt-0">
            <Heading title={title} more={more} />
            <div className="surface mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl">{children}</div>
        </section>
    );
}

function Item({ href, lead, title, meta, right }) {
    return (
        <Link href={href} className="flex min-h-[4rem] items-center gap-3 px-3.5 py-3 transition hover:bg-white/[0.03] active:bg-white/[0.05]">
            {lead}
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-white">{title}</div>
                {meta && <div className="mt-0.5 truncate text-[12.5px] text-gray-400">{meta}</div>}
            </div>
            {right ?? <Glyph name="chevron" weight="bold" className="h-4 w-4 shrink-0 text-gray-600" />}
        </Link>
    );
}

const Lead = ({ icon, gold }) => (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${gold ? 'bg-sun-400/[0.12] text-sun-400' : 'bg-white/[0.06] text-gray-200'}`}><Glyph name={icon} className="h-[22px] w-[22px]" /></span>
);

function DateLead({ iso }) {
    if (!iso) return <Lead icon="calendar" />;
    const d = toDate(iso);
    return (
        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-white/[0.06] leading-none">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-sun-400">{WEEKDAY[d.getDay()]}</span>
            <span className="mt-0.5 text-[17px] font-bold text-white">{d.getDate()}</span>
        </span>
    );
}

function Status({ status }) {
    const [tone, label] = STATUS[status] ?? ['gray', status];
    const pill = { emerald: 'bg-[#5fd39a]/[0.12] text-[#7ee0ad]', amber: 'bg-sun-400/[0.12] text-sun-300', sky: 'bg-[#7cc7f5]/[0.12] text-[#9fd5f7]', rose: 'bg-rose-400/[0.12] text-rose-300' }[tone] ?? 'bg-white/[0.06] text-gray-300';
    return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${pill}`}>{label}</span>;
}

function Meetings({ meetings, more }) {
    if (!meetings?.length) return null;
    return (
        <Section title="Coming up" more={more}>
            {meetings.map((m, i) => <Item key={i} href={m.url} lead={<DateLead iso={m.date} />} title={m.group} meta={`${['Today', 'Tomorrow'].includes(m.day) ? `${m.day} · ` : ''}${m.title} · ${m.time}${m.venue ? ` · ${m.venue}` : ''}`} />)}
        </Section>
    );
}

function Programmes({ title, items, meta, more }) {
    if (!items?.length) return null;
    return (
        <Section title={title} more={more}>
            {items.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" />} title={r.title} meta={meta(r)} right={<Status status={r.status} />} />)}
        </Section>
    );
}

/** Timeline of recent things. items: {title, sub, url, when, icon}. Hidden when empty. */
function Activity({ items, more }) {
    if (!items.length) return null;
    return (
        <section className="mt-7 lg:mt-0">
            <Heading title="Recent activity" more={more} />
            <ol className="surface mt-3 rounded-2xl px-3.5 py-1">
                {items.map((a, i) => (
                    <li key={i} className="relative flex gap-3">
                        <div className="relative flex w-3 shrink-0 justify-center" aria-hidden="true">
                            {i > 0 && <span className="absolute top-0 h-[1.6rem] w-px bg-white/10" />}
                            {i < items.length - 1 && <span className="absolute bottom-0 top-[2.2rem] w-px bg-white/10" />}
                            <span className={`relative mt-[1.6rem] h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-sun-400 shadow-[0_0_0_4px_rgba(245,194,68,0.15)]' : 'bg-gray-600'}`} />
                        </div>
                        <Link href={a.url} className={`flex min-w-0 flex-1 items-center gap-3 py-3 ${i ? 'border-t border-white/[0.06]' : ''}`}>
                            <Lead icon={a.icon} gold={i === 0} />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-[14.5px] font-semibold text-white">{a.title}</span>
                                {a.sub && <span className="block truncate text-[12.5px] text-gray-400">{a.sub}</span>}
                            </span>
                            {a.when && <span className="shrink-0 self-start pt-1 text-[11.5px] text-gray-500">{a.when}</span>}
                        </Link>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function Dues({ dues }) {
    return (dues ?? []).map((d) => <Attention key={d.id} href={d.href} icon="wallet" title="Payment due" sub={d.text} action="Pay" />);
}

/** Install and alerts prompts, kept out of the way at the end. */
const Setup = () => <div className="mt-7 empty:hidden"><InstallBanner dark /><AlertsBanner dark /></div>;

/** Alerts if there are any, otherwise the latest news, so the timeline is never empty for no reason. */
const timeline = (p) => (p.activity?.length ? p.activity : (p.news ?? []).map((n) => ({ title: n.title, sub: n.meta, url: `/announcements/${n.id}`, when: '', icon: 'megaphone' })));
const timelineMore = (p) => ({ href: p.activity?.length ? '/notifications' : '/announcements', label: 'View all' });

/** One column on phones; on laptops the side panel sits on the right. */
function Columns({ main, side }) {
    const hasSide = side.some(Boolean);
    return (
        <div className={hasSide ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10' : ''}>
            <div>{main}</div>
            {hasSide && <aside className="lg:sticky lg:top-6 lg:mt-5 lg:space-y-7">{side}</aside>}
        </div>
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
    const c = p.counts ?? {};
    const [up, rest] = pickNext(p.next, p.meetings);
    const feed = timeline(p);
    return (
        <Columns
            main={<>
                <HeroCard tag="Student" name={p.me.name} mono={p.me.reg || 'Reg. no. not added yet'} stats={[[c.programmes, 'Programmes', '/programmes?scope=mine'], [c.groups, 'Groups', '/my-groups'], [c.requests, 'Open requests', '/requests']]} />
                <Dues dues={p.dues} />
                {up && <UpNext item={up} />}
                <QuickActions items={[['Programmes', '/programmes', 'grid'], ['Clubs', '/groups', 'users'], ['Schedule', '/schedule', 'calendar'], ['Get help', '/requests/new', 'chat']]} />
                <Setup />
            </>}
            side={[
                rest?.length > 0 && <Meetings key="m" meetings={rest} more={{ href: '/my-groups', label: 'My groups' }} />,
                p.programmes.length > 0 && <Programmes key="p" title="My programmes" items={p.programmes} meta={(r) => r.meta} more={{ href: '/programmes?scope=mine', label: 'See all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={timelineMore(p)} />,
            ]}
        />
    );
}

function LeaderHome({ p }) {
    const c = p.counts;
    const leads = p.me.leads ?? [];
    const feed = timeline(p);
    return (
        <Columns
            main={<>
                <HeroCard tag="Student leader" name={p.me.name} line={leads.length ? `Leading ${leads[0]}${leads.length > 1 ? ` and ${leads.length - 1} more` : ''}` : 'Student leader'} stats={[[c.groups, 'Groups', '/my-groups'], [c.programmes, 'Programmes', '/programmes?scope=mine'], [c.join_requests, 'Join requests', '/my-groups']]} />
                {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
                <Dues dues={p.dues} />
                {c.join_requests > 0 && <Attention href="/my-groups" icon="users" title="Join requests waiting" sub={`${plural(c.join_requests, 'student')} asked to join. Tap to decide.`} />}
                {c.proposals_pending > 0 && <Attention href="/proposals" icon="file" title="Proposals in review" sub={`${plural(c.proposals_pending, 'proposal')} with Student Affairs.`} />}
                <QuickActions items={[
                    ['My groups', '/my-groups', 'users', c.join_requests], ['New programme', '/programmes/create', 'plus'], ['Announce', '/announcements/create', 'megaphone'], ['Proposals', '/proposals', 'file'],
                    p.canStartClub && ['Start a club', '/clubs/new', 'flag'], ['Schedule', '/schedule', 'calendar'], ['Get help', '/requests/new', 'chat'],
                ]} />
                <Setup />
            </>}
            side={[
                p.meetings?.length > 0 && <Meetings key="m" meetings={p.meetings} />,
                p.programmes.length > 0 && <Programmes key="p" title="Our programmes" items={p.programmes} meta={() => null} more={{ href: '/programmes?scope=mine', label: 'See all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={timelineMore(p)} />,
            ]}
        />
    );
}

function CoordinatorHome({ p }) {
    const up = fromSession(p.next);
    const feed = timeline(p);
    return (
        <Columns
            main={<>
                <HeroCard tag="Coordinator" name={p.me.name} line="Programme coordinator" stats={[[p.counts.programmes, 'Programmes', '/programmes'], [p.counts.participants, 'Participants', '/programmes']]} />
                {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
                {up && <UpNext item={up} />}
                <QuickActions items={[['Programmes', '/programmes', 'grid'], ['Schedule', '/schedule', 'calendar'], ['Announce', '/announcements/create', 'megaphone'], ['New programme', '/programmes/create', 'plus']]} />
                <Setup />
            </>}
            side={[
                p.programmes.length > 0 && <Programmes key="p" title="Assigned programmes" items={p.programmes} meta={(r) => plural(r.taken, 'participant')} more={{ href: '/programmes', label: 'See all' }} />,
                feed.length > 0 && <Activity key="a" items={feed} more={timelineMore(p)} />,
            ]}
        />
    );
}

function AdminHome({ p }) {
    const c = p.counts;
    const feed = p.activity?.length ? p.activity : timeline(p);
    const waiting = [...p.proposals.map((x) => ({ ...x, kind: 'p' })), ...p.requests.map((x) => ({ ...x, kind: 'r' }))];
    return (
        <Columns
            main={<>
                <HeroCard tag="Student Affairs" name={p.me.name} line="Administrator · Al-Qalam University" stats={[[c.students, 'Students', '/admin/users'], [c.programmes, 'Programmes', '/programmes'], [c.pending_proposals, 'Proposals', '/proposals'], [c.open_requests, 'Requests', '/requests']]} />
                {c.pending_groups > 0 && <Attention href="/admin/groups" icon="users" title="Clubs waiting for approval" sub={`${plural(c.pending_groups, 'club')} asked to be created.`} />}
                {waiting.length > 0 && (
                    <section className="mt-7">
                        <Heading title="Needs your attention" more={{ href: c.pending_proposals ? '/proposals' : '/requests', label: 'See all' }} />
                        <div className="surface mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
                            {waiting.map((x) => <Item key={x.kind + x.id} href={x.kind === 'p' ? `/proposals/${x.id}` : `/requests/${x.id}`} lead={<Lead icon={x.kind === 'p' ? 'file' : 'chat'} gold />} title={x.title} meta={x.kind === 'p' ? `Proposal · ${x.meta}` : x.meta} />)}
                        </div>
                    </section>
                )}
                <QuickActions items={[['Announce', '/announcements/create', 'megaphone'], ['New programme', '/programmes/create', 'plus'], ['Clubs', '/admin/groups', 'users', c.pending_groups], ['People', '/admin/users', 'user'], ['Invite', '/admin/invitations', 'mail'], ['Reports', '/admin/reports', 'chart'], ['Admin', '/admin', 'gear']]} />
                <Setup />
            </>}
            side={[feed.length > 0 && <Activity key="a" items={feed} more={p.activity?.length ? { href: '/admin/audit', label: 'View all' } : { href: '/announcements', label: 'View all' }} />]}
        />
    );
}

export default function Dashboard(props) {
    useDarkChrome();
    return (
        <div className="relative min-h-screen overflow-hidden">
            <Head title="Home" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(70%_55%_at_90%_0%,rgba(245,194,68,0.10),transparent_70%),radial-gradient(55%_45%_at_0%_0%,rgba(95,211,154,0.05),transparent_70%)]" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))] lg:max-w-6xl lg:px-8 lg:pt-8">
                <Greeting />
                <div className="mt-4 empty:hidden"><Flash dark /></div>
                {props.role === 'student' && <StudentHome p={props} />}
                {props.role === 'leader' && <LeaderHome p={props} />}
                {props.role === 'coordinator' && <CoordinatorHome p={props} />}
                {props.role === 'admin' && <AdminHome p={props} />}
            </div>
        </div>
    );
}

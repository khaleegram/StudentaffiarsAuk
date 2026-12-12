import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { Flash } from '../Layouts/AppLayout';
import { AlertsBanner, InstallBanner } from '../Components/PwaBanners';
import Glyph from '../Components/Glyph';
import { STATUS } from '../Components/ui';

/*
 * Home screen, dark. Same shape for every role:
 * greeting row, headline, key numbers, what needs attention, round quick actions,
 * then what's coming and recent activity. Gold is the one strong accent; small
 * coloured duotone icons tell things apart. Phones get one column, laptops two.
 */

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs' };
const HEADLINE = {
    student: ['Your campus life, all in one', 'place.'],
    leader: ['Lead your groups with', 'ease.'],
    coordinator: ['Keep every programme on', 'track.'],
    admin: ['Manage student life with', 'ease.'],
};
/* Colour per kind of thing: text for icons, tile for the soft square behind them. */
const TINT = {
    violet: { text: 'text-[#a594f9]', tile: 'bg-[#a594f9]/[0.12]' },
    blue: { text: 'text-[#6ea8fe]', tile: 'bg-[#6ea8fe]/[0.12]' },
    gold: { text: 'text-sun-400', tile: 'bg-sun-400/[0.12]' },
    pink: { text: 'text-[#f28bb4]', tile: 'bg-[#f28bb4]/[0.12]' },
    sky: { text: 'text-[#7cc7f5]', tile: 'bg-[#7cc7f5]/[0.12]' },
    green: { text: 'text-[#5fd39a]', tile: 'bg-[#5fd39a]/[0.12]' },
    light: { text: 'text-gray-100', tile: 'bg-white/[0.06]' },
};
const ICON_TINT = { users: 'violet', user: 'violet', grid: 'blue', file: 'gold', chat: 'pink', wallet: 'green', megaphone: 'sky', bell: 'gold', mail: 'sky', shield: 'blue', calendar: 'sky' };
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

function TopBar() {
    const { auth, unreadNotifications } = usePage().props;
    const first = (auth.user?.name || '').trim().split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    return (
        <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg shadow-black/40"><img src="/images/logo-128.png" alt="Al-Qalam University" className="h-full w-full object-contain" /></span>
            <span className="h-10 w-px shrink-0 bg-white/20" aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-white">{hello}, {first}</div>
                <div className="truncate text-[12.5px] text-gray-400">{date}</div>
            </div>
            <Link href="/notifications" aria-label={unreadNotifications ? `Alerts, ${unreadNotifications} unread` : 'Alerts'} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white active:bg-white/10">
                <Glyph name="bell" weight="regular" className="h-[26px] w-[26px]" />
                {unreadNotifications > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-night-950" />}
            </Link>
            <Link href="/profile" aria-label="My profile" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-700 text-base font-semibold text-white ring-1 ring-white/10 active:bg-night-600">{(first[0] || '?').toUpperCase()}</Link>
        </div>
    );
}

function Headline({ role }) {
    const [lead, gold] = HEADLINE[role];
    return (
        <div className="relative mt-7 lg:mt-10">
            <div className="absolute right-1 top-8 grid grid-cols-3 gap-3 lg:hidden" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <span key={i} className="h-1 w-1 rounded-full bg-white/50" />)}</div>
            <span className="inline-block rounded-md border border-sun-400/60 px-2.5 py-0.5 text-[12px] font-medium tracking-wide text-sun-300">{ROLE[role]}</span>
            <h1 className="mt-3 max-w-[17.5rem] text-[2.05rem] font-extrabold leading-[1.1] tracking-tight text-white lg:max-w-xl lg:text-5xl">{lead} <span className="text-sun-400">{gold}</span></h1>
            <div className="mt-5 h-px w-4/5 bg-gradient-to-r from-white/15 to-transparent" />
        </div>
    );
}

/* ---------- Cards ---------- */

/** Key numbers in one card; each opens its list. items: [value, label, href, icon, tint] */
function Numbers({ items }) {
    const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[items.length];
    return (
        <div className={`mt-6 grid ${cols} rounded-3xl bg-night-800 py-4 ring-1 ring-white/[0.06] lg:py-6`}>
            {items.map(([n, label, href, icon, tint], i) => (
                <Link key={label} href={href} className="group relative flex flex-col items-center px-1 text-center">
                    {i > 0 && <span className="absolute left-0 top-1/2 h-14 w-px -translate-y-1/2 bg-white/10" aria-hidden="true" />}
                    <Glyph name={icon} className={`h-8 w-8 ${TINT[tint].text}`} />
                    <span className="mt-2 text-[1.6rem] font-bold leading-none tabular-nums text-white">{n ?? 0}</span>
                    <span className="mt-1.5 text-[12px] leading-tight text-gray-400 group-hover:text-gray-200">{label}</span>
                </Link>
            ))}
        </div>
    );
}

/** Gold-tinted card for something waiting. Only rendered when there is something. */
function Attention({ href, title, sub, icon = 'info', action }) {
    return (
        <Link href={href} className="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-sun-500/[0.16] via-sun-500/[0.05] to-transparent p-4 ring-1 ring-sun-400/25 transition hover:ring-sun-400/40">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun-400/15 shadow-[0_0_24px_-4px_rgba(245,194,68,0.45)]">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun-400 text-night-950"><Glyph name={icon} weight="bold" className="h-[18px] w-[18px]" /></span>
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-white">{title}</span>
                {sub && <span className="block text-[13px] leading-snug text-gray-400">{sub}</span>}
            </span>
            {action ? <span className="shrink-0 rounded-full bg-sun-400 px-4 py-2 text-sm font-bold text-night-950">{action}</span> : <Glyph name="chevron" weight="bold" className="h-5 w-5 shrink-0 text-white/70" />}
        </Link>
    );
}

/** Next class or meeting, with a calendar tile. */
function UpNext({ item }) {
    const d = item.date ? toDate(item.date) : null;
    return (
        <Link href={item.href} className="mt-4 flex items-stretch gap-4 rounded-2xl bg-night-800 p-4 ring-1 ring-white/[0.06] transition hover:ring-white/15">
            {d && (
                <span className="flex w-[4.2rem] shrink-0 flex-col items-center justify-center rounded-xl bg-sun-400/[0.1] py-2 ring-1 ring-inset ring-sun-400/20">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sun-400">{WEEKDAY[d.getDay()]}</span>
                    <span className="text-[1.7rem] font-extrabold leading-none text-white">{d.getDate()}</span>
                    <span className="mt-0.5 text-[11px] text-gray-400">{MONTH[d.getMonth()]}</span>
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-sun-400">Up next{['Today', 'Tomorrow'].includes(item.day) ? ` · ${item.day}` : ''}</span>
                <span className="mt-1 line-clamp-2 block text-[1.05rem] font-bold leading-snug text-white">{item.title}</span>
                {item.sub && <span className="block truncate text-[13px] text-gray-400">{item.sub}</span>}
                <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-gray-300">
                    {item.time && <span className="flex items-center gap-1"><Glyph name="clock" className="h-4 w-4 text-sun-400" />{item.time}</span>}
                    {item.where && <span className="flex items-center gap-1"><Glyph name="pin" className="h-4 w-4 text-sun-400" />{item.where}</span>}
                </span>
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-full bg-sun-400 text-night-950"><Glyph name="arrow" weight="bold" className="h-4 w-4" /></span>
        </Link>
    );
}

/** On a meeting day: solid gold call to take attendance. */
function AttendanceCall({ a }) {
    return (
        <Link href={a.url} className="mt-4 flex items-center gap-3 rounded-2xl bg-sun-400 p-4 text-night-950 shadow-[0_10px_30px_-10px_rgba(245,194,68,0.5)] active:bg-sun-300">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-night-950/10"><Glyph name="attendance" weight="fill" className="h-6 w-6" /></span>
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

function Heading({ title, icon, more }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-[1.25rem] font-bold tracking-tight text-white">{icon && <Glyph name={icon} weight="bold" className="h-7 w-7 text-sun-400" />}{title}</h2>
            {more && <Link href={more.href} className="flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-sun-400 hover:text-sun-300">{more.label}<Glyph name="arrow" weight="bold" className="h-4 w-4" /></Link>}
        </div>
    );
}

/** Round shortcuts. items: [label, href, icon, tint, badge]. More than five scroll sideways on phones. */
function QuickActions({ items, more }) {
    const list = items.filter(Boolean);
    const fits = list.length <= 5;
    const grid = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5'][list.length];
    return (
        <section className="mt-8">
            <Heading title="Quick actions" more={more} />
            <div className={fits ? `mt-4 grid ${grid}` : '-mx-4 mt-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden'}>
                {list.map(([label, href, icon, tint = 'light', badge]) => (
                    <Link key={label} href={href} className={`group flex flex-col items-center gap-2 ${fits ? '' : 'w-[4.7rem] shrink-0 lg:w-auto'}`}>
                        <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-night-700 ring-1 ring-white/[0.07] transition group-hover:bg-night-600 group-active:scale-95">
                            <Glyph name={icon} className={`h-7 w-7 ${TINT[tint].text}`} />
                            {badge > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-[1.25rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.25rem] text-white ring-2 ring-night-950">{badge > 9 ? '9+' : badge}</span>}
                        </span>
                        <span className="text-center text-[12px] leading-tight text-gray-200">{label}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** Timeline of recent things. items: {title, sub, url, when, icon}. Hidden when empty. */
function Activity({ items, more }) {
    if (!items.length) return null;
    return (
        <section className="mt-8 border-t border-white/[0.07] pt-6 lg:mt-0 lg:border-0 lg:pt-0">
            <Heading title="Recent activity" icon="pulse" more={more} />
            <ol className="mt-3">
                {items.map((a, i) => {
                    const t = TINT[ICON_TINT[a.icon] ?? 'light'];
                    return (
                        <li key={i} className="relative flex gap-3">
                            <div className="relative flex w-4 shrink-0 justify-center" aria-hidden="true">
                                {i > 0 && <span className="absolute top-0 h-6 w-px bg-white/15" />}
                                {i < items.length - 1 && <span className="absolute bottom-0 top-8 w-px bg-white/15" />}
                                <span className={`relative mt-6 h-3 w-3 rounded-full ${i === 0 ? 'bg-sun-400 ring-4 ring-sun-400/15' : 'bg-gray-600'}`} />
                            </div>
                            <Link href={a.url} className={`flex min-w-0 flex-1 items-center gap-3 py-3 ${i ? 'border-t border-white/[0.06]' : ''}`}>
                                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${t.tile}`}><Glyph name={a.icon} className={`h-6 w-6 ${t.text}`} /></span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-[15px] font-semibold text-white">{a.title}</span>
                                    {a.sub && <span className="block truncate text-[13px] text-gray-400">{a.sub}</span>}
                                </span>
                                {a.when && <span className="shrink-0 self-start pt-1 text-[12px] text-gray-500">{a.when}</span>}
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

function List({ title, more, children }) {
    return (
        <section className="mt-8 lg:mt-0">
            <Heading title={title} more={more} />
            <div className="mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-night-800 ring-1 ring-white/[0.06]">{children}</div>
        </section>
    );
}

function Item({ href, lead, title, meta, right }) {
    return (
        <Link href={href} className="flex min-h-[4rem] items-center gap-3 px-3.5 py-3 transition hover:bg-white/[0.03] active:bg-white/[0.05]">
            {lead}
            <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-white">{title}</div>
                {meta && <div className="mt-0.5 truncate text-[13px] text-gray-400">{meta}</div>}
            </div>
            {right ?? <Glyph name="chevron" weight="bold" className="h-4 w-4 shrink-0 text-gray-500" />}
        </Link>
    );
}

function Lead({ icon }) {
    const t = TINT[ICON_TINT[icon] ?? 'light'];
    return <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.tile}`}><Glyph name={icon} className={`h-[22px] w-[22px] ${t.text}`} /></span>;
}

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
        <List title="Coming up" more={more}>
            {meetings.map((m, i) => <Item key={i} href={m.url} lead={<DateLead iso={m.date} />} title={m.group} meta={`${['Today', 'Tomorrow'].includes(m.day) ? `${m.day} · ` : ''}${m.title} · ${m.time}${m.venue ? ` · ${m.venue}` : ''}`} />)}
        </List>
    );
}

function Programmes({ title, items, meta, more }) {
    if (!items?.length) return null;
    return (
        <List title={title} more={more}>
            {items.map((r) => <Item key={r.id} href={`/programmes/${r.id}`} lead={<Lead icon="grid" />} title={r.title} meta={meta(r)} right={<Status status={r.status} />} />)}
        </List>
    );
}

function Dues({ dues }) {
    return (dues ?? []).map((d) => <Attention key={d.id} href={d.href} icon="wallet" title="Payment due" sub={d.text} action="Pay" />);
}

/** Install and alerts prompts, kept out of the way below the shortcuts. */
const Setup = () => <div className="mt-6 empty:hidden"><InstallBanner dark /><AlertsBanner dark /></div>;

/** Alerts if there are any, otherwise the latest news, so the timeline is never empty for no reason. */
const timeline = (p) => (p.activity?.length ? p.activity : (p.news ?? []).map((n) => ({ title: n.title, sub: n.meta, url: `/announcements/${n.id}`, when: '', icon: 'megaphone' })));
const timelineMore = (p) => ({ href: p.activity?.length ? '/notifications' : '/announcements', label: 'View all' });

/** One column on phones; on laptops the side column sits on the right. */
function Columns({ main, side }) {
    const hasSide = side.some(Boolean);
    return (
        <div className={hasSide ? 'lg:mt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-10' : ''}>
            <div>{main}</div>
            {hasSide && <aside className="lg:sticky lg:top-6 lg:mt-8 lg:space-y-8 lg:rounded-3xl lg:bg-night-900 lg:p-6 lg:ring-1 lg:ring-white/[0.05]">{side}</aside>}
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
                <Numbers items={[[c.programmes, 'Programmes', '/programmes?scope=mine', 'grid', 'blue'], [c.groups, 'Groups', '/my-groups', 'users', 'violet'], [c.requests, 'Requests', '/requests', 'chat', 'pink'], [c.unread, 'Alerts', '/notifications', 'bell', 'gold']]} />
                <Dues dues={p.dues} />
                {up && <UpNext item={up} />}
                <QuickActions items={[['Programmes', '/programmes', 'grid', 'blue'], ['Clubs', '/groups', 'users', 'violet'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Get help', '/requests/new', 'chat', 'pink'], ['News', '/announcements', 'megaphone', 'gold']]} />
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
    const feed = timeline(p);
    return (
        <Columns
            main={<>
                <Numbers items={[[c.groups, 'Groups', '/my-groups', 'users', 'violet'], [c.programmes, 'Programmes', '/programmes?scope=mine', 'grid', 'blue'], [c.proposals_pending, 'In review', '/proposals', 'file', 'gold'], [c.join_requests, 'Join requests', '/my-groups', 'chat', 'pink']]} />
                {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
                <Dues dues={p.dues} />
                {c.join_requests > 0 && <Attention href="/my-groups" title="Needs your attention" sub={`${plural(c.join_requests, 'join request')} waiting for a decision.`} />}
                <QuickActions more={{ href: '/my-groups', label: 'See all' }} items={[
                    ['My groups', '/my-groups', 'users', 'violet', c.join_requests], ['New programme', '/programmes/create', 'plus', 'blue'], ['Announce', '/announcements/create', 'megaphone', 'gold'], ['Proposals', '/proposals', 'file', 'pink'],
                    p.canStartClub && ['Start a club', '/clubs/new', 'flag', 'green'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Get help', '/requests/new', 'chat', 'light'],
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
                <Numbers items={[[p.counts.programmes, 'Programmes', '/programmes', 'grid', 'blue'], [p.counts.participants, 'Participants', '/programmes', 'users', 'violet']]} />
                {p.attendanceToday?.map((a, i) => <AttendanceCall key={i} a={a} />)}
                {up && <UpNext item={up} />}
                <QuickActions items={[['Programmes', '/programmes', 'grid', 'blue'], ['Schedule', '/schedule', 'calendar', 'sky'], ['Announce', '/announcements/create', 'megaphone', 'gold'], ['New programme', '/programmes/create', 'plus', 'violet'], ['Groups', '/groups', 'users', 'pink']]} />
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
    const parts = [c.pending_proposals && plural(c.pending_proposals, 'proposal'), c.open_requests && plural(c.open_requests, 'request'), c.pending_groups && `${plural(c.pending_groups, 'club')} to approve`].filter(Boolean);
    const href = c.pending_proposals ? '/proposals' : c.open_requests ? '/requests' : c.pending_groups ? '/admin/groups' : '/requests';
    const feed = p.activity?.length ? p.activity : timeline(p);
    return (
        <Columns
            main={<>
                <Numbers items={[[c.students, 'Students', '/admin/users', 'users', 'violet'], [c.programmes, 'Programmes', '/programmes', 'grid', 'blue'], [c.pending_proposals, 'Proposals', '/proposals', 'file', 'gold'], [c.open_requests, 'Requests', '/requests', 'chat', 'pink']]} />
                {parts.length > 0 && <Attention href={href} title="Needs your attention" sub={`${parts.join(' · ')} waiting.`} />}
                {p.proposals.length + p.requests.length > 0 && (
                    <div className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-night-800 ring-1 ring-white/[0.06]">
                        {p.proposals.map((x) => <Item key={`p${x.id}`} href={`/proposals/${x.id}`} lead={<Lead icon="file" />} title={x.title} meta={`Proposal · ${x.meta}`} />)}
                        {p.requests.map((x) => <Item key={`r${x.id}`} href={`/requests/${x.id}`} lead={<Lead icon="chat" />} title={x.title} meta={x.meta} />)}
                    </div>
                )}
                <QuickActions more={{ href: '/admin', label: 'See all' }} items={[['Clubs', '/admin/groups', 'users', 'violet', c.pending_groups], ['New programme', '/programmes/create', 'plus', 'blue'], ['Announce', '/announcements/create', 'megaphone', 'gold'], ['People', '/admin/users', 'user', 'pink'], ['Admin', '/admin', 'gear', 'light']]} />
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
            <div className="pointer-events-none absolute -right-48 top-24 h-[26rem] w-[26rem] rounded-full bg-white/[0.025] lg:-right-24 lg:top-10 lg:h-[34rem] lg:w-[34rem]" aria-hidden="true" />
            <div className="pointer-events-none absolute -left-40 top-[38rem] hidden h-[30rem] w-[30rem] rounded-full bg-sun-400/[0.03] blur-3xl lg:block" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))] lg:max-w-6xl lg:px-8 lg:pt-8">
                <TopBar />
                <Headline role={props.role} />
                <div className="mt-5 empty:hidden"><Flash dark /></div>
                {props.role === 'student' && <StudentHome p={props} />}
                {props.role === 'leader' && <LeaderHome p={props} />}
                {props.role === 'coordinator' && <CoordinatorHome p={props} />}
                {props.role === 'admin' && <AdminHome p={props} />}
            </div>
        </div>
    );
}

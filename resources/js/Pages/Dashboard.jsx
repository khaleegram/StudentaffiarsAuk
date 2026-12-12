import { Head, Link, usePage } from '@inertiajs/react';
import { Badge, Button, Card, Empty, Icon, List, Row, Section, StatusBadge, Stat, Tile } from '../Components/ui';

function Dues({ dues }) {
    return dues.map((d) => (
        <Link key={d.id} href={d.href} className="lift mb-3 flex items-center gap-3 rounded-2xl bg-amber-100 p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white"><Icon name="wallet" /></span>
            <span className="flex-1 text-[15px] font-semibold leading-snug text-amber-950">{d.text}</span>
            <span className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-bold text-white">Pay</span>
        </Link>
    ));
}

function NextUp({ next, empty }) {
    if (!next) return empty ? <div className="lift rounded-2xl bg-emerald-700 p-4 text-white"><div className="text-sm font-semibold text-emerald-100">Next up</div><div className="mt-1 text-lg font-bold">Nothing scheduled yet</div><div className="mt-1 text-emerald-100">{empty}</div></div> : null;
    return (
        <div className="lift rounded-2xl bg-emerald-700 p-4 text-white">
            <div className="text-sm font-semibold text-emerald-100">Next up</div>
            <div className="mt-0.5 text-lg font-bold leading-snug">{next.title}</div>
            <div className="mt-2 space-y-1 text-sm text-emerald-50">
                <div className="flex items-center gap-2"><Icon name="clock" className="h-5 w-5" />{next.when}</div>
                {next.where && <div className="flex items-center gap-2"><Icon name="pin" className="h-5 w-5" />{next.where}</div>}
            </div>
            <Button href={`/programmes/${next.id}`} variant="light" className="mt-3 w-full">View details</Button>
        </div>
    );
}

function Meetings({ meetings }) {
    if (!meetings?.length) return null;
    return (
        <Section title="Coming up in your groups">
            <List>{meetings.map((m, i) => <Row key={i} href={m.url} icon="calendar" tone="sky" title={`${m.group}: ${m.title}`} meta={`${m.day} · ${m.time}${m.venue ? ` · ${m.venue}` : ''}`} />)}</List>
        </Section>
    );
}

function AttendanceToday({ items }) {
    if (!items?.length) return null;
    return (
        <div className="mb-5 space-y-3">
            {items.map((a, i) => (
                <Link key={i} href={a.url} className="lift flex items-center gap-3 rounded-3xl bg-emerald-700 p-4 text-white active:scale-[0.98]">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20"><Icon name="check" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-emerald-100">Today · {a.when}</span><span className="block truncate text-lg font-bold">Take attendance: {a.group}</span>{a.taken > 0 && <span className="block text-sm text-emerald-100">{a.taken} marked here so far</span>}</span>
                    <Icon name="chevron" className="h-6 w-6 shrink-0" />
                </Link>
            ))}
        </div>
    );
}

function News({ news }) {
    return (
        <Section title="Latest news" action={{ href: '/announcements', label: 'See all' }}>
            {news.length ? <List>{news.map((a) => <Row key={a.id} href={`/announcements/${a.id}`} icon="megaphone" tone="rose" title={a.title} meta={a.meta} />)}</List> : <Empty icon="megaphone" title="No news yet" hint="Announcements from Student Affairs will show up here." />}
        </Section>
    );
}

function StudentHome({ p, name }) {
    return (
        <>
            <Dues dues={p.dues} />
            <NextUp next={p.next} empty="Join a programme and your sessions will appear here." />
            <Meetings meetings={p.meetings} />
            <Section title="What do you want to do?">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/programmes" icon="grid" tone="emerald" label="Join a programme" hint="Browse what's open" />
                    <Tile href="/schedule" icon="calendar" tone="indigo" label="My schedule" hint="Classes and events" />
                    <Tile href="/requests/new" icon="chat" tone="amber" label="Get help" hint="Request or complaint" />
                    <Tile href="/announcements" icon="megaphone" tone="rose" label="News" hint="Latest announcements" />
                </div>
            </Section>
            <Section title="Clubs and associations">
                <List>
                    <Row href="/groups" icon="users" tone="violet" title="Find a club or association" meta="Join one that fits you" />
                    <Row href="/my-groups" icon="heart" tone="rose" title="My groups" meta={p.groups ? `You are in ${p.groups} group${p.groups === 1 ? '' : 's'}` : 'You have not joined any yet'} />
                </List>
            </Section>
            <Section title="My programmes" action={{ href: '/programmes?scope=mine', label: 'See all' }}>
                {p.programmes.length ? <List>{p.programmes.map((r) => <Row key={r.id} href={`/programmes/${r.id}`} icon="grid" tone="emerald" title={r.title} meta={r.meta} right={<StatusBadge status={r.status} />} />)}</List>
                    : <Empty icon="grid" title="You haven't joined anything yet" hint="Find a club, class or event you like." action={<Button href="/programmes">Browse programmes</Button>} />}
            </Section>
            <News news={p.news} />
        </>
    );
}

function LeaderHome({ p, name }) {
    return (
        <>
            <Dues dues={p.dues} />
            <AttendanceToday items={p.attendanceToday} />
            <div className="grid grid-cols-2 gap-3">
                <Stat value={p.counts.groups} label="Groups I lead" tone="violet" icon="users" />
                <Stat value={p.counts.join_requests} label="Join requests" tone="rose" icon="heart" />
                <Stat value={p.counts.programmes} label="Programmes" tone="emerald" icon="grid" />
                <Stat value={p.counts.proposals_pending} label="Proposals in review" tone="amber" icon="file" />
            </div>
            <Section title="Quick actions">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/my-groups" icon="users" tone="violet" label="My groups" hint="Members and requests" badge={p.counts.join_requests} />
                    {p.canStartClub && <Tile href="/clubs/new" icon="plus" tone="rose" label="Start a club" hint="Under your association" />}
                    <Tile href="/programmes/create" icon="grid" tone="emerald" label="New programme" hint="Add a draft" />
                    <Tile href="/proposals/new" icon="file" tone="indigo" label="Send a proposal" hint="Ask for approval" />
                    <Tile href="/announcements/create" icon="megaphone" tone="rose" label="Announce" hint="Tell your members" />
                    <Tile href="/proposals" icon="chart" tone="violet" label="My proposals" hint="See the status" />
                </div>
            </Section>
            <Meetings meetings={p.meetings} />
            <Section title="Our programmes" action={{ href: '/programmes?scope=mine', label: 'See all' }}>
                {p.programmes.length ? <List>{p.programmes.map((r) => <Row key={r.id} href={`/programmes/${r.id}`} icon="grid" tone="emerald" title={r.title} right={<StatusBadge status={r.status} />} />)}</List> : <Empty icon="grid" title="No programmes yet" hint="Create one, or send a proposal to Student Affairs." />}
            </Section>
            <News news={p.news} />
        </>
    );
}

function CoordinatorHome({ p, name }) {
    return (
        <>
            <AttendanceToday items={p.attendanceToday} />
            <div className="mb-5 grid grid-cols-2 gap-3">
                <Stat value={p.counts.programmes} label="Programmes" tone="sky" icon="grid" />
                <Stat value={p.counts.participants} label="Participants" tone="emerald" icon="users" />
            </div>
            <NextUp next={p.next} />
            <Section title="Assigned programmes" action={{ href: '/programmes', label: 'See all' }}>
                {p.programmes.length ? <List>{p.programmes.map((r) => <Row key={r.id} href={`/programmes/${r.id}`} icon="grid" tone="sky" title={r.title} meta={`${r.taken} participant${r.taken === 1 ? '' : 's'}`} right={<StatusBadge status={r.status} />} />)}</List>
                    : <Empty icon="grid" title="No programmes assigned" hint="Student Affairs will assign programmes to you." />}
            </Section>
            <Section title="Quick actions">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/announcements/create" icon="megaphone" tone="rose" label="Message participants" hint="Send an announcement" />
                    <Tile href="/schedule" icon="calendar" tone="indigo" label="Schedule" hint="Upcoming sessions" />
                    <Tile href="/programmes/create" icon="plus" tone="emerald" label="New programme" hint="For a group you coordinate" />
                </div>
            </Section>
            <News news={p.news} />
        </>
    );
}

function AdminHome({ p }) {
    return (
        <>
            <h1 className="text-2xl font-bold text-gray-900">Student Affairs</h1>
            <p className="mb-5 mt-1 text-gray-500">Overview of the platform.</p>
            <div className="grid grid-cols-2 gap-3">
                <Stat value={p.counts.students} label="Students" tone="emerald" icon="users" />
                <Stat value={p.counts.programmes} label="Programmes" tone="sky" icon="grid" />
                <Stat value={p.counts.pending_proposals} label="Proposals to review" tone="amber" icon="file" />
                <Stat value={p.counts.open_requests} label="Open requests" tone="rose" icon="chat" />
            </div>
            <Section title="Needs your attention">
                {p.proposals.length + p.requests.length ? (
                    <List>
                        {p.proposals.map((x) => <Row key={`p${x.id}`} href={`/proposals/${x.id}`} icon="file" tone="amber" title={x.title} meta={`Proposal · ${x.meta}`} />)}
                        {p.requests.map((x) => <Row key={`r${x.id}`} href={`/requests/${x.id}`} icon="chat" tone="rose" title={x.title} meta={x.meta} />)}
                    </List>
                ) : <Empty icon="check" title="All caught up" hint="No pending proposals or requests." />}
            </Section>
            <Section title="Quick actions">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/admin/groups" icon="heart" tone="rose" label="Clubs" hint="Clubs and associations" badge={p.counts.pending_groups} />
                    <Tile href="/programmes/create" icon="plus" tone="emerald" label="New programme" hint="Create and publish" />
                    <Tile href="/announcements/create" icon="megaphone" tone="amber" label="Announce" hint="Message students" />
                    <Tile href="/admin/users" icon="users" tone="indigo" label="People" hint="Accounts and roles" />
                    <Tile href="/admin/reports" icon="chart" tone="violet" label="Reports" hint="Numbers and revenue" />
                </div>
            </Section>
            <News news={p.news} />
        </>
    );
}

export default function Dashboard(props) {
    const { auth } = usePage().props;
    const name = auth.user.name;
    return (
        <>
            <Head title="Home" />
            {props.role === 'student' && <StudentHome p={props} name={name} />}
            {props.role === 'leader' && <LeaderHome p={props} name={name} />}
            {props.role === 'coordinator' && <CoordinatorHome p={props} name={name} />}
            {props.role === 'admin' && <AdminHome p={props} />}
        </>
    );
}

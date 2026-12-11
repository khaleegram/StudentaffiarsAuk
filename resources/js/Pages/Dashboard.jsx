import { Head, Link, usePage } from '@inertiajs/react';
import { Badge, Button, Card, Empty, Icon, List, Row, Section, StatusBadge, Stat, Tile } from '../Components/ui';

function Dues({ dues }) {
    return dues.map((d) => (
        <Link key={d.id} href={d.href} className="mb-3 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 p-4 ring-1 ring-amber-200">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white"><Icon name="wallet" /></span>
            <span className="flex-1 text-base font-semibold text-amber-950">{d.text}</span>
            <span className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-bold text-white">Pay</span>
        </Link>
    ));
}

function NextUp({ next, empty }) {
    if (!next) return empty ? <div className="rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-700 p-5 text-white shadow-lg"><div className="text-sm font-semibold text-indigo-100">Next up</div><div className="mt-1 text-lg font-bold">Nothing scheduled yet</div><div className="mt-1 text-indigo-100">{empty}</div></div> : null;
    return (
        <div className="rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-600 to-fuchsia-600 p-5 text-white shadow-lg shadow-indigo-500/30">
            <div className="text-sm font-semibold text-indigo-100">Next up</div>
            <div className="mt-1 text-xl font-extrabold">{next.title}</div>
            <div className="mt-3 space-y-1.5 text-indigo-50">
                <div className="flex items-center gap-2"><Icon name="clock" className="h-5 w-5" />{next.when}</div>
                {next.where && <div className="flex items-center gap-2"><Icon name="pin" className="h-5 w-5" />{next.where}</div>}
            </div>
            <Button href={`/programmes/${next.id}`} variant="light" className="mt-4 w-full">View details</Button>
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
            <h1 className="text-2xl font-extrabold text-gray-900">Hello, {name.split(' ')[0]} 👋</h1>
            <p className="mb-5 mt-1 text-gray-500">Here is what is happening for you.</p>
            <Dues dues={p.dues} />
            <NextUp next={p.next} empty="Join a programme and your sessions will appear here." />
            <Section title="What do you want to do?">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/programmes" icon="grid" tone="emerald" label="Join a programme" hint="Browse what's open" />
                    <Tile href="/schedule" icon="calendar" tone="indigo" label="My schedule" hint="Classes and events" />
                    <Tile href="/requests/new" icon="chat" tone="amber" label="Get help" hint="Request or complaint" />
                    <Tile href="/announcements" icon="megaphone" tone="rose" label="News" hint="Latest announcements" />
                </div>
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
            <h1 className="text-2xl font-extrabold text-gray-900">Hello, {name.split(' ')[0]} 👋</h1>
            <p className="mb-5 mt-1 text-gray-500">{p.associations.length ? p.associations.map((a) => a.name).join(' · ') : 'You are not an executive of any association yet.'}</p>
            <Dues dues={p.dues} />
            <div className="grid grid-cols-2 gap-3">
                <Stat value={p.counts.programmes} label="Programmes" tone="emerald" icon="grid" />
                <Stat value={p.counts.proposals_pending} label="Proposals in review" tone="amber" icon="file" />
            </div>
            <Section title="Quick actions">
                <div className="grid grid-cols-2 gap-3">
                    <Tile href="/programmes/create" icon="plus" tone="emerald" label="New programme" hint="Add a draft" />
                    <Tile href="/proposals/new" icon="file" tone="indigo" label="Send a proposal" hint="Ask for approval" />
                    <Tile href="/announcements/create" icon="megaphone" tone="rose" label="Announce" hint="Tell your members" />
                    <Tile href="/proposals" icon="chart" tone="violet" label="My proposals" hint="See the status" />
                </div>
            </Section>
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
            <h1 className="text-2xl font-extrabold text-gray-900">Hello, {name.split(' ')[0]} 👋</h1>
            <p className="mb-5 mt-1 text-gray-500">Your programmes at a glance.</p>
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
                </div>
            </Section>
            <News news={p.news} />
        </>
    );
}

function AdminHome({ p }) {
    return (
        <>
            <h1 className="text-2xl font-extrabold text-gray-900">Student Affairs</h1>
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
                    <Tile href="/programmes/create" icon="plus" tone="emerald" label="New programme" hint="Create and publish" />
                    <Tile href="/announcements/create" icon="megaphone" tone="rose" label="Announce" hint="Message students" />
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

import { Head, Link } from '@inertiajs/react';
import { Avatar, Badge, Button, Empty, List, PageTitle, Row, Section } from '../../Components/ui';

const link = (g) => `/groups/${g.kind}/${g.id}`;

export default function Mine({ leading, coordinating = [], member, waiting, canCreateClub }) {
    return (
        <>
            <Head title="My groups" />
            <PageTitle title="My groups" subtitle="Where you lead and where you belong" action={<Link href="/groups" className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700">Browse</Link>} />
            {leading.length > 0 && (
                <Section title="I lead">
                    <div className="space-y-3">
                        {leading.map((g) => (
                            <div key={`${g.kind}${g.id}`} className="soft-shadow rounded-3xl bg-white p-4 ring-1 ring-black/[0.04]">
                                <Link href={link(g)} className="flex items-center gap-3">
                                    <Avatar name={g.name} logo={g.logo} size="h-14 w-14" />
                                    <div className="min-w-0 flex-1"><div className="line-clamp-2 font-bold text-gray-900">{g.name}</div><div className="text-sm text-gray-500">{g.label} · {g.members} member{g.members === 1 ? '' : 's'}</div></div>
                                    {g.status !== 'active' && <Badge tone="amber">{g.status}</Badge>}
                                </Link>
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <Button href={`${link(g)}/members`} variant="amber" className="!min-h-11 text-sm">People{g.pending > 0 ? ` (${g.pending} new)` : ''}</Button>
                                    <Button href={`${link(g)}/tools`} variant="soft" className="!min-h-11 text-sm">Set up</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    {canCreateClub && <div className="mt-3"><Button href="/clubs/new" variant="primary" className="w-full">Start a club</Button></div>}
                </Section>
            )}
            {coordinating.length > 0 && (
                <Section title="I coordinate">
                    <List>{coordinating.map((g) => <Row key={`${g.kind}${g.id}`} href={link(g)} icon="shield" tone="sky" title={g.name} meta={`${g.label} · ${g.members} member${g.members === 1 ? '' : 's'}`} />)}</List>
                </Section>
            )}
            <Section title="I belong to">
                {member.length ? <List>{member.map((g) => <Row key={`${g.kind}${g.id}`} href={link(g)} icon="users" tone="violet" title={g.name} meta={g.label} />)}</List>
                    : <Empty icon="users" title="You haven't joined a group yet" hint="Associations and clubs are a great way to meet people." action={<Button href="/groups">Find a group</Button>} />}
            </Section>
            {waiting.length > 0 && <Section title="Waiting for approval"><List>{waiting.map((g) => <Row key={`${g.kind}${g.id}`} href={link(g)} icon="clock" tone="amber" title={g.name} meta="Request sent" />)}</List></Section>}

        </>
    );
}

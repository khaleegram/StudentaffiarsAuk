import { Head } from '@inertiajs/react';
import { PageTitle, Tile } from '../../Components/ui';

export default function Index({ counts }) {
    return (
        <>
            <Head title="Admin" />
            <PageTitle title="Administration" subtitle="Manage people, associations and reports" />
            <div className="grid grid-cols-2 gap-3">
                <Tile href="/admin/invitations" icon="send" tone="violet" label="Invite" hint="Email a sign-up link" />
                <Tile href="/admin/users" icon="users" tone="indigo" label="People" hint={`${counts.users} accounts`} />
                <Tile href="/admin/groups" icon="heart" tone="rose" label="Clubs & associations" hint={`${counts.associations} associations`} badge={counts.pending_groups} />
                <Tile href="/admin/coordinators" icon="user" tone="sky" label="Coordinators" hint="Appoint to programmes" />
                <Tile href="/proposals" icon="file" tone="amber" label="Proposals" hint="Review ideas" badge={counts.pending_proposals} />
                <Tile href="/announcements/create" icon="megaphone" tone="emerald" label="Announce" hint="Message students" />
                <Tile href="/admin/reports" icon="chart" tone="violet" label="Reports" hint="Numbers and revenue" />
                <Tile href="/requests" icon="chat" tone="amber" label="Requests" hint="Help and complaints" badge={counts.open_requests} />
                <Tile href="/admin/chats" icon="chat" tone="emerald" label="Chats" hint="Make a chat, share a link" />
                <Tile href="/admin/audit" icon="shield" tone="gray" label="Activity log" hint="Who did what" />
            </div>
        </>
    );
}

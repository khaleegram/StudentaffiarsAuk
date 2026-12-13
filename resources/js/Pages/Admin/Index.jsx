import { Head, Link } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';

function Item({ href, icon, label, hint, badge }) {
    return (
        <Link href={href} className="flex min-h-[58px] items-center gap-3 py-2 active:opacity-70">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name={icon} className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">{label}</span><span className="block truncate text-[12.5px] text-zinc-500">{hint}</span></span>
            {badge > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gold-500 px-1.5 text-[12px] font-bold text-white">{badge}</span>}
            <Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
        </Link>
    );
}

function Group({ title, children }) {
    return (
        <section className="mt-5 first:mt-0">
            <h2 className="mb-1.5 px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{title}</h2>
            <div className="panel divide-y divide-zinc-100 px-4">{children}</div>
        </section>
    );
}

export default function Index({ counts }) {
    return (
        <>
            <Head title="Admin" />
            <h1 className="mb-4 text-[22px] font-bold tracking-tight text-zinc-900">Student Affairs office</h1>
            <Group title="Groups and programmes">
                <Item href="/admin/groups" icon="users" label="Clubs & associations" hint={`${counts.associations} association${counts.associations === 1 ? '' : 's'} · approve and set up`} badge={counts.pending_groups} />
                <Item href="/programmes" icon="grid" label="Programmes" hint="Create and manage" />
                <Item href="/proposals" icon="file" label="Proposals" hint="Ideas waiting for review" badge={counts.pending_proposals} />
                <Item href="/admin/coordinators" icon="user" label="Coordinators" hint="Appoint to programmes" />
            </Group>
            <Group title="People">
                <Item href="/admin/users" icon="shield" label="People" hint={`${counts.users} accounts · roles and access`} />
                <Item href="/admin/invitations" icon="send" label="Invite someone" hint="Email a sign-up link" />
            </Group>
            <Group title="Talk to students">
                <Item href="/requests" icon="chat" label="Help requests" hint="Questions, complaints, feedback" badge={counts.open_requests} />
                <Item href="/announcements/create" icon="megaphone" label="Announce" hint="Message students" />
                <Item href="/admin/help-qr" icon="qr" label="Help poster (QR)" hint="Print a code students scan for help" />
                <Item href="/admin/chats" icon="inbox" label="Chats" hint="Make a chat, share a link" />
            </Group>
            <Group title="Records">
                <Item href="/admin/reports" icon="chart" label="Reports" hint="Numbers and revenue" />
                <Item href="/admin/audit" icon="clock" label="Activity log" hint="Who did what" />
            </Group>
        </>
    );
}

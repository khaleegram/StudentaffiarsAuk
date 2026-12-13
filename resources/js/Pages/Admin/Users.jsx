import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { RoleCircles } from '../../Components/pickers';
import { Chip, PageTitle, Pager } from '../../Components/ui';

const ICON = { student: 'user', leader: 'flag', coordinator: 'attendance', admin: 'shield' };
const ROLE = { student: 'Student', leader: 'Leader', coordinator: 'Coordinator', admin: 'Admin' };
const initials = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

function Person({ u, roles }) {
    const [open, setOpen] = useState(false);
    const put = (data) => router.put(`/admin/users/${u.id}`, data, { preserveScroll: true });
    return (
        <li className="border-b border-zinc-100 last:border-0">
            <button onClick={() => setOpen((o) => !o)} className="flex min-h-[58px] w-full items-center gap-3 py-2 text-left active:opacity-70">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-bold ${u.is_active ? 'bg-brand-50 text-brand-800' : 'bg-zinc-100 text-zinc-400'}`}>{initials(u.name)}</span>
                <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[15px] font-semibold ${u.is_active ? 'text-zinc-900' : 'text-zinc-400'}`}>{u.name}</span>
                    <span className="block truncate text-xs text-zinc-500">{u.email}</span>
                </span>
                {!u.is_active && <span className="text-xs font-semibold text-rose-600">Disabled</span>}
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11.5px] font-semibold text-zinc-600">{ROLE[u.role]}</span>
            </button>
            {open && (
                <div className="mb-2.5 space-y-2.5 rounded-xl bg-zinc-50 p-3">
                    <div className="text-xs font-medium text-zinc-500">Role</div>
                    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">{roles.map((r) => <Chip key={r} active={u.role === r} onClick={() => u.role !== r && confirm(`Make ${u.name} a ${ROLE[r]}?`) && put({ role: r })}>{ROLE[r]}</Chip>)}</div>
                    <button onClick={() => put({ is_active: !u.is_active })} className={`min-h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold ring-1 ring-zinc-300 ${u.is_active ? 'text-rose-700' : 'text-brand-700'}`}>{u.is_active ? 'Disable this account' : 'Enable this account'}</button>
                </div>
            )}
        </li>
    );
}

export default function Users({ users, filters, roles, counts }) {
    const [q, setQ] = useState(filters.q ?? '');
    const go = (extra = {}) => router.get('/admin/users', { q, role: filters.role, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title="People" />
            <PageTitle title="People" back="/admin" subtitle="Tap someone to change their role or access" action={<Link href="/admin/invitations" aria-label="Invite someone" className="grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-white"><Glyph name="plus" weight="bold" className="h-5 w-5" /></Link>} />
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or reg. number" className="min-h-11 w-full border-0 bg-transparent text-[15px] outline-none" />
            </form>
            <div className="mt-3.5"><RoleCircles value={filters.role ?? ''} onChange={(v) => go({ role: v || undefined })} items={[['', 'Everyone', Object.values(counts ?? {}).reduce((a, b) => a + b, 0), 'users'], ...roles.map((r) => [r, `${ROLE[r]}s`, counts?.[r] ?? 0, ICON[r]])]} /></div>
            <ul className="panel mt-3 px-4">{users.data.map((u) => <Person key={u.id} u={u} roles={roles} />)}{!users.data.length && <li className="py-8 text-center text-sm text-zinc-500">No one matches.</li>}</ul>
            <Pager data={users} />
        </>
    );
}

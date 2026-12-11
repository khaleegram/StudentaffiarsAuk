import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Icon, List, PageTitle, Pager, Select } from '../../Components/ui';

const ROLE = { student: 'Student', leader: 'Leader', coordinator: 'Coordinator', admin: 'Admin' };

export default function Users({ users, filters, roles }) {
    const [q, setQ] = useState(filters.q);
        const go = (extra = {}) => router.get('/admin/users', { q, role: filters.role, ...extra }, { preserveState: true, replace: true });
    return (
        <>
            <Head title="People" />
            <PageTitle title="People" back="/admin" subtitle="Accounts and roles" />
            <form onSubmit={(e) => { e.preventDefault(); go(); }} className="relative mb-3">
                <Icon name="search" className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or ID" className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 shadow-sm outline-none ring-1 ring-gray-300 focus:ring-2 focus:ring-indigo-500" />
            </form>
            <Select value={filters.role} onChange={(e) => go({ role: e.target.value })}><option value="">All roles</option>{roles.map((r) => <option key={r} value={r}>{ROLE[r]}</option>)}</Select>
            <div className="mt-4">
                <List>{users.data.map((u) => (
                    <div key={u.id} className="py-3">
                        <div className="flex items-center gap-3">
                            <div className="min-w-0 flex-1"><div className="truncate font-semibold text-gray-900">{u.name}{!u.is_active && <span className="ml-2 text-xs font-bold text-rose-600">Disabled</span>}</div><div className="truncate text-sm text-gray-500">{u.email}</div></div>
                            <select value={u.role} onChange={(e) => router.put(`/admin/users/${u.id}`, { role: e.target.value }, { preserveScroll: true })} className="rounded-lg border-0 bg-gray-100 px-2 py-2 text-sm font-semibold">{roles.map((r) => <option key={r} value={r}>{ROLE[r]}</option>)}</select>
                            <button onClick={() => router.put(`/admin/users/${u.id}`, { is_active: !u.is_active }, { preserveScroll: true })} className={`min-h-10 rounded-lg px-3 text-sm font-bold ${u.is_active ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{u.is_active ? 'Disable' : 'Enable'}</button>
                        </div>
                    </div>
                ))}</List>
            </div>
            <Pager data={users} />
            <div className="mt-6"><Button href="/admin/invitations" className="w-full">Invite someone by email ✉️</Button></div>
        </>
    );
}

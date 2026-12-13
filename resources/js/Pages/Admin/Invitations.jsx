import { Head, router, useForm } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { RadioList } from '../../Components/pickers';
import { Button, Empty, Field, Input, PageTitle, Select } from '../../Components/ui';

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Coordinator', admin: 'Admin' };
const ABOUT = { student: ['Joins programmes and clubs', 'user'], leader: ['Runs a club or association', 'flag'], coordinator: ['Runs a programme for Student Affairs', 'attendance'], admin: ['Full access to everything', 'shield'] };
const STATE = { pending: 'text-gold-700', accepted: 'text-brand-700', expired: 'text-zinc-400' };

export default function Invitations({ roles, associations, invitations }) {
    const f = useForm({ email: '', role: 'leader', association_id: '', position: '' });
    return (
        <>
            <Head title="Invite someone" />
            <PageTitle title="Invite someone" back="/admin/users" subtitle="They get an email with a link to create their own account" />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/invitations', { preserveScroll: true, onSuccess: () => f.reset('email', 'position') }); }} className="panel space-y-4 p-4">
                <Field label="Their email" error={f.errors.email}><Input type="email" inputMode="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} placeholder="name@example.com" /></Field>
                <div>
                    <div className="mb-2 text-sm font-semibold text-zinc-800">What will they do?</div>
                    <RadioList value={f.data.role} onChange={(v) => f.setData('role', v)} items={roles.map((r) => [r, ROLE[r], ABOUT[r][0], ABOUT[r][1]])} />
                    {f.errors.role && <p className="mt-1 text-sm font-medium text-rose-600">{f.errors.role}</p>}
                </div>
                {f.data.role === 'leader' && (
                    <>
                        <Field label="Leader of which association?" hint="They become an executive of it." error={f.errors.association_id}>
                            <Select value={f.data.association_id} onChange={(e) => f.setData('association_id', e.target.value)}><option value="">Choose later</option>{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
                        </Field>
                        {f.data.association_id && <Field label="Position" error={f.errors.position}><Input value={f.data.position} onChange={(e) => f.setData('position', e.target.value)} placeholder="e.g. President" /></Field>}
                    </>
                )}
                <Button disabled={f.processing} className="w-full"><Glyph name="send" weight="fill" className="h-5 w-5" />Send invitation</Button>
            </form>

            <h2 className="mb-2 mt-6 px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Sent</h2>
            {invitations.length === 0 ? <Empty icon="send" title="Nothing sent yet" hint="Invitations you send show up here." /> : (
                <ul className="panel px-4">
                    {invitations.map((i) => (
                        <li key={i.id} className="flex min-h-[58px] items-center gap-3 border-b border-zinc-100 py-2 last:border-0">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500"><Glyph name="mail" className="h-5 w-5" /></span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-[15px] font-semibold text-zinc-900">{i.email}</span>
                                <span className="block truncate text-xs text-zinc-500">{ROLE[i.role]}{i.association ? ` · ${i.association}` : ''} · <span className={`font-semibold ${STATE[i.status] ?? ''}`}>{i.status === 'pending' ? `expires ${i.expires}` : i.status}</span></span>
                            </span>
                            {i.status === 'pending' && <button onClick={() => router.delete(`/admin/invitations/${i.id}`, { preserveScroll: true })} aria-label={`Cancel invitation to ${i.email}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-rose-600 active:bg-rose-50"><Glyph name="close" weight="bold" className="h-4 w-4" /></button>}
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

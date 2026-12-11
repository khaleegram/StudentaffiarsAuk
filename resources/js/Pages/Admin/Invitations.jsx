import { Head, router, useForm } from '@inertiajs/react';
import { Badge, Button, Empty, Field, Input, List, PageTitle, Row, Section, Select } from '../../Components/ui';

const ROLE = { student: 'Student', leader: 'Student Leader', coordinator: 'Coordinator', admin: 'Admin' };
const TONE = { pending: 'amber', accepted: 'emerald', expired: 'gray' };

export default function Invitations({ roles, associations, invitations }) {
    const f = useForm({ email: '', role: 'leader', association_id: '', position: '' });
    return (
        <>
            <Head title="Invite people" />
            <PageTitle title="Invite people" back="/admin" subtitle="We email them a link to create their own account" />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/invitations', { preserveScroll: true, onSuccess: () => f.reset('email', 'position') }); }} className="glow-card space-y-3 rounded-3xl bg-white p-4 ring-1 ring-violet-100">
                <Field label="Their email" error={f.errors.email}><Input type="email" inputMode="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} placeholder="name@example.com" /></Field>
                <Field label="Role" error={f.errors.role}><Select value={f.data.role} onChange={(e) => f.setData('role', e.target.value)}>{roles.map((r) => <option key={r} value={r}>{ROLE[r]}</option>)}</Select></Field>
                {f.data.role === 'leader' && (
                    <>
                        <Field label="Association" hint="They will become an executive of it." error={f.errors.association_id}>
                            <Select value={f.data.association_id} onChange={(e) => f.setData('association_id', e.target.value)}><option value="">Choose later</option>{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
                        </Field>
                        {f.data.association_id && <Field label="Position" error={f.errors.position}><Input value={f.data.position} onChange={(e) => f.setData('position', e.target.value)} placeholder="e.g. President" /></Field>}
                    </>
                )}
                <Button disabled={f.processing} className="w-full">Send invitation ✉️</Button>
            </form>
            <Section title="Sent invitations">
                {invitations.length === 0 ? <Empty icon="send" title="Nothing sent yet" hint="Invitations you send will show up here." /> : (
                    <List>{invitations.map((i) => (
                        <Row key={i.id} icon="send" tone={TONE[i.status] === 'emerald' ? 'emerald' : 'violet'} title={i.email} meta={`${ROLE[i.role]}${i.association ? ' · ' + i.association : ''} · ${i.status === 'pending' ? 'expires ' + i.expires : i.status}`}
                            right={<>{<Badge tone={TONE[i.status]}>{i.status}</Badge>}{i.status === 'pending' && <button onClick={() => router.delete(`/admin/invitations/${i.id}`, { preserveScroll: true })} className="min-h-10 rounded-lg bg-rose-50 px-3 text-sm font-bold text-rose-700">Cancel</button>}</>} />
                    ))}</List>
                )}
            </Section>
        </>
    );
}

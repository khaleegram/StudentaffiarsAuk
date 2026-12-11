import { Head, router, useForm } from '@inertiajs/react';
import { Badge, Button, Empty, Field, Input, List, PageTitle, Row, Section } from '../../Components/ui';

export default function Association({ association, members }) {
    const f = useForm({ email: '', position: 'Member', is_executive: false, tenure_end: '' });
    return (
        <>
            <Head title={association.name} />
            <PageTitle title={association.name} back="/admin/associations" subtitle={association.description} />
            <Section title="Members and executives">
                {members.length ? <List>{members.map((m) => (
                    <Row key={m.id} icon="user" tone={m.is_executive ? 'amber' : 'sky'} title={m.name} meta={`${m.position}${m.tenure_end ? ' · until ' + m.tenure_end : ''}`}
                        right={<><Badge tone={m.is_executive ? 'amber' : 'gray'}>{m.is_executive ? 'Executive' : 'Member'}</Badge><button onClick={() => confirm(`Remove ${m.name}?`) && router.delete(`/admin/memberships/${m.id}`, { preserveScroll: true })} className="px-1 text-sm font-semibold text-rose-600">Remove</button></>} />
                ))}</List> : <Empty icon="users" title="No members yet" />}
            </Section>
            <Section title="Add a member">
                <form onSubmit={(e) => { e.preventDefault(); f.post(`/admin/associations/${association.id}/members`, { preserveScroll: true, onSuccess: () => f.reset('email') }); }} className="space-y-3">
                    <Field label="Their email" error={f.errors.email} hint="They must already have an account."><Input type="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
                    <Field label="Position" error={f.errors.position}><Input value={f.data.position} onChange={(e) => f.setData('position', e.target.value)} placeholder="President, Secretary, Member…" /></Field>
                    <label className="flex min-h-12 items-center gap-3 rounded-xl bg-white px-4 shadow-sm ring-1 ring-gray-300"><input type="checkbox" className="h-5 w-5" checked={f.data.is_executive} onChange={(e) => f.setData('is_executive', e.target.checked)} /><span className="font-semibold">This person is an executive</span></label>
                    {f.data.is_executive && <Field label="Tenure ends (optional)"><Input type="date" value={f.data.tenure_end} onChange={(e) => f.setData('tenure_end', e.target.value)} /></Field>}
                    <Button variant="indigo" disabled={f.processing} className="w-full">Save member</Button>
                </form>
            </Section>
        </>
    );
}

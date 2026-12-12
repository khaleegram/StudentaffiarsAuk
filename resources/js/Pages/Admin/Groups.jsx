import { Head, Link, router, useForm } from '@inertiajs/react';
import { Badge, Button, Card, Empty, Field, Input, List, PageTitle, Section, Select, Textarea } from '../../Components/ui';

const TONE = { active: 'emerald', pending: 'amber', suspended: 'rose' };

function Row({ g }) {
    const set = (status) => router.put(`/admin/groups/${g.kind}/${g.id}/status`, { status }, { preserveScroll: true });
    return (
        <div className="py-3">
            <Link href={`/groups/${g.kind}/${g.id}`} className="flex items-start justify-between gap-2">
                <div className="min-w-0"><div className="line-clamp-2 font-bold text-gray-900">{g.name}</div><div className="text-sm text-gray-500">{g.parent ? `Under ${g.parent} · ` : g.kind === 'clubs' ? 'Independent · ' : ''}{g.members} member{g.members === 1 ? '' : 's'}{g.by ? ` · by ${g.by}` : ''}</div></div>
                <Badge tone={TONE[g.status]}>{g.status}</Badge>
            </Link>
            <div className="mt-2 flex gap-2">
                {g.status !== 'active' && <button onClick={() => set('active')} className="min-h-10 rounded-full bg-emerald-100 px-4 text-sm font-semibold text-emerald-800">{g.status === 'pending' ? 'Approve' : 'Reactivate'}</button>}
                {g.status === 'active' && <button onClick={() => confirm(`Suspend ${g.name}?`) && set('suspended')} className="min-h-10 rounded-full bg-rose-100 px-4 text-sm font-semibold text-rose-700">Suspend</button>}
                <Link href={`/groups/${g.kind}/${g.id}/members`} className="inline-flex min-h-10 items-center rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">People</Link>
            </div>
        </div>
    );
}

export default function Groups({ types, associations, clubs }) {
    const f = useForm({ name: '', type: 'general', description: '' });
    const pending = clubs.filter((c) => c.status === 'pending');
    return (
        <>
            <Head title="Clubs and associations" />
            <PageTitle title="Clubs and associations" back="/admin" subtitle="Approve, suspend and set up groups" />
            {pending.length > 0 && <Section title={`Waiting for approval (${pending.length})`}><List>{pending.map((g) => <Row key={g.id} g={g} />)}</List></Section>}
            <Section title="Associations">
                {associations.length ? <List>{associations.map((g) => <Row key={g.id} g={g} />)}</List> : <Empty icon="users" title="No associations yet" />}
                <Card className="mt-3">
                    <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/associations'); }} className="space-y-3">
                        <div className="font-bold text-gray-900">New association</div>
                        <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
                        <Field label="Type" error={f.errors.type}><Select value={f.data.type} onChange={(e) => f.setData('type', e.target.value)}>{Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                        <Field label="About (optional)" error={f.errors.description}><Textarea rows={3} value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
                        <Button disabled={f.processing} className="w-full">Create, then add leaders</Button>
                    </form>
                </Card>
            </Section>
            <Section title="Clubs">{clubs.filter((c) => c.status !== 'pending').length ? <List>{clubs.filter((c) => c.status !== 'pending').map((g) => <Row key={g.id} g={g} />)}</List> : <Empty icon="heart" title="No clubs yet" />}</Section>
        </>
    );
}

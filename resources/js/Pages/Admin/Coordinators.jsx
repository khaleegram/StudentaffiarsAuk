import { Head, useForm } from '@inertiajs/react';
import { Button, Empty, Field, Input, List, PageTitle, Row, Section, Select } from '../../Components/ui';

export default function Coordinators({ coordinators, programmes }) {
    const f = useForm({ email: '', programme_id: programmes[0]?.id ?? '' });
    return (
        <>
            <Head title="Coordinators" />
            <PageTitle title="Coordinators" back="/admin" subtitle="Appoint someone to run a programme" />
            {coordinators.length ? <List>{coordinators.map((c) => <Row key={c.id} icon="user" tone="sky" title={c.name} meta={c.programmes.length ? c.programmes.join(', ') : 'No programme yet'} />)}</List> : <Empty icon="user" title="No coordinators yet" />}
            <Section title="Appoint a coordinator">
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/coordinators', { preserveScroll: true, onSuccess: () => f.reset('email') }); }} className="space-y-3">
                    <Field label="Their email" error={f.errors.email} hint="They must already have an account."><Input type="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
                    <Field label="Programme" error={f.errors.programme_id}><Select value={f.data.programme_id} onChange={(e) => f.setData('programme_id', e.target.value)}>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>
                    <Button variant="indigo" disabled={f.processing} className="w-full">Appoint</Button>
                </form>
            </Section>
        </>
    );
}

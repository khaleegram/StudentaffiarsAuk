import { Head, useForm } from '@inertiajs/react';
import { Badge, Button, Empty, Field, Input, List, PageTitle, Row, Section, Textarea } from '../../Components/ui';

export default function Associations({ associations }) {
    const f = useForm({ name: '', description: '' });
    return (
        <>
            <Head title="Associations" />
            <PageTitle title="Associations" back="/admin" subtitle="Student clubs and societies" />
            {associations.length ? <List>{associations.map((a) => <Row key={a.id} href={`/admin/associations/${a.id}`} icon="heart" tone="rose" title={a.name} meta={`${a.members} member${a.members === 1 ? '' : 's'}`} />)}</List> : <Empty icon="heart" title="No associations yet" />}
            <Section title="Add an association">
                <form onSubmit={(e) => { e.preventDefault(); f.post('/admin/associations'); }} className="space-y-3">
                    <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
                    <Field label="About (optional)"><Textarea rows={3} value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
                    <Button disabled={f.processing} className="w-full">Create association</Button>
                </form>
            </Section>
        </>
    );
}

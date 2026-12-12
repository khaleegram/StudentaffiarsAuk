import { Head, useForm } from '@inertiajs/react';
import { Button, Field, Input, PageTitle, Select, Textarea } from '../../Components/ui';

export default function Create({ programmes, associations, clubs = [], audiences }) {
    const f = useForm({ title: '', body: '', audience: 'all', programme_id: '', association_id: '', club_id: '' });
    // One target at a time: choosing a programme or association overrides the audience.
    const target = f.data.programme_id ? 'p' : (f.data.association_id || f.data.club_id) ? 'a' : 'audience';
    return (
        <>
            <Head title="New announcement" />
            <PageTitle title="New announcement" back="/announcements" subtitle="Everyone who should see it gets an alert." />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/announcements'); }} className="space-y-4">
                <Field label="Title" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
                <Field label="Message" error={f.errors.body}><Textarea rows={6} value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
                {programmes.length > 0 && <Field label="Send to people in a programme" error={f.errors.programme_id}><Select value={f.data.programme_id} onChange={(e) => f.setData({ ...f.data, programme_id: e.target.value, association_id: '', club_id: '' })}><option value="">—</option>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>}
                {associations.length > 0 && <Field label="Or send to an association's members" error={f.errors.association_id}><Select value={f.data.association_id} onChange={(e) => f.setData({ ...f.data, association_id: e.target.value, programme_id: '', club_id: '' })}><option value="">—</option>{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>}
                {clubs.length > 0 && <Field label="Or send to a club's members" error={f.errors.club_id}><Select value={f.data.club_id} onChange={(e) => f.setData({ ...f.data, club_id: e.target.value, programme_id: '', association_id: '' })}><option value="">—</option>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>}
                {audiences && target === 'audience' && <Field label="Or send to a whole group"><Select value={f.data.audience} onChange={(e) => f.setData('audience', e.target.value)}><option value="all">Everyone</option><option value="students">All students</option><option value="leaders">Student leaders</option><option value="coordinators">Coordinators</option></Select></Field>}
                <Button disabled={f.processing} className="w-full">Send announcement</Button>
            </form>
        </>
    );
}

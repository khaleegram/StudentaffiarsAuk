import { Head, useForm } from '@inertiajs/react';
import { Button, Field, Input, PageTitle, Select, Textarea } from '../../Components/ui';

export default function Form({ programme, groups, coordinators, canPublish }) {
    const edit = !!programme;
    const f = useForm({
        title: programme?.title ?? '', description: programme?.description ?? '', venue: programme?.venue ?? '', status: programme?.status ?? 'draft',
        capacity: programme?.capacity ?? '', fee: programme?.fee ?? 0, billing_period: programme?.billing_period ?? '',
        starts_at: programme?.starts_at ?? '', ends_at: programme?.ends_at ?? '', group: programme?.club_id ? `club:${programme.club_id}` : programme?.association_id ? `association:${programme.association_id}` : (groups[0]?.value ?? ''),
        coordinator_id: programme?.coordinator_id ?? '', banner: null,
    });
    const set = (k) => (e) => f.setData(k, e.target.value);
    f.transform((d) => { const [kind, id] = (d.group || ':').split(':'); const { group, ...rest } = d; return { ...rest, association_id: kind === 'association' ? id : '', club_id: kind === 'club' ? id : '' }; });
    const submit = (e) => { e.preventDefault(); f.post(edit ? `/programmes/${programme.id}` : '/programmes', { forceFormData: true }); };

    return (
        <>
            <Head title={edit ? 'Edit programme' : 'New programme'} />
            <PageTitle title={edit ? 'Edit programme' : 'New programme'} back={edit ? `/programmes/${programme.id}` : '/programmes'} />
            <form onSubmit={submit} className="space-y-4">
                <Field label="Name" error={f.errors.title}><Input value={f.data.title} onChange={set('title')} /></Field>
                <Field label="What is it about?" error={f.errors.description}><Textarea value={f.data.description} onChange={set('description')} /></Field>
                <Field label="Venue" error={f.errors.venue}><Input value={f.data.venue} onChange={set('venue')} /></Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Starts" error={f.errors.starts_at}><Input type="datetime-local" value={f.data.starts_at} onChange={set('starts_at')} /></Field>
                    <Field label="Ends" error={f.errors.ends_at}><Input type="datetime-local" value={f.data.ends_at} onChange={set('ends_at')} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Fee (₦)" hint="0 = free" error={f.errors.fee}><Input type="number" min="0" inputMode="decimal" value={f.data.fee} onChange={set('fee')} /></Field>
                    <Field label="Max people" hint="Empty = no limit" error={f.errors.capacity}><Input type="number" min="1" inputMode="numeric" value={f.data.capacity} onChange={set('capacity')} /></Field>
                </div>
                {Number(f.data.fee) > 0 && (
                    <Field label="How is it paid?"><Select value={f.data.billing_period} onChange={set('billing_period')}><option value="">One-time, when joining</option><option value="monthly">Every month (dues)</option></Select></Field>
                )}
                {groups.length > 0 && !edit && <Field label="Which group is this for?" error={f.errors.association_id || f.errors.club_id}><Select value={f.data.group} onChange={set('group')}>{coordinators.length > 0 && <option value="">No group</option>}{groups.map((g) => <option key={g.value} value={g.value}>{g.name}</option>)}</Select></Field>}
                {coordinators.length > 0 && <Field label="Coordinator"><Select value={f.data.coordinator_id} onChange={set('coordinator_id')}><option value="">Not assigned</option>{coordinators.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>}
                {canPublish ? (
                    <Field label="Status" hint="Only 'Open' programmes can be joined by students."><Select value={f.data.status} onChange={set('status')}><option value="draft">Draft (hidden)</option><option value="open">Open for registration</option><option value="closed">Closed</option><option value="archived">Archived</option></Select></Field>
                ) : <p className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">Saved as a draft. Student Affairs will review and publish it.</p>}
                <Field label="Banner image (optional)" hint="Photos are shrunk automatically to save data." error={f.errors.banner}>
                    <input type="file" accept="image/*" onChange={(e) => f.setData('banner', e.target.files[0])} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2.5 file:font-bold file:text-indigo-700" />
                </Field>
                <Button disabled={f.processing} className="w-full">{edit ? 'Save changes' : 'Create programme'}</Button>
            </form>
        </>
    );
}

import { Head, useForm } from '@inertiajs/react';
import { Button, Field, Input, PageTitle, Select, Textarea } from '../../Components/ui';

export default function Create({ associations }) {
    const f = useForm({ association_id: associations[0]?.id ?? '', title: '', summary: '', document: null });
    return (
        <>
            <Head title="New proposal" />
            <PageTitle title="New proposal" back="/proposals" subtitle="Student Affairs will review it and reply." />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/proposals', { forceFormData: true }); }} className="space-y-4">
                {associations.length > 1 && <Field label="Association"><Select value={f.data.association_id} onChange={(e) => f.setData('association_id', e.target.value)}>{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>}
                <Field label="Event or programme name" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
                <Field label="Describe your idea" hint="What, when, who it is for, and roughly what it needs." error={f.errors.summary}><Textarea rows={7} value={f.data.summary} onChange={(e) => f.setData('summary', e.target.value)} /></Field>
                <Field label="Supporting document (optional)" hint="PDF, Word or image, up to 5 MB. Only you and Student Affairs can open it." error={f.errors.document}>
                    <input type="file" accept=".pdf,.doc,.docx,image/*" onChange={(e) => f.setData('document', e.target.files[0])} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2.5 file:font-bold file:text-indigo-700" />
                </Field>
                <Button disabled={f.processing} className="w-full">Submit proposal</Button>
            </form>
        </>
    );
}

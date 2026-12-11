import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, Icon, Input, PageTitle, Segmented, Select, Textarea } from '../../Components/ui';

const HINT = { request: 'Ask for something, like a letter, a document or an appointment.', complaint: 'Tell us what went wrong so we can fix it.', feedback: 'Share an idea or say what you think.' };

export default function Create({ me, categories, programmes }) {
    const f = useForm({ type: 'request', category: 'academic', priority: 'normal', subject: '', body: '', contact_phone: me.phone ?? '', programme_id: '', student_id: '', attachments: [] });
    const set = (k) => (e) => f.setData(k, e.target.value);
    return (
        <>
            <Head title="Get help" />
            <PageTitle title="Get help" back="/requests" subtitle="Student Affairs will reply here." />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/requests', { forceFormData: true }); }} className="space-y-4">
                <Card className="bg-emerald-100 !ring-0">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">Sending as</div>
                    <div className="text-lg font-bold text-gray-900">{me.name}</div>
                    {me.student_id ? <div className="font-semibold text-emerald-800">Reg. no. {me.student_id}</div> : (
                        <div className="mt-2"><Field label="Your registration number" error={f.errors.student_id} hint="We attach this to every request. You only enter it once."><Input value={f.data.student_id} onChange={set('student_id')} placeholder="AUK/2024/0001" autoCapitalize="characters" /></Field></div>
                    )}
                </Card>

                <Segmented options={[['request', 'Request'], ['complaint', 'Complaint'], ['feedback', 'Feedback']]} value={f.data.type} onChange={(v) => f.setData('type', v)} />
                <p className="text-sm text-gray-600">{HINT[f.data.type]}</p>

                <Field label="What is it about?" error={f.errors.category}><Select value={f.data.category} onChange={set('category')}>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                {programmes.length > 0 && <Field label="Related programme (optional)" error={f.errors.programme_id}><Select value={f.data.programme_id} onChange={set('programme_id')}><option value="">Not about a programme</option>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>}
                <Field label="Short title" error={f.errors.subject}><Input value={f.data.subject} onChange={set('subject')} placeholder="e.g. Letter of recommendation" /></Field>
                <Field label="Tell us more" error={f.errors.body}><Textarea rows={6} value={f.data.body} onChange={set('body')} /></Field>
                <Field label="Phone number we can call" error={f.errors.contact_phone}><Input type="tel" inputMode="tel" value={f.data.contact_phone} onChange={set('contact_phone')} /></Field>

                <Field label="Is it urgent?">
                    <Segmented options={[['normal', 'Not urgent'], ['urgent', 'Urgent']]} value={f.data.priority} onChange={(v) => f.setData('priority', v)} />
                </Field>

                <Field label="Add files (optional)" error={f.errors.attachments || f.errors['attachments.0']} hint="Up to 3 files: photos, PDF or Word. 5 MB each.">
                    <input type="file" multiple accept=".pdf,.doc,.docx,image/*" onChange={(e) => f.setData('attachments', Array.from(e.target.files).slice(0, 3))} className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-gray-100 file:px-4 file:py-2.5 file:font-semibold file:text-gray-700" />
                </Field>
                {f.progress && <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full bg-emerald-600" style={{ width: `${f.progress.percentage}%` }} /></div>}
                <Button disabled={f.processing} className="w-full"><Icon name="send" className="h-5 w-5" />Send</Button>
            </form>
        </>
    );
}

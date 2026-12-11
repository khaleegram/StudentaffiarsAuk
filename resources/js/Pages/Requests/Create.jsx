import { Head, useForm } from '@inertiajs/react';
import { Button, Field, Input, PageTitle, Segmented, Textarea } from '../../Components/ui';

const HINT = { request: 'Ask for something, like a letter or an appointment.', complaint: 'Tell us what went wrong so we can fix it.', feedback: 'Share an idea or say what you think.' };

export default function Create() {
    const f = useForm({ type: 'request', subject: '', body: '' });
    return (
        <>
            <Head title="Get help" />
            <PageTitle title="Get help" back="/requests" subtitle="Student Affairs will reply here." />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/requests'); }} className="space-y-4">
                <Segmented options={[['request', 'Request'], ['complaint', 'Complaint'], ['feedback', 'Feedback']]} value={f.data.type} onChange={(v) => f.setData('type', v)} />
                <p className="text-sm text-gray-500">{HINT[f.data.type]}</p>
                <Field label="Short title" error={f.errors.subject}><Input value={f.data.subject} onChange={(e) => f.setData('subject', e.target.value)} /></Field>
                <Field label="Tell us more" error={f.errors.body}><Textarea rows={6} value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
                <Button disabled={f.processing} className="w-full">Send</Button>
            </form>
        </>
    );
}

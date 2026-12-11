import { Head, router, useForm } from '@inertiajs/react';
import PushSetup from '../Components/PushSetup';
import { Badge, Button, Card, Field, Input, PageTitle, Section } from '../Components/ui';

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs admin' };

export default function Profile({ profile }) {
    const info = useForm({ name: profile.name, phone: profile.phone ?? '', student_id: '' });
    const pw = useForm({ current_password: '', password: '', password_confirmation: '' });
    return (
        <>
            <Head title="Profile" />
            <PageTitle title={profile.name} subtitle={profile.email} action={<Badge tone="indigo">{ROLE[profile.role]}</Badge>} />
            <PushSetup />
            <Section title="My details">
                <form onSubmit={(e) => { e.preventDefault(); info.put('/profile'); }} className="space-y-4">
                    <Field label="Full name" error={info.errors.name}><Input value={info.data.name} onChange={(e) => info.setData('name', e.target.value)} /></Field>
                    <Field label="Phone" error={info.errors.phone}><Input type="tel" inputMode="tel" value={info.data.phone} onChange={(e) => info.setData('phone', e.target.value)} /></Field>
                    {profile.student_id ? <Field label="Registration number" hint="Ask Student Affairs if this needs to change."><Input value={profile.student_id} disabled /></Field> : profile.role === 'student' && <Field label="Registration number" error={info.errors.student_id} hint="Needed for requests and programmes."><Input value={info.data.student_id} onChange={(e) => info.setData('student_id', e.target.value)} placeholder="AUK/2024/0001" /></Field>}
                    <Button disabled={info.processing} className="w-full">Save</Button>
                </form>
            </Section>
            <Section title="Change password">
                <form onSubmit={(e) => { e.preventDefault(); pw.put('/profile/password', { onSuccess: () => pw.reset() }); }} className="space-y-4">
                    <Field label="Current password" error={pw.errors.current_password}><Input type="password" autoComplete="current-password" value={pw.data.current_password} onChange={(e) => pw.setData('current_password', e.target.value)} /></Field>
                    <Field label="New password" error={pw.errors.password}><Input type="password" autoComplete="new-password" value={pw.data.password} onChange={(e) => pw.setData('password', e.target.value)} /></Field>
                    <Field label="Repeat new password"><Input type="password" autoComplete="new-password" value={pw.data.password_confirmation} onChange={(e) => pw.setData('password_confirmation', e.target.value)} /></Field>
                    <Button variant="indigo" disabled={pw.processing} className="w-full">Change password</Button>
                </form>
            </Section>
            <Button variant="danger" className="mt-8 w-full" onClick={() => router.post('/logout')}>Sign out</Button>
        </>
    );
}

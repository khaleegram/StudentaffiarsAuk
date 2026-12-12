import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, GenderPick, Input } from '../../Components/ui';
import { AuthShell } from './Login';

const ROLE = { student: 'Student', leader: 'Student Leader', coordinator: 'Programme Coordinator', admin: 'Student Affairs Admin' };

export default function Invite({ token, invite }) {
    const { data, setData, post, processing, errors } = useForm({ name: '', student_id: '', gender: '', phone: '', password: '', password_confirmation: '' });
    if (!invite) {
        return (
            <AuthShell title="Link expired" subtitle="AUK Student Affairs">
                <Head title="Invitation" />
                <p className="text-center text-gray-600">This invitation has been used or has expired. Ask Student Affairs to send you a new one.</p>
                <Button href="/login" className="mt-5 w-full">Go to sign in</Button>
            </AuthShell>
        );
    }
    return (
        <AuthShell title="You're in!" subtitle="Finish your account">
            <Head title="Create your account" />
            <div className="mb-5 rounded-2xl bg-brand-50 p-4 text-center">
                <div className="text-sm font-semibold text-gray-500">{invite.email}</div>
                <div className="mt-1 text-lg font-bold text-brand-800">{ROLE[invite.role]}</div>
                {invite.association && <div className="text-sm font-semibold text-brand-700">{invite.association}</div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); post(`/invite/${token}`); }} className="space-y-4">
                <Field label="Your full name" error={errors.name}><Input autoComplete="name" value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <GenderPick value={data.gender} onChange={(v) => setData('gender', v)} error={errors.gender} />
                {invite.role === 'student' && <Field label="Registration number" error={errors.student_id}><Input value={data.student_id} onChange={(e) => setData('student_id', e.target.value)} placeholder="AUK/2024/0001" /></Field>}
                <Field label="Phone (optional)" error={errors.phone}><Input type="tel" inputMode="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} /></Field>
                <Field label="Choose a password" hint="At least 8 characters." error={errors.password}><Input type="password" autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <Field label="Type it again"><Input type="password" autoComplete="new-password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} /></Field>
                <Button disabled={processing} className="w-full">Create my account</Button>
            </form>
        </AuthShell>
    );
}

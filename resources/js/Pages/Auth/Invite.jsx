import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';
import { AuthShell } from './Login';

const ROLE = { student: 'Student', leader: 'Student Leader', coordinator: 'Programme Coordinator', admin: 'Student Affairs Admin' };

export default function Invite({ token, invite }) {
    const { data, setData, post, processing, errors } = useForm({ name: '', phone: '', password: '', password_confirmation: '' });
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
        <AuthShell title="You're in! 🎉" subtitle="Finish your account">
            <Head title="Create your account" />
            <div className="mb-5 rounded-2xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-4 text-center ring-1 ring-violet-100">
                <div className="text-sm font-semibold text-gray-500">{invite.email}</div>
                <div className="mt-1 text-lg font-black text-violet-700">{ROLE[invite.role]}</div>
                {invite.association && <div className="text-sm font-bold text-fuchsia-600">{invite.association}</div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); post(`/invite/${token}`); }} className="space-y-4">
                <Field label="Your full name" error={errors.name}><Input autoComplete="name" value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <Field label="Phone (optional)" error={errors.phone}><Input type="tel" inputMode="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} /></Field>
                <Field label="Choose a password" hint="At least 8 characters." error={errors.password}><Input type="password" autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <Field label="Type it again"><Input type="password" autoComplete="new-password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} /></Field>
                <Button disabled={processing} className="w-full">Create my account</Button>
            </form>
        </AuthShell>
    );
}

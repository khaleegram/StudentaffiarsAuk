import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, GenderPick, Input, RegInput } from '../../Components/ui';
import { AuthArt, AuthShell } from './Login';

const ROLE = { student: 'Student', leader: 'Student Leader', coordinator: 'Programme Coordinator', admin: 'Student Affairs Admin' };

export default function Invite({ token, invite }) {
    const { data, setData, post, processing, errors } = useForm({ name: '', student_id: '', gender: '', phone: '', password: '', password_confirmation: '' });
    if (!invite) {
        return (
            <AuthShell title="Link expired" subtitle="This invitation can't be used any more">
                <Head title="Invitation" />
                <AuthArt kind="expired" />
                <p className="text-center text-zinc-600">This invitation has been used or has expired. Ask Student Affairs to send you a new one.</p>
                <Button href="/login" className="mt-6 w-full min-h-[52px] text-base">Go to sign in</Button>
            </AuthShell>
        );
    }
    return (
        <AuthShell title="You're in!" subtitle="Set a name and password to finish your account">
            <Head title="Create your account" />
            <div className="mb-6 flex items-center gap-4 border-b border-zinc-200 pb-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f7550] to-[#123d29] text-xl font-extrabold text-white">{(invite.email || '?')[0].toUpperCase()}</span>
                <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-zinc-500">{invite.email}</div>
                    <div className="text-lg font-extrabold leading-tight text-brand-800">{ROLE[invite.role]}</div>
                    {invite.association && <div className="text-sm font-semibold text-[#8f6212]">{invite.association}</div>}
                </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); post(`/invite/${token}`); }} className="space-y-4">
                <Field label="Your full name" error={errors.name}><Input autoComplete="name" value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <GenderPick value={data.gender} onChange={(v) => setData('gender', v)} error={errors.gender} />
                {invite.role === 'student' && <Field label="Registration number" error={errors.student_id}><RegInput value={data.student_id} onChange={(v) => setData('student_id', v)} /></Field>}
                <Field label="Phone (optional)" error={errors.phone}><Input type="tel" inputMode="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} /></Field>
                <Field label="Choose a password" hint="At least 8 characters." error={errors.password}><Input type="password" autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <Field label="Type it again"><Input type="password" autoComplete="new-password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} /></Field>
                <Button disabled={processing} className="w-full min-h-[52px] text-base">Create my account</Button>
            </form>
        </AuthShell>
    );
}

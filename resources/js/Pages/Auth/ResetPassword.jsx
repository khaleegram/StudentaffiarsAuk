import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';
import { AuthShell } from './Login';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors } = useForm({ token, email, password: '', password_confirmation: '' });
    return (
        <AuthShell title="New password" subtitle="Make it a good one">
            <Head title="Choose a new password" />
            <form onSubmit={(e) => { e.preventDefault(); post('/reset-password'); }} className="space-y-4">
                <Field label="Email" error={errors.email}><Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} /></Field>
                <Field label="New password" hint="At least 8 characters." error={errors.password}><Input type="password" autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <Field label="Type it again"><Input type="password" autoComplete="new-password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} /></Field>
                <Button disabled={processing} className="w-full min-h-[52px] text-base">Save new password</Button>
                <p className="text-center"><Link href="/forgot-password" className="text-sm font-semibold text-brand-700">Need a new link?</Link></p>
            </form>
        </AuthShell>
    );
}

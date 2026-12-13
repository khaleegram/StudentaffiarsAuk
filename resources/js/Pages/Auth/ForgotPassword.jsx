import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';
import { AuthArt, AuthShell } from './Login';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ email: '' });
    return (
        <AuthShell title="Forgot it?" subtitle="No stress. We'll email you a reset link.">
            <Head title="Reset password" />
            {flash?.success ? (
                <div className="space-y-4 text-center">
                    <AuthArt kind="sent" />
                    <h2 className="text-xl font-extrabold text-zinc-900">Check your inbox</h2>
                    <p className="text-zinc-600">{flash.success}</p>
                    <p className="text-[13px] text-zinc-500">Nothing there? Look in spam, or wait a minute and try again.</p>
                    <Button href="/login" variant="soft" className="w-full">Back to sign in</Button>
                </div>
            ) : (
                <form onSubmit={(e) => { e.preventDefault(); post('/forgot-password'); }} className="space-y-4">
                    <AuthArt kind="key" />
                    <p className="text-center text-zinc-600">Type your email and we'll send you a link to choose a new password.</p>
                    <Field label="Email" error={errors.email}><Input type="email" inputMode="email" autoComplete="username" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="you@example.com" /></Field>
                    <Button disabled={processing} className="w-full min-h-[52px] text-base">Send me the link</Button>
                    <p className="text-center"><Link href="/login" className="text-sm font-semibold text-brand-700">Back to sign in</Link></p>
                </form>
            )}
        </AuthShell>
    );
}

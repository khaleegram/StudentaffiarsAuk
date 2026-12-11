import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, Icon, Input } from '../../Components/ui';
import { AuthShell } from './Login';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ email: '' });
    return (
        <AuthShell title="Forgot it?" subtitle="No stress, we'll fix it">
            <Head title="Reset password" />
            {flash?.success ? (
                <div className="space-y-4 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><Icon name="send" className="h-7 w-7" /></div>
                    <p className="font-semibold text-gray-700">{flash.success}</p>
                    <Button href="/login" variant="soft" className="w-full">Back to sign in</Button>
                </div>
            ) : (
                <form onSubmit={(e) => { e.preventDefault(); post('/forgot-password'); }} className="space-y-4">
                    <p className="text-gray-600">Type your email and we'll send you a link to choose a new password.</p>
                    <Field label="Email" error={errors.email}><Input type="email" inputMode="email" autoComplete="username" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="you@example.com" /></Field>
                    <Button disabled={processing} className="w-full">Send me the link</Button>
                    <p className="text-center"><Link href="/login" className="text-sm font-semibold text-amber-600">Back to sign in</Link></p>
                </form>
            )}
        </AuthShell>
    );
}

import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';

export function AuthShell({ title, subtitle, children }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-700 via-teal-700 to-indigo-800 px-4 py-10">
            <div className="mx-auto max-w-sm">
                <div className="mb-6 text-center text-white">
                    <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl font-extrabold">A</div>
                    <h1 className="text-2xl font-extrabold">{title}</h1>
                    <p className="mt-1 text-emerald-100">{subtitle}</p>
                </div>
                <div className="rounded-3xl bg-white p-6 shadow-2xl">{children}</div>
            </div>
        </div>
    );
}

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: true });
    return (
        <AuthShell title="Welcome back" subtitle="AUK Student Affairs">
            <Head title="Sign in" />
            <form onSubmit={(e) => { e.preventDefault(); post('/login'); }} className="space-y-4">
                <Field label="Email" error={errors.email}><Input type="email" autoComplete="username" inputMode="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="you@example.com" /></Field>
                <Field label="Password"><Input type="password" autoComplete="current-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <Button disabled={processing} className="w-full">Sign in</Button>
            </form>
            <p className="mt-5 text-center text-gray-500">New here? <Link href="/register" className="font-bold text-indigo-600">Create an account</Link></p>
        </AuthShell>
    );
}

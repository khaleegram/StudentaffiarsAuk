import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';

export function AuthShell({ title, subtitle, children }) {
    return (
        <div className="min-h-screen bg-[#faf8f4] px-4 py-8">
            <div className="mx-auto max-w-sm">
                <div className="hero relative mb-5 overflow-hidden rounded-[2rem] p-6">
                    <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/50" />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-2xl font-bold text-white">A</div>
                    <h1 className="relative mt-8 text-3xl font-bold leading-tight tracking-tight text-gray-900">{title}</h1>
                    <p className="relative mt-1 text-gray-600">{subtitle}</p>
                </div>
                <div className="soft-shadow rounded-[2rem] bg-white p-6 ring-1 ring-gray-200">{children}</div>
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
                <div className="text-right"><Link href="/forgot-password" className="text-sm font-semibold text-amber-600">Forgot password?</Link></div>
                <Button disabled={processing} className="w-full">Sign in</Button>
            </form>
            <p className="mt-5 text-center text-gray-500">New here? <Link href="/register" className="font-bold text-amber-600">Create an account</Link></p>
        </AuthShell>
    );
}

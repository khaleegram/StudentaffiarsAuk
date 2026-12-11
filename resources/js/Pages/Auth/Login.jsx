import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';

export function AuthShell({ title, subtitle, children }) {
    return (
        <div className="aurora relative min-h-screen overflow-hidden px-4 py-10">
            <div className="animate-float pointer-events-none absolute -left-16 top-10 h-64 w-64 rounded-full bg-fuchsia-500/40 blur-3xl" />
            <div className="animate-float-slow pointer-events-none absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-amber-400/30 blur-3xl" />
            <div className="relative mx-auto max-w-sm">
                <div className="mb-7 text-center text-white">
                    <div className="animate-pop mx-auto mb-4 flex h-20 w-20 rotate-6 items-center justify-center rounded-3xl bg-white text-4xl font-black text-fuchsia-600 shadow-2xl shadow-fuchsia-900/50">A</div>
                    <h1 className="text-4xl font-black tracking-tight">{title}</h1>
                    <p className="mt-1 text-sm font-bold uppercase tracking-[0.2em] text-fuchsia-100">{subtitle}</p>
                </div>
                <div className="animate-pop rounded-[2rem] bg-white p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">{children}</div>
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
                <div className="text-right"><Link href="/forgot-password" className="text-sm font-bold text-violet-600">Forgot password?</Link></div>
                <Button disabled={processing} className="w-full">Sign in</Button>
            </form>
            <p className="mt-5 text-center text-gray-500">New here? <Link href="/register" className="font-black text-fuchsia-600">Create an account</Link></p>
        </AuthShell>
    );
}

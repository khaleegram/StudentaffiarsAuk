import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, Input } from '../../Components/ui';

export function AuthShell({ title, subtitle, children }) {
    return (
        <div className="flex min-h-screen flex-col bg-[#123d29]">
            <div className="relative overflow-hidden px-6 pb-14 pt-[max(1.5rem,env(safe-area-inset-top))] text-white" style={{ background: 'radial-gradient(90% 60% at 90% 0%, rgba(240,207,134,.22), transparent 60%), radial-gradient(120% 90% at 100% 0%, #2f7550 0%, #174c33 45%, #0d2e1f 100%)' }}>
                <div className="pointer-events-none absolute inset-0 opacity-100" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.09) 1.2px, transparent 1.6px)', backgroundSize: '24px 24px', WebkitMaskImage: 'linear-gradient(#000, transparent 80%)', maskImage: 'linear-gradient(#000, transparent 80%)' }} />
                <svg viewBox="0 0 200 150" className="pointer-events-none absolute -bottom-1 -right-6 w-48 opacity-95" aria-hidden="true">
                    <circle cx="150" cy="40" r="22" fill="#f0cf86" /><circle cx="150" cy="40" r="46" fill="#f0cf86" opacity=".14" />
                    <path d="M0 150V112C30 98 60 102 90 112C120 122 160 96 200 108V150Z" fill="#1f5f3f" />
                    <rect x="62" y="84" width="76" height="66" rx="3" fill="#efe4c8" /><rect x="86" y="62" width="28" height="24" fill="#fbf4df" />
                    <path d="M84 64A16 16 0 0 1 116 64Z" fill="#d6a23f" /><rect x="99.2" y="36" width="1.6" height="22" fill="#0d2e1f" /><path d="M100.8 38l11 3.5-11 3.5z" fill="#b3261e" />
                    <path d="M90 150v-28a10 10 0 0 1 20 0v28z" fill="#b3261e" />
                    <rect x="48" y="96" width="14" height="54" rx="2" fill="#fbf4df" /><path d="M47 98A8 8 0 0 1 63 98Z" fill="#d6a23f" />
                    <rect x="138" y="96" width="14" height="54" rx="2" fill="#fbf4df" /><path d="M137 98A8 8 0 0 1 153 98Z" fill="#d6a23f" />
                </svg>
                <Link href="/" className="relative inline-flex items-center gap-3 text-white no-underline">
                    <img src="/icons/icon-192.png" alt="AUK Student Affairs" width="44" height="44" className="h-11 w-11 rounded-[14px] ring-2 ring-white/80" />
                    <span className="text-[15px] font-bold leading-tight">AUK<span className="block text-xs font-medium text-[#bcd5c5]">Student Affairs</span></span>
                </Link>
                <h1 className="relative mt-9 max-w-[16rem] text-[2.1rem] font-extrabold leading-[1.02] tracking-tight">{title}</h1>
                <p className="relative mt-2 max-w-[12.5rem] text-[15px] font-medium text-[#f0cf86]">{subtitle}</p>
            </div>
            <div className="relative -mt-6 flex-1 rounded-t-[2rem] bg-[#f5f3ee] px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-8">
                <div className="mx-auto max-w-sm">
                    {children}
                    <p className="mt-8 text-center text-[13px] text-zinc-500"><a href="/dashboard" className="font-semibold text-brand-700">Browse without an account</a><span className="mx-2 text-zinc-300">·</span><a href="https://auk.edu.ng" rel="noopener" className="font-semibold text-brand-700">auk.edu.ng</a></p>
                </div>
            </div>
        </div>
    );
}

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: true });
    return (
        <AuthShell title="Welcome back" subtitle="Sign in to your AUK Student Affairs account">
            <Head title="Sign in" />
            <form onSubmit={(e) => { e.preventDefault(); post('/login'); }} className="space-y-4">
                <Field label="Email" error={errors.email}><Input type="email" autoComplete="username" inputMode="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="you@example.com" /></Field>
                <Field label="Password"><Input type="password" autoComplete="current-password" value={data.password} onChange={(e) => setData('password', e.target.value)} /></Field>
                <div className="text-right"><Link href="/forgot-password" className="text-sm font-semibold text-brand-700">Forgot password?</Link></div>
                <Button disabled={processing} className="w-full min-h-[52px] text-base">Sign in</Button>
            </form>
            <p className="mt-5 text-center text-gray-500">New here? <Link href="/register" className="font-bold text-brand-700">Create an account</Link></p>
        </AuthShell>
    );
}

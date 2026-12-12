import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Field, GenderPick, Input } from '../../Components/ui';
import { AuthShell } from './Login';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({ name: '', email: '', student_id: '', gender: '', phone: '', password: '', password_confirmation: '' });
    const f = (k) => ({ value: data[k], onChange: (e) => setData(k, e.target.value) });
    return (
        <AuthShell title="Create your account" subtitle="It takes less than a minute">
            <Head title="Create account" />
            <form onSubmit={(e) => { e.preventDefault(); post('/register'); }} className="space-y-4">
                <Field label="Full name" error={errors.name}><Input autoComplete="name" {...f('name')} /></Field>
                <Field label="Email" error={errors.email}><Input type="email" inputMode="email" autoComplete="email" {...f('email')} /></Field>
                <Field label="Registration number" error={errors.student_id}><Input {...f('student_id')} placeholder="AUK/2024/0001" hint="This is your identity on every request." /></Field>
                <GenderPick value={data.gender} onChange={(v) => setData('gender', v)} error={errors.gender} />
                <Field label="Phone (optional)" error={errors.phone}><Input type="tel" inputMode="tel" autoComplete="tel" {...f('phone')} /></Field>
                <Field label="Password" error={errors.password} hint="At least 8 characters"><Input type="password" autoComplete="new-password" {...f('password')} /></Field>
                <Field label="Repeat password"><Input type="password" autoComplete="new-password" {...f('password_confirmation')} /></Field>
                <Button disabled={processing} className="w-full">Create account</Button>
            </form>
            <p className="mt-5 text-center text-gray-500">Already have one? <Link href="/login" className="font-semibold text-brand-700">Sign in</Link></p>
        </AuthShell>
    );
}

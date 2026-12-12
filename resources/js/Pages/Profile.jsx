import { Head, router, useForm } from '@inertiajs/react';
import PushSetup from '../Components/PushSetup';
import { releasePushDevice } from '../lib/pwa';
import { Badge, Button, Card, Field, GenderPick, Input, PageTitle, Section } from '../Components/ui';

const ROLE = { student: 'Student', leader: 'Student leader', coordinator: 'Programme coordinator', admin: 'Student Affairs admin' };

export default function Profile({ profile }) {
    const info = useForm({ name: profile.name, phone: profile.phone ?? '', student_id: '', gender: '' });
    const signOut = async () => { await releasePushDevice(); router.post('/logout'); };
    const pw = useForm({ current_password: '', password: '', password_confirmation: '' });
    return (
        <>
            <Head title="Profile" />
            <div className="member-card relative overflow-hidden rounded-2xl p-5 text-white">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white p-[3px]"><img src="/images/logo-128.png" alt="" className="h-full w-full object-contain" /></span>
                    <span className="min-w-0 leading-tight">
                        <span className="block truncate text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/90">Al-Qalam University</span>
                        <span className="block text-[11px] text-white/60">Katsina</span>
                    </span>
                    <span className="ml-auto whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold-300">{ROLE[profile.role]}</span>
                </div>
                <div className="mt-9 truncate text-[21px] font-medium tracking-[-0.01em]">{profile.name}</div>
                {profile.student_id && <div className="mt-1 font-mono text-[12.5px] tracking-[0.1em] text-white/70">{profile.student_id}</div>}
                <div className="mt-0.5 truncate text-[12.5px] text-white/60">{profile.email}</div>
            </div>
            <div className="mt-5"></div>
            <PushSetup />
            <Section title="My details">
                <form onSubmit={(e) => { e.preventDefault(); info.put('/profile'); }} className="space-y-4">
                    <Field label="Full name" error={info.errors.name}><Input value={info.data.name} onChange={(e) => info.setData('name', e.target.value)} /></Field>
                    <Field label="Phone" error={info.errors.phone}><Input type="tel" inputMode="tel" value={info.data.phone} onChange={(e) => info.setData('phone', e.target.value)} /></Field>
                    {profile.gender ? <Field label="Gender" hint="Ask Student Affairs if this needs to change."><Input value={profile.gender === 'male' ? 'Male' : 'Female'} disabled /></Field> : <GenderPick value={info.data.gender} onChange={(v) => info.setData('gender', v)} error={info.errors.gender} />}
                    {profile.student_id ? <Field label="Registration number" hint="Ask Student Affairs if this needs to change."><Input value={profile.student_id} disabled /></Field> : profile.role === 'student' && <Field label="Registration number" error={info.errors.student_id} hint="Needed for requests and programmes."><Input value={info.data.student_id} onChange={(e) => info.setData('student_id', e.target.value)} placeholder="AUK/2024/0001" /></Field>}
                    <Button disabled={info.processing} className="w-full">Save</Button>
                </form>
            </Section>
            <Section title="Change password">
                <form onSubmit={(e) => { e.preventDefault(); pw.put('/profile/password', { onSuccess: () => pw.reset() }); }} className="space-y-4">
                    <Field label="Current password" error={pw.errors.current_password}><Input type="password" autoComplete="current-password" value={pw.data.current_password} onChange={(e) => pw.setData('current_password', e.target.value)} /></Field>
                    <Field label="New password" error={pw.errors.password}><Input type="password" autoComplete="new-password" value={pw.data.password} onChange={(e) => pw.setData('password', e.target.value)} /></Field>
                    <Field label="Repeat new password"><Input type="password" autoComplete="new-password" value={pw.data.password_confirmation} onChange={(e) => pw.setData('password_confirmation', e.target.value)} /></Field>
                    <Button variant="indigo" disabled={pw.processing} className="w-full">Change password</Button>
                </form>
            </Section>
            <Button variant="danger" className="mt-8 w-full" onClick={signOut}>Sign out</Button>
        </>
    );
}

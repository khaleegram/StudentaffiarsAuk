import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Empty, Field, Input, PageTitle, Section, Segmented, Textarea } from '../../Components/ui';

function LevelForm({ initial, onDone, url, method, label, quran }) {
    const f = useForm(initial);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-3">
            <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. Basic" /></Field>
            <Field label="What do they do each week? (optional)" hint="e.g. 5 lines of hadda, or 1 hizb" error={f.errors.portion}><Input value={f.data.portion} onChange={(e) => f.setData('portion', e.target.value)} /></Field>
            {quran && (
                <Field label="Lines of the Quran each meeting (optional)" hint="Leave empty if this group isn't tracked. A page has 15 lines, so 5 lines is a third of a page." error={f.errors.quran_lines}>
                    <Input type="number" inputMode="numeric" min="1" value={f.data.quran_lines} onChange={(e) => f.setData('quran_lines', e.target.value)} />
                </Field>
            )}
            <Field label="Teacher (optional)" error={f.errors.teacher}><Input value={f.data.teacher} onChange={(e) => f.setData('teacher', e.target.value)} /></Field>
            <Field label="Short note (optional)" error={f.errors.note}><Textarea rows={2} value={f.data.note} onChange={(e) => f.setData('note', e.target.value)} /></Field>
            <label className="flex min-h-12 items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={f.data.is_open} onChange={(e) => f.setData('is_open', e.target.checked)} className="h-5 w-5 rounded" />Students can choose this when joining</label>
            <div className="flex gap-2">
                <Button disabled={f.processing} className="flex-1">{label}</Button>
                {onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}
            </div>
        </form>
    );
}

function LevelCard({ l, base, first, last, word, quran }) {
    const [edit, setEdit] = useState(false);
    const move = (direction) => router.post(`${base}/levels/${l.id}/move`, { direction }, { preserveScroll: true });
    if (edit) return <Card><LevelForm initial={{ name: l.name, portion: l.portion ?? '', quran_lines: l.quran_lines ?? '', teacher: l.teacher ?? '', note: l.note ?? '', is_open: l.is_open }} quran={quran} url={`${base}/levels/${l.id}`} method="put" label="Save" onDone={() => setEdit(false)} /></Card>;
    return (
        <Card>
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><div className="text-lg font-bold text-gray-900">{l.name}</div>{l.portion && <div className="text-gray-700">{l.portion}</div>}{l.teacher && <div className="text-sm text-gray-500">Teacher: {l.teacher}</div>}</div>
                <div className="flex shrink-0 flex-col items-end gap-1"><Badge tone="sky">{l.members} {l.members === 1 ? 'member' : 'members'}</Badge>{!l.is_open && <Badge tone="gray">Placed by leaders</Badge>}</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setEdit(true)} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">Edit</button>
                <button disabled={first} onClick={() => move('up')} aria-label="Move up" className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↑ Up</button>
                <button disabled={last} onClick={() => move('down')} aria-label="Move down" className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700 disabled:opacity-40">↓ Down</button>
                <button onClick={() => confirm(`Remove ${l.name}? Members keep their place but lose this ${word.toLowerCase()}.`) && router.delete(`${base}/levels/${l.id}`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-4 text-sm font-semibold text-rose-700">Remove</button>
            </div>
        </Card>
    );
}

export default function Levels({ kind, group, levels, quran }) {
    const base = `/groups/${kind}/${group.id}`;
    const s = useForm({ level_label: group.level_label, level_choice: group.level_choice });
    const word = group.level_label;
    return (
        <>
            <Head title="Levels" />
            <PageTitle title="Levels" back={`${base}/tools`} subtitle={group.name} />
            <Section title="What do you call them?">
                <Card className="space-y-4">
                    <Field label="Name for each one" hint="For example Level, Class, Halaqa or Team." error={s.errors.level_label}><Input value={s.data.level_label} onChange={(e) => s.setData('level_label', e.target.value)} /></Field>
                    <div>
                        <div className="mb-1.5 text-sm font-semibold text-gray-700">Who picks?</div>
                        <Segmented options={[['student', 'Students choose'], ['leader', 'Leaders place them']]} value={s.data.level_choice} onChange={(v) => s.setData('level_choice', v)} />
                    </div>
                    <Button type="button" disabled={s.processing} onClick={() => s.post(`${base}/levels/settings`, { preserveScroll: true })} className="w-full">Save</Button>
                </Card>
            </Section>
            <Section title={`Your ${word.toLowerCase()}s`}>
                {levels.length ? <div className="space-y-3">{levels.map((l, i) => <LevelCard key={l.id} quran={quran} l={l} base={base} first={i === 0} last={i === levels.length - 1} word={word} />)}</div> : <Empty icon="users" title={`No ${word.toLowerCase()}s yet`} hint="Add the first one below." />}
            </Section>
            <Section title={`Add a ${word.toLowerCase()}`}>
                <Card><LevelForm initial={{ name: '', portion: '', quran_lines: '', teacher: '', note: '', is_open: true }} quran={quran} url={`${base}/levels`} method="post" label="Add" /></Card>
            </Section>
        </>
    );
}

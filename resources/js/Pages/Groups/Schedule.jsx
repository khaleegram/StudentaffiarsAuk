import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Button, Card, Chip, Empty, Field, Input, PageTitle, Section, Segmented, Select } from '../../Components/ui';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ScheduleForm({ initial, url, method, label, prayers, levels, levelLabel, onDone }) {
    const f = useForm(initial);
    const toggleDay = (d) => f.setData('days', f.data.days.includes(d) ? f.data.days.filter((x) => x !== d) : [...f.data.days, d]);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="Name" error={f.errors.title}><Input value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
            <div>
                <div className="mb-1.5 text-sm font-semibold text-gray-700">Which days?</div>
                <div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <Chip key={d} active={f.data.days.includes(i)} onClick={() => toggleDay(i)}>{d}</Chip>)}</div>
                {f.errors.days && <div className="mt-1 text-sm font-medium text-rose-600">{f.errors.days}</div>}
            </div>
            <div>
                <div className="mb-1.5 text-sm font-semibold text-gray-700">What time?</div>
                <Segmented options={[['clock', 'At a time'], ['prayer', 'After a prayer']]} value={f.data.time_mode} onChange={(v) => f.setData('time_mode', v)} />
            </div>
            {f.data.time_mode === 'clock' ? (
                <Field label="Time" error={f.errors.clock_time}><Input type="time" value={f.data.clock_time} onChange={(e) => f.setData('clock_time', e.target.value)} /></Field>
            ) : (
                <div className="space-y-3">
                    <Field label="Which prayer?" error={f.errors.prayer}><Select value={f.data.prayer} onChange={(e) => f.setData('prayer', e.target.value)}>{Object.entries(prayers).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                    <Field label="Minutes after the prayer (optional)" hint="Leave 0 to start straight after." error={f.errors.offset_minutes}><Input type="number" inputMode="numeric" min="0" max="180" value={f.data.offset_minutes} onChange={(e) => f.setData('offset_minutes', e.target.value)} /></Field>
                </div>
            )}
            <Field label="Where? (optional)" error={f.errors.venue}><Input value={f.data.venue} onChange={(e) => f.setData('venue', e.target.value)} /></Field>
            {levels.length > 0 && <Field label={`For which ${levelLabel.toLowerCase()}?`} error={f.errors.level_id}><Select value={f.data.level_id ?? ''} onChange={(e) => f.setData('level_id', e.target.value || null)}><option value="">Everyone</option>{levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select></Field>}
            <label className="flex min-h-12 items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={f.data.is_active} onChange={(e) => f.setData('is_active', e.target.checked)} className="h-5 w-5 rounded" />This meeting is running</label>
            <div className="flex gap-2"><Button disabled={f.processing} className="flex-1">{label}</Button>{onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}</div>
        </form>
    );
}

export default function Schedule({ kind, group, schedules, prayers, levels, level_label }) {
    const base = `/groups/${kind}/${group.id}`;
    const [editing, setEditing] = useState(null);
    const common = { prayers, levels, levelLabel: level_label };
    return (
        <>
            <Head title="Regular meetings" />
            <PageTitle title="Regular meetings" back={`${base}/tools`} subtitle={group.name} />
            <Section title="Your meetings">
                {schedules.length ? (
                    <div className="space-y-3">
                        {schedules.map((s) => editing === s.id ? (
                            <Card key={s.id}><ScheduleForm {...common} initial={{ title: s.title, days: s.days, time_mode: s.time_mode, clock_time: s.clock_time, prayer: s.prayer, offset_minutes: s.offset_minutes, venue: s.venue, level_id: s.level_id, is_active: s.is_active }} url={`${base}/schedule/${s.id}`} method="put" label="Save" onDone={() => setEditing(null)} /></Card>
                        ) : (
                            <Card key={s.id}>
                                <div className="flex items-start justify-between gap-2"><div className="font-bold text-gray-900">{s.title}</div>{!s.is_active && <Badge tone="gray">Paused</Badge>}</div>
                                <div className="mt-1 text-gray-700">{s.summary}</div>
                                {s.venue && <div className="text-sm text-gray-500">{s.venue}</div>}
                                <div className="mt-3 flex gap-2">
                                    <button onClick={() => setEditing(s.id)} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-700">Edit</button>
                                    <button onClick={() => confirm(`Remove ${s.title}?`) && router.delete(`${base}/schedule/${s.id}`, { preserveScroll: true })} className="min-h-10 rounded-full bg-rose-100 px-4 text-sm font-semibold text-rose-700">Remove</button>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : <Empty icon="calendar" title="No regular meetings yet" hint="Add one below. There is no end date." />}
            </Section>
            <Section title="Add a meeting">
                <Card><ScheduleForm {...common} initial={{ title: 'Weekly meeting', days: [], time_mode: 'clock', clock_time: '16:00', prayer: 'maghrib', offset_minutes: 0, venue: '', level_id: null, is_active: true }} url={`${base}/schedule`} method="post" label="Save meeting" /></Card>
                <p className="mt-3 text-sm text-gray-500">After-prayer times are worked out for Katsina and shown as "about" a time. The prayer itself stays the main time.</p>
            </Section>
        </>
    );
}

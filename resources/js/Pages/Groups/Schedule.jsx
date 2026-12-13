import { DayDots } from '../../Components/pickers';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Empty, Field, Input, PageTitle, Segmented, Select } from '../../Components/ui';
import Sheet from '../../Components/Sheet';
import { Act, SectionBar, WeekStrip } from '../../Components/manage';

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
                <DayDots value={f.data.days} onChange={toggleDay} />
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
    const [sheet, setSheet] = useState(null);   // null | 'new' | a schedule
    const close = () => setSheet(null);
    const common = { prayers, levels, levelLabel: level_label, onDone: close };
    return (
        <>
            <Head title="Regular meetings" />
            <PageTitle title="Regular meetings" back={`${base}/tools`} subtitle={group.name} />
            <SectionBar title="Your meetings" onAdd={() => setSheet('new')} addLabel="Add a meeting" />
            {schedules.length ? (
                <div className="divide-y divide-zinc-200/80">
                    {schedules.map((s) => (
                        <div key={s.id} className="py-4 first:pt-1">
                            <WeekStrip days={s.days} label={s.summary} />
                            <div className="mt-3 text-[17px] font-semibold leading-snug tracking-tight text-zinc-900">{s.summary}</div>
                            <div className="text-[13px] text-zinc-500">{[s.title, s.venue].filter(Boolean).join(' · ')}{! s.is_active && <span className="font-semibold text-amber-700"> · Paused</span>}</div>
                            <div className="mt-2.5 flex gap-2">
                                <Act icon="edit" label="Edit" onClick={() => setSheet(s)} />
                                <Act icon="trash" label="Remove" tone="danger" onClick={() => confirm(`Remove ${s.title}?`) && router.delete(`${base}/schedule/${s.id}`, { preserveScroll: true })} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : <Empty icon="calendar" title="No regular meetings yet" hint="Tap + to add one. There is no end date." />}
            <p className="mt-5 text-[13px] text-zinc-500">After-prayer times are worked out for Katsina and shown as "about" a time. The prayer itself stays the main time.</p>

            {sheet === 'new' && (
                <Sheet onClose={close} tall>
                    <h2 className="mb-4 text-[18px] font-semibold text-zinc-900">Add a meeting</h2>
                    <ScheduleForm {...common} initial={{ title: 'Weekly meeting', days: [], time_mode: 'clock', clock_time: '16:00', prayer: 'maghrib', offset_minutes: 0, venue: '', level_id: null, is_active: true }} url={`${base}/schedule`} method="post" label="Save meeting" />
                </Sheet>
            )}
            {sheet && typeof sheet === 'object' && (
                <Sheet onClose={close} tall>
                    <h2 className="mb-4 text-[18px] font-semibold text-zinc-900">{sheet.title}</h2>
                    <ScheduleForm {...common} initial={{ title: sheet.title, days: sheet.days, time_mode: sheet.time_mode, clock_time: sheet.clock_time, prayer: sheet.prayer, offset_minutes: sheet.offset_minutes, venue: sheet.venue, level_id: sheet.level_id, is_active: sheet.is_active }} url={`${base}/schedule/${sheet.id}`} method="put" label="Save" />
                </Sheet>
            )}
        </>
    );
}

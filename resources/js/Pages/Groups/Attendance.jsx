import { Head, router } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Card, Chip, Empty, Icon, PageTitle } from '../../Components/ui';
import { post } from '../../lib/pwa';

const STYLE = {
    present: 'bg-emerald-100 ring-emerald-300',
    late: 'bg-amber-100 ring-amber-300',
    excused: 'bg-sky-100 ring-sky-300',
    absent: 'bg-rose-100 ring-rose-300',
};
const WORD = { present: 'Here', late: 'Late', excused: 'Excused', absent: 'Absent' };

const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
const write = (key, v) => { try { Object.keys(v).length ? localStorage.setItem(key, JSON.stringify(v)) : localStorage.removeItem(key); } catch { /* storage unavailable */ } };

export default function Attendance(props) {
    const { kind, group, schedule, date } = props;
    if (!schedule) {
        const base = `/groups/${kind}/${group.id}`;
        return (<><Head title="Attendance" /><PageTitle title="Attendance" back={`${base}/tools`} subtitle={group.name} /><Empty icon="calendar" title="No meeting set up" hint="Add a regular meeting first." action={<Button href={`${base}/schedule`}>Set up meetings</Button>} /></>);
    }
    // Keyed so switching date or meeting starts with that day's own marks.
    return <Sheet key={`${schedule.id}-${date}`} {...props} />;
}

function Sheet({ kind, group, schedules, schedule, levels = [], dates = [], date, date_label, cancelled, roster = [] }) {
    const base = `/groups/${kind}/${group.id}`;
    const storeKey = `att:${group.id}:${schedule.id}:${date}`;
    const [pending, setPending] = useState(() => read(storeKey));        // marks not yet confirmed by the server: { userId: status | null }
    const [marks, setMarks] = useState(() => Object.fromEntries(roster.map((r) => [r.id, r.status])));
    const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
    const [level, setLevel] = useState('all');
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(null);           // row with its extra choices showing
    const sending = useRef(false);
    const pendingRef = useRef(pending);

    // Unsent marks from earlier (e.g. the phone lost signal and the page was reopened) win over the server copy.
    useEffect(() => { setMarks((m) => ({ ...m, ...pending })); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const flush = useCallback(async () => {
        const snapshot = pendingRef.current;
        const ids = Object.keys(snapshot);
        if (sending.current || !ids.length || !navigator.onLine) return;
        sending.current = true;
        try {
            const res = await post(`${base}/attendance/mark`, { schedule_id: schedule.id, date, marks: ids.map((id) => ({ user_id: Number(id), status: snapshot[id] })) });
            if (res.ok) {
                const next = { ...pendingRef.current };
                ids.forEach((id) => { if (next[id] === snapshot[id]) delete next[id]; });   // keep anything changed while sending
                pendingRef.current = next; write(storeKey, next); setPending(next);
                if (Object.keys(next).length) setTimeout(flush, 300);   // marks tapped while this was sending
            }
        } catch { /* stays queued; we retry */ } finally { sending.current = false; }
    }, [base, schedule.id, date, storeKey]);

    useEffect(() => {
        const on = () => { setOnline(true); flush(); };
        const off = () => setOnline(false);
        window.addEventListener('online', on); window.addEventListener('offline', off);
        const t = setInterval(flush, 12000);
        return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); clearInterval(t); };
    }, [flush]);

    const mark = (ids, status) => {
        const list = [].concat(ids);
        setMarks((m) => ({ ...m, ...Object.fromEntries(list.map((i) => [i, status])) }));
        const next = { ...pendingRef.current, ...Object.fromEntries(list.map((i) => [i, status])) };
        pendingRef.current = next; write(storeKey, next); setPending(next);
        flush();
    };

    const shown = useMemo(() => roster.filter((r) => (level === 'all' || r.level_id === Number(level)) && (!q || `${r.name} ${r.reg_no ?? ''}`.toLowerCase().includes(q.toLowerCase()))), [roster, level, q]);
    const inLevel = (r) => level === 'all' || r.level_id === Number(level);
    const here = roster.filter((r) => inLevel(r) && ['present', 'late'].includes(marks[r.id])).length;
    const total = roster.filter(inLevel).length;
    const waiting = Object.keys(pending).length;
    const go = (params) => router.get(`${base}/attendance`, { schedule: schedule.id, date, ...params }, { preserveScroll: false });

    const cancelDay = (c) => router.post(`${base}/attendance/cancel`, { schedule_id: schedule.id, date, cancelled: c }, { preserveScroll: true });

    return (
        <>
            <Head title="Attendance" />
            <PageTitle title="Attendance" back={`${base}/tools`} subtitle={group.name} />

            {schedules.length > 1 && <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">{schedules.map((s) => <Chip key={s.id} tone="copper" active={s.id === schedule.id} onClick={() => go({ schedule: s.id, date: undefined })}>{s.title}</Chip>)}</div>}

            <Card className="mb-3 bg-emerald-100 !ring-0">
                <div className="text-lg font-bold text-gray-900">{schedule.title}</div>
                <div className="text-emerald-900">{date_label}</div>
                <div className="text-sm text-emerald-800">{schedule.summary}{schedule.venue ? ` · ${schedule.venue}` : ''}</div>
            </Card>

            <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">{dates.map((d) => <Chip key={d.value} active={d.value === date} onClick={() => go({ date: d.value })}>{d.label}</Chip>)}</div>

            {!online && <div className="mb-3 rounded-2xl bg-amber-100 p-3 text-sm font-semibold text-amber-900">No signal. Keep marking. Everything is saved on this phone and will be sent when you are back online.</div>}

            {cancelled ? (
                <Card className="text-center"><div className="font-bold text-gray-900">This meeting was cancelled</div><div className="mt-3"><Button variant="soft" onClick={() => cancelDay(false)}>Restore meeting</Button></div></Card>
            ) : (
                <>
                    {levels.length > 0 && !schedule.level_id && <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1"><Chip active={level === 'all'} onClick={() => setLevel('all')}>All</Chip>{levels.map((l) => <Chip key={l.id} active={level === String(l.id)} onClick={() => setLevel(String(l.id))}>{l.name} {roster.filter((r) => r.level_id === l.id).length}</Chip>)}</div>}
                    <div className="relative mb-3">
                        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or reg. number" className="w-full rounded-full border-0 bg-white py-3.5 pl-12 pr-4 text-base shadow-sm ring-1 ring-gray-200 outline-none focus:ring-2 focus:ring-emerald-600" />
                    </div>

                    {roster.length === 0 ? <Empty icon="users" title="No members yet" hint="Approved members will appear here." /> : (
                        <ul className="space-y-2 pb-28">
                            {shown.map((r) => {
                                const st = marks[r.id];
                                return (
                                    <li key={r.id} className={`rounded-2xl ring-1 transition ${st ? STYLE[st] : 'bg-white ring-gray-200'}`}>
                                        <div className="flex min-h-16 items-center">
                                            <button onClick={() => mark(r.id, st === 'present' ? null : 'present')} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 px-4 text-left active:opacity-70" aria-label={`${r.name}: ${st ? WORD[st] : 'not marked'}. Tap to ${st === 'present' ? 'clear' : 'mark here'}`}>
                                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${st === 'present' ? 'bg-emerald-600 text-white' : st ? 'bg-white/70 text-gray-700' : 'bg-gray-100 text-transparent'}`}>{st === 'present' ? <Icon name="check" className="h-5 w-5" /> : st ? <span className="text-xs font-bold">{WORD[st][0]}</span> : <Icon name="check" className="h-5 w-5" />}</span>
                                                <span className="min-w-0"><span className="block truncate text-base font-bold text-gray-900">{r.name}</span><span className="block truncate text-sm text-gray-600">{r.reg_no || 'No reg. number'}{st && st !== 'present' ? ` · ${WORD[st]}` : ''}</span></span>
                                            </button>
                                            <button onClick={() => setOpen(open === r.id ? null : r.id)} aria-label={`More choices for ${r.name}`} className="flex min-h-16 w-14 shrink-0 items-center justify-center text-gray-500 active:opacity-60"><span className="text-2xl leading-none">⋯</span></button>
                                        </div>
                                        {open === r.id && (
                                            <div className="flex flex-wrap gap-2 border-t border-black/5 px-3 py-2.5">
                                                {['late', 'excused', 'absent'].map((s) => <button key={s} onClick={() => { mark(r.id, s); setOpen(null); }} className="min-h-10 rounded-full bg-white px-4 text-sm font-bold text-gray-800 ring-1 ring-gray-200 active:scale-95">{WORD[s]}</button>)}
                                                {st && <button onClick={() => { mark(r.id, null); setOpen(null); }} className="min-h-10 rounded-full bg-gray-100 px-4 text-sm font-bold text-gray-600">Clear</button>}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                            {shown.length === 0 && <li className="py-8 text-center text-gray-500">No one matches.</li>}
                        </ul>
                    )}

                    {roster.length > 0 && (
                        <div className="fixed inset-x-3 bottom-24 z-10 mx-auto max-w-md rounded-3xl bg-gray-900 p-3 text-white shadow-xl">
                            <div className="flex items-center gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="text-lg font-bold">{here} of {total} here</div>
                                    <div className="truncate text-xs text-gray-300">{waiting ? `${waiting} waiting to send${online ? '…' : ' (offline)'}` : 'All saved'}</div>
                                </div>
                                <button onClick={() => mark(shown.filter((r) => !marks[r.id]).map((r) => r.id), 'present')} disabled={!shown.some((r) => !marks[r.id])} className="min-h-11 rounded-full bg-emerald-500 px-4 text-sm font-bold text-white disabled:opacity-40 active:scale-95">Mark rest here</button>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 text-center"><button onClick={() => confirm('Cancel this meeting? Members will be told.') && cancelDay(true)} className="min-h-10 text-sm font-semibold text-rose-700">No class on this day</button></div>
                </>
            )}
        </>
    );
}

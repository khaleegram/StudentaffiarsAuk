import { Head, Link, router } from '@inertiajs/react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Glyph from '../../Components/Glyph';
import { Button, Chip, Empty, PageTitle } from '../../Components/ui';
import { post } from '../../lib/pwa';

const WORD = { present: 'Here', late: 'Late', excused: 'Excused', absent: 'Absent' };
const DOT = { present: 'bg-brand-700 text-white', late: 'bg-gold-500 text-white', excused: 'bg-zinc-400 text-white', absent: 'bg-rose-600 text-white' };
const TXT = { late: 'text-gold-700', excused: 'text-zinc-500', absent: 'text-rose-600' };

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

/* One name. Memoised so tapping a person re-draws only that row, not the whole register. */
const Person = memo(function Person({ r, st, open, onTap, onMore, onPick }) {
    return (
        <li className="border-b border-zinc-100 last:border-0">
            <div className="flex items-center">
                <button onClick={() => onTap(r.id, st)} className="flex min-h-[54px] min-w-0 flex-1 items-center gap-3 pl-4 text-left active:bg-zinc-50" aria-label={`${r.name}: ${st ? WORD[st] : 'not marked'}`}>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold ${st ? DOT[st] : 'bg-zinc-100 text-zinc-400'}`}>
                        {st === 'present' ? <Glyph name="check" weight="bold" className="h-4 w-4" /> : st ? WORD[st][0] : ''}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-zinc-900">{r.name}</span>
                        <span className={`block truncate text-xs ${st && st !== 'present' ? TXT[st] : 'text-zinc-400'}`}>{st && st !== 'present' ? WORD[st] : r.reg_no || 'No reg. number'}</span>
                    </span>
                </button>
                <button onClick={() => onMore(r.id)} aria-label={`More choices for ${r.name}`} className="grid min-h-[54px] w-12 shrink-0 place-items-center text-zinc-400 active:text-zinc-700"><span className="text-xl leading-none">⋯</span></button>
            </div>
            {open && (
                <div className="flex flex-wrap gap-2 bg-zinc-50 px-4 py-2.5">
                    {['late', 'excused', 'absent'].map((s) => <button key={s} onClick={() => onPick(r.id, s)} className="min-h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold text-zinc-800 ring-1 ring-zinc-300 active:scale-95">{WORD[s]}</button>)}
                    {st && <button onClick={() => onPick(r.id, null)} className="min-h-9 rounded-full px-3.5 text-[13px] font-semibold text-zinc-500">Clear</button>}
                </div>
            )}
        </li>
    );
});

function Sheet({ kind, group, schedules, schedule, levels = [], dates = [], date, date_label, cancelled, roster = [] }) {
    const base = `/groups/${kind}/${group.id}`;
    const storeKey = `att:${group.id}:${schedule.id}:${date}`;
    const [marks, setMarks] = useState(() => ({ ...Object.fromEntries(roster.map((r) => [r.id, r.status])), ...read(storeKey) }));
    const [waiting, setWaiting] = useState(() => Object.keys(read(storeKey)).length);
    const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
    const [level, setLevel] = useState('all');
    const [gender, setGender] = useState('all');
    const [q, setQ] = useState('');
    const [find, setFind] = useState(false);
    const [open, setOpen] = useState(null);
    const pendingRef = useRef(read(storeKey));   // marks the server hasn't confirmed yet: { userId: status | null }
    const sending = useRef(false);
    const timer = useRef(null);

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
                pendingRef.current = next; write(storeKey, next); setWaiting(Object.keys(next).length);
                if (Object.keys(next).length) timer.current = setTimeout(flush, 300);
            }
        } catch { /* stays queued; we retry */ } finally { sending.current = false; }
    }, [base, schedule.id, date, storeKey]);

    useEffect(() => {
        const on = () => { setOnline(true); flush(); };
        const off = () => setOnline(false);
        window.addEventListener('online', on); window.addEventListener('offline', off);
        const t = setInterval(flush, 12000);
        flush();
        return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); clearInterval(t); clearTimeout(timer.current); };
    }, [flush]);

    // The screen updates at once; saving is batched so rapid taps make one request, not one each.
    const mark = useCallback((ids, status) => {
        const list = [].concat(ids);
        setMarks((m) => { const n = { ...m }; list.forEach((i) => { n[i] = status; }); return n; });
        const next = { ...pendingRef.current }; list.forEach((i) => { next[i] = status; });
        pendingRef.current = next; write(storeKey, next); setWaiting(Object.keys(next).length);
        clearTimeout(timer.current); timer.current = setTimeout(flush, 500);
    }, [storeKey, flush]);

    const onTap = useCallback((id, st) => mark(id, st === 'present' ? null : 'present'), [mark]);
    const onMore = useCallback((id) => setOpen((o) => (o === id ? null : id)), []);
    const onPick = useCallback((id, s) => { mark(id, s); setOpen(null); }, [mark]);

    const hasGender = roster.some((r) => r.gender);
    const needle = q.trim().toLowerCase();
    const scoped = useMemo(() => roster.filter((r) => (level === 'all' || r.level_id === Number(level)) && (gender === 'all' || r.gender === gender)), [roster, level, gender]);
    const shown = useMemo(() => (needle ? scoped.filter((r) => `${r.name} ${r.reg_no ?? ''}`.toLowerCase().includes(needle)) : scoped), [scoped, needle]);
    const here = scoped.filter((r) => ['present', 'late'].includes(marks[r.id])).length;
    const unmarked = shown.filter((r) => !marks[r.id]);
    const go = (params) => router.get(`${base}/attendance`, { schedule: schedule.id, date, ...params });
    const cancelDay = (c) => router.post(`${base}/attendance/cancel`, { schedule_id: schedule.id, date, cancelled: c }, { preserveScroll: true });
    const sel = 'min-h-9 max-w-full truncate rounded-full border-0 bg-white py-0 pl-3 pr-8 text-[13px] font-semibold text-zinc-800 ring-1 ring-zinc-300';

    return (
        <>
            <Head title="Attendance" />
            {/* One slim strip, then the names. */}
            <div className="flex items-center gap-2">
                <Link href={`${base}/tools`} aria-label="Back" className="-ml-1 grid h-9 w-9 shrink-0 place-items-center text-zinc-500"><Glyph name="chevron" weight="bold" className="h-4 w-4 rotate-180" /></Link>
                <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-[17px] font-bold tracking-tight text-zinc-900">{group.name}</div>
                    <div className="truncate text-xs text-zinc-500">{schedule.title} · {date_label}</div>
                </div>
                <button onClick={() => { setFind((f) => !f); setQ(''); }} aria-label="Search" className={`grid h-9 w-9 place-items-center rounded-full ${find ? 'bg-brand-700 text-white' : 'text-zinc-500'}`}><Glyph name="search" className="h-5 w-5" /></button>
                <a href={`${base}/list/print?schedule=${schedule.id}&date=${date}`} target="_blank" rel="noreferrer" aria-label="Print list" className="grid h-9 w-9 place-items-center rounded-full text-zinc-500"><Glyph name="file" className="h-5 w-5" /></a>
            </div>

            <div className="no-scrollbar -mx-4 mt-2.5 flex items-center gap-2 overflow-x-auto px-4">
                {dates.length > 1 && <select value={date} onChange={(e) => go({ date: e.target.value })} className={sel} aria-label="Day">{dates.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</select>}
                {schedules.length > 1 && <select value={schedule.id} onChange={(e) => go({ schedule: e.target.value, date: undefined })} className={sel} aria-label="Meeting">{schedules.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>}
                {hasGender && [['all', 'All'], ['male', 'Brothers'], ['female', 'Sisters']].map(([v, l]) => <Chip key={v} active={gender === v} onClick={() => setGender(v)}>{l}</Chip>)}
                {levels.length > 0 && !schedule.level_id && <>
                    <span className="mx-0.5 h-5 w-px shrink-0 bg-zinc-300" />
                    <Chip active={level === 'all'} onClick={() => setLevel('all')}>All levels</Chip>
                    {levels.map((l) => <Chip key={l.id} active={level === String(l.id)} onClick={() => setLevel(String(l.id))}>{l.name}</Chip>)}
                </>}
            </div>

            {find && <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or reg. number" className="mt-2.5 min-h-11 w-full rounded-xl border-0 bg-white px-4 text-[15px] ring-1 ring-zinc-300 outline-none focus:ring-2 focus:ring-brand-600" />}

            {!online && <p className="mt-2.5 rounded-xl bg-gold-50 px-3 py-2 text-[13px] font-medium text-gold-800">No signal. Keep marking. It's saved on this phone and sent when you're back online.</p>}

            {cancelled ? (
                <div className="panel mt-4 p-5 text-center"><div className="font-semibold text-zinc-900">This meeting was cancelled</div><div className="mt-3"><Button variant="soft" onClick={() => cancelDay(false)}>Restore meeting</Button></div></div>
            ) : roster.length === 0 ? (
                <div className="mt-4"><Empty icon="users" title="No members yet" hint="Members will appear here when they join." /></div>
            ) : (
                <>
                    <ul className="panel mt-3 overflow-hidden">
                        {shown.map((r) => <Person key={r.id} r={r} st={marks[r.id]} open={open === r.id} onTap={onTap} onMore={onMore} onPick={onPick} />)}
                        {shown.length === 0 && <li className="py-8 text-center text-sm text-zinc-500">No one matches.</li>}
                    </ul>
                    <div className="mt-5 text-center"><button onClick={() => confirm('Cancel this meeting? Members will be told.') && cancelDay(true)} className="min-h-10 text-sm font-medium text-rose-700">No class on this day</button></div>

                    <div className="fixed inset-x-0 bottom-[68px] z-10 px-3">
                        <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-zinc-200 bg-white/95 px-4 py-2.5 shadow-[0_8px_24px_-8px_rgba(28,36,52,.25)] backdrop-blur">
                            <div className="min-w-0 flex-1 leading-tight">
                                <div className="text-[15px] font-bold text-zinc-900">{here} <span className="font-medium text-zinc-500">of {scoped.length} here</span></div>
                                <div className="truncate text-xs text-zinc-400">{waiting ? `${waiting} waiting to send${online ? '…' : ' (offline)'}` : 'All saved'}</div>
                            </div>
                            <button onClick={() => mark(unmarked.map((r) => r.id), 'present')} disabled={!unmarked.length} className="min-h-10 rounded-full bg-brand-700 px-4 text-sm font-semibold text-white active:scale-95 disabled:opacity-40">Mark rest here</button>
                        </div>
                    </div>
                    <div className="h-20" />
                </>
            )}
        </>
    );
}

import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Empty, Icon, PageTitle } from '../../Components/ui';
import { Initials } from '../../Components/manage';
import Glyph from '../../Components/Glyph';
import QuranListen from '../../Components/QuranListen';
import QuranStart from '../../Components/QuranStart';

const RESULT = { passed: 'Passed', repeat: 'Repeat', absent: 'Absent', excused: 'Excused' };
const TONE = { passed: 'text-brand-700', repeat: 'text-gold-700', absent: 'text-rose-600', excused: 'text-zinc-500' };

function SetPlace({ url, surahs, onDone }) {
    const f = useForm({ surah: '', ayah: '', direction: 'forward' });
    // QuranStart speaks in quran_* names; map them to this form's fields.
    const data = { quran_surah: f.data.surah, quran_ayah: f.data.ayah, quran_direction: f.data.direction };
    const set = (k, v) => f.setData(k.replace('quran_', ''), v);
    const errors = { quran_surah: f.errors.surah, quran_ayah: f.errors.ayah };
    return (
        <form onSubmit={(e) => { e.preventDefault(); f.post(url, { preserveScroll: true, onSuccess: onDone }); }} className="mt-3 space-y-3">
            <QuranStart surahs={surahs} data={data} set={set} errors={errors} />
            <div className="flex gap-2">
                <button disabled={f.processing} className="min-h-11 flex-1 rounded-full bg-brand-700 text-[14px] font-semibold text-white disabled:opacity-60">Save place</button>
                <button type="button" onClick={onDone} className="min-h-11 rounded-full bg-zinc-100 px-5 text-[14px] font-semibold text-zinc-700">Cancel</button>
            </div>
        </form>
    );
}

function Member({ m, base, surahs }) {
    const { quranAudio } = usePage().props;
    const [listen, setListen] = useState(false);
    const [open, setOpen] = useState(false);
    const [setting, setSetting] = useState(false);
    const p = m.portion;
    return (
        <div className="border-b border-zinc-200/70 last:border-0">
            <button type="button" onClick={() => setOpen(! open)} className="flex min-h-[64px] w-full items-center gap-3 py-2.5 text-left">
                <Initials name={m.name} />
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-zinc-900">{m.name}</span>
                    <span className="block truncate text-[13px] text-zinc-500">
                        {m.untracked_level ? 'Not tracked in the app' : ! m.tracked ? 'No starting place yet' : m.finished ? 'Finished the Quran' : p ? p.label : '—'}
                    </span>
                </span>
                {m.missed >= 2 && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11.5px] font-semibold text-amber-800">missed {m.missed}</span>}
                {m.last && <span className={`shrink-0 text-[12px] font-semibold ${TONE[m.last.result] ?? 'text-zinc-500'}`}>{RESULT[m.last.result] ?? m.last.result}</span>}
            </button>
            {open && (
                <div className="pb-4 pl-14 pt-1">
                    {m.reg_no && <div className="font-mono text-[12px] text-zinc-500">{m.reg_no}</div>}
                    {p && (
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <div className="min-w-0"><div className="text-[12px] font-medium uppercase tracking-wide text-zinc-500">Next</div><div className="truncate text-[14px] font-semibold text-zinc-900">{p.label}</div><div className="text-[13px] text-zinc-500">{`about ${Math.round(p.lines)} lines · going ${m.direction === 'backward' ? 'backwards' : 'forwards'}`}</div></div>
                            <div className="flex shrink-0 gap-1.5">
                                <button onClick={() => setListen(true)} className="flex h-9 items-center gap-1 rounded-full bg-brand-700 px-3 text-[13px] font-semibold text-white"><Glyph name="listen" weight="fill" className="h-4 w-4" />Listen</button>
                                <Link href={`/quran?s=${p.surah}&from=${p.from}&to=${p.to}`} className="flex h-9 items-center gap-1 rounded-full bg-white px-3 text-[13px] font-semibold text-brand-700 ring-1 ring-zinc-200"><Icon name="book" className="h-4 w-4" />Read</Link>
                            </div>
                        </div>
                    )}
                    {m.history.length > 0 ? (
                        <ul className="mt-3 space-y-1.5 border-l-[3px] border-zinc-200 pl-3">
                            {m.history.map((h, i) => (
                                <li key={i} className="flex items-center justify-between gap-3 text-[13px]">
                                    <span className="min-w-0 truncate text-zinc-700"><span className="font-mono text-[12px] text-zinc-400">{h.date.slice(5)}</span> {h.label}</span>
                                    <span className={`shrink-0 font-semibold ${TONE[h.result] ?? 'text-zinc-500'}`}>{RESULT[h.result] ?? h.result}</span>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="mt-2 text-[13px] text-zinc-500">Nothing recorded yet.</p>}
                    {setting
                        ? <SetPlace url={`${base}/progress/${m.id}`} surahs={surahs} onDone={() => setSetting(false)} />
                        : <button type="button" onClick={() => setSetting(true)} className="mt-3 min-h-10 rounded-full bg-white px-4 text-[13px] font-semibold text-zinc-800 ring-1 ring-zinc-200">{m.tracked ? 'Change place' : 'Set starting place'}</button>}
                </div>
            )}
            {listen && p && <QuranListen cfg={quranAudio} s={p.surah} from={p.from} to={p.to} onClose={() => setListen(false)} />}
        </div>
    );
}

export default function Progress({ kind, group, surahs, members }) {
    const base = `/groups/${kind}/${group.id}`;
    const levels = [...new Set(members.map((m) => m.level ?? ''))];
    const sections = levels.map((l) => [l, members.filter((m) => (m.level ?? '') === l)]);
    const bands = ['bg-brand-50', 'bg-gold-100/60', 'bg-sky-50'];
    return (
        <>
            <Head title="Quran progress" />
            <PageTitle title="Quran progress" back={base} subtitle={`${group.name}. Who recites what next.`} />
            {members.length === 0 && <Empty icon="book" title="No members yet" hint="Members appear here once they join." />}
            {sections.map(([level, list], i) => (
                <div key={level || 'all'} className={`-mx-4 mt-5 px-4 pb-3 pt-4 ${bands[i % bands.length]}`}>
                    <h2 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{level ? `${level} · ${list.length}` : `Members · ${list.length}`}</h2>
                    <div>{list.map((m) => <Member key={m.id} m={m} base={base} surahs={surahs} />)}</div>
                </div>
            ))}
        </>
    );
}

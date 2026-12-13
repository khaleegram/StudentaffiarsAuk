import { Head, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Glyph from '../../Components/Glyph';
import Sheet from '../../Components/Sheet';
import { PageTitle, Select } from '../../Components/ui';
import { SURAHS } from '../../lib/quranMeta';
import { cancelSurah, estimateBytes, freeSpace, jobKey, prettySize, removeAll, removeSurah, savedBytes, startSurah, tally, useJobs } from '../../lib/quranDownloads';

const QURAN = { fontFamily: "'Amiri Quran', 'Noto Naskh Arabic', serif" };
const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const BIG = 15 * 1048576;   // ask first above about 15 MB

export default function Downloads({ focus }) {
    const { quranAudio: cfg } = usePage().props;
    const reciters = cfg.reciters;
    const [rk, setRk] = useState(() => (reciters.some((r) => r.key === store.get('quran:reciter', '')) ? store.get('quran:reciter') : reciters[0].key));
    const reciter = reciters.find((r) => r.key === rk) ?? reciters[0];
    const jobs = useJobs();
    const [tallies, setTallies] = useState({});
    const [q, setQ] = useState('');
    const [ask, setAsk] = useState(null);       // { s, bytes, tight } waiting for a yes
    const [clearing, setClearing] = useState(false);
    const focusRef = useRef(null);
    const recount = () => tally().then(setTallies);

    useEffect(() => { recount(); }, [jobs.size]);   // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { focusRef.current?.scrollIntoView({ block: 'center' }); }, [tallies]);   // eslint-disable-line react-hooks/exhaustive-deps

    const mine = tallies[reciter.folder] ?? {};
    const full = Object.keys(mine).filter((n) => mine[n] === SURAHS[n - 1][1]).length;
    const partly = Object.keys(mine).filter((n) => mine[n] > 0 && mine[n] < SURAHS[n - 1][1]).length;

    const list = useMemo(() => {
        const t = q.trim().toLowerCase().replace(/[^a-z0-9ʿʾ' -]/g, '');
        if (!t) return SURAHS;
        return SURAHS.filter((s) => String(s[0]) === t || s[3].toLowerCase().replace(/[-']/g, '').includes(t.replace(/[-']/g, '')) || s[4].toLowerCase().includes(t));
    }, [q]);

    const begin = async (s) => {
        const bytes = estimateBytes(reciter, s);
        const free = await freeSpace();
        const tight = free !== null && free < bytes * 1.5;
        if (bytes >= BIG || tight) setAsk({ s, bytes, tight }); else startSurah(cfg, reciter, s);
    };
    const pick = (k) => { setRk(k); store.set('quran:reciter', k); };

    return (
        <>
            <Head title="Offline audio" />
            <PageTitle title="Offline audio" back="/quran" subtitle="Save a surah on this phone to listen without data." />

            <div className="panel p-4">
                <label htmlFor="rec" className="mb-1 block text-[13px] font-semibold text-zinc-700">Reciter</label>
                <Select id="rec" value={rk} onChange={(e) => pick(e.target.value)}>{reciters.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</Select>
                <p className="mt-2 text-[13px] text-zinc-600" data-no-i18n>{full || partly ? `On this phone: ${full} ${full === 1 ? 'surah' : 'surahs'} saved${partly ? `, ${partly} partly` : ''}.` : 'Nothing saved yet for this reciter.'}</p>
                <p className="mt-1 text-[12px] leading-snug text-zinc-500">Saved audio plays without data. Your phone may remove it if it runs low on space.</p>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a surah" aria-label="Find a surah" className="min-h-11 w-full border-0 bg-transparent px-0 text-[15px] outline-none focus:ring-0" />
            </div>

            <ul className="panel mt-3 overflow-hidden" data-no-i18n>
                {list.map((s) => {
                    const n = s[0]; const total = s[1];
                    const have = mine[n] ?? 0;
                    const job = jobs.get(jobKey(reciter.folder, n));
                    const running = job?.state === 'running';
                    const stopped = job?.state === 'error';
                    const done = have === total;
                    const known = savedBytes(reciter.folder, n);
                    return (
                        <li key={n} ref={n === Number(focus) ? focusRef : null} className={`border-b border-zinc-100 last:border-0 ${n === Number(focus) ? 'bg-gold-50/60' : ''}`}>
                            <div className="flex min-h-[3.8rem] items-center gap-3 px-4 py-2.5">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold tabular-nums text-brand-800">{n}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-[15px] font-semibold text-zinc-900">{s[3]}</span>
                                    <span className="block truncate text-[12.5px] text-zinc-500">
                                        {running ? `Saving ${job.done} of ${job.total}…`
                                            : stopped ? `Stopped at ${job.done} of ${job.total}`
                                                : done ? `Saved · ${total} verses${known ? ` · ${prettySize(known)}` : ''}`
                                                    : have ? `Partly saved · ${have} of ${total} verses`
                                                        : `${total} verses · about ${prettySize(estimateBytes(reciter, n))}`}
                                    </span>
                                    {running && <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-zinc-100"><span className="block h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${(job.done / job.total) * 100}%` }} /></span>}
                                </span>
                                <span style={QURAN} className="hidden shrink-0 text-[22px] text-zinc-700 min-[380px]:block" lang="ar">{s[2]}</span>
                                {running
                                    ? <button onClick={() => cancelSurah(reciter.folder, n)} aria-label={`Stop saving ${s[3]}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600 active:bg-zinc-200"><Glyph name="close" className="h-5 w-5" /></button>
                                    : done
                                        ? <button onClick={async () => { await removeSurah(cfg, reciter, n); recount(); }} aria-label={`Remove ${s[3]} from this phone`} className="grid h-10 shrink-0 place-items-center rounded-full bg-brand-50 px-3 text-[12.5px] font-semibold text-brand-800 ring-1 ring-brand-100 active:bg-brand-100">Saved ✓</button>
                                        : <button onClick={() => begin(n)} aria-label={`${have || stopped ? 'Continue saving' : 'Save'} ${s[3]}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white active:bg-brand-800"><Glyph name="download" weight="bold" className="h-5 w-5" /></button>}
                            </div>
                        </li>
                    );
                })}
                {list.length === 0 && <li className="p-6 text-center text-sm text-zinc-500">No surah matches.</li>}
            </ul>

            {(full > 0 || partly > 0 || Object.keys(tallies).length > 0) && (
                <button onClick={() => setClearing(true)} className="mx-auto mt-5 block min-h-11 px-4 text-[14px] font-semibold text-rose-700">Remove all saved audio</button>
            )}

            {ask && (
                <Sheet onClose={() => setAsk(null)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900" data-no-i18n>{`Save ${SURAHS[ask.s - 1][3]}?`}</h2>
                    <p className="mt-1 text-[14.5px] text-zinc-600" data-no-i18n>{`It is about ${prettySize(ask.bytes)}. Wi-Fi is best, so it does not use your data.`}</p>
                    {ask.tight && <p className="mt-2 text-[13.5px] font-medium text-amber-800">Your phone may not have enough free space for this.</p>}
                    <button onClick={() => { const s = ask.s; setAsk(null); startSurah(cfg, reciter, s); }} className="mt-4 min-h-12 w-full rounded-full bg-brand-700 text-[15px] font-semibold text-white active:bg-brand-800">Save it</button>
                    <button onClick={() => setAsk(null)} className="mt-1 min-h-11 w-full text-[14px] font-medium text-zinc-500">Cancel</button>
                </Sheet>
            )}
            {clearing && (
                <Sheet onClose={() => setClearing(false)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">Remove all saved audio?</h2>
                    <p className="mt-1 text-[14.5px] text-zinc-600">This frees space on your phone. You can save surahs again any time.</p>
                    <button onClick={async () => { setClearing(false); await removeAll(); recount(); }} className="mt-4 min-h-12 w-full rounded-full bg-rose-600 text-[15px] font-semibold text-white active:bg-rose-700">Remove everything</button>
                    <button onClick={() => setClearing(false)} className="mt-1 min-h-11 w-full text-[14px] font-medium text-zinc-500">Cancel</button>
                </Sheet>
            )}
        </>
    );
}

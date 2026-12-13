import { Head, Link } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Glyph from '../../Components/Glyph';
import { SURAHS } from '../../lib/quranMeta';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toAr = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const SIZES = [22, 27, 33, 40];
const QURAN = { fontFamily: "'Amiri Quran', 'Noto Naskh Arabic', serif" };
const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const cache = new Map();
async function loadSurah(n) {
    if (cache.has(n)) return cache.get(n);
    const r = await fetch(`/quran-data/${n}.json`);
    if (!r.ok) throw new Error('load');
    const d = await r.json();
    cache.set(n, d);
    return d;
}
const surah = (n) => SURAHS[n - 1];
const url = (s, from, to) => (s ? `/quran?s=${s}${from > 1 ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}` : '/quran');

function Attribution() {
    return <p className="mt-8 pb-2 text-center text-[11.5px] text-zinc-400">Quran text: <a href="https://tanzil.net" target="_blank" rel="noreferrer" className="underline">Tanzil Project</a> (tanzil.net)</p>;
}

/** Everything about one surah: reading it, with markers for pages and parts, and a saved place. */
function Reading({ n, from, to, onBack, onOpen }) {
    const [data, setData] = useState(null);
    const [err, setErr] = useState(false);
    const [size, setSize] = useState(() => store.get('quran:size', 1));
    const [last, setLast] = useState(() => store.get('quran:last', null));
    const [toast, setToast] = useState('');
    const [jump, setJump] = useState('');
    const info = surah(n);

    useEffect(() => {
        let live = true;
        setData(null); setErr(false);
        loadSurah(n).then((d) => live && setData(d)).catch(() => live && setErr(true));
        return () => { live = false; };
    }, [n]);

    useEffect(() => {
        if (!data) return;
        store.set('quran:last', { s: n, a: from > 1 ? from : (last?.s === n ? last.a : 1) });
        const el = from > 1 ? document.getElementById(`v${from}`) : null;
        if (el) el.scrollIntoView({ block: 'center' }); else window.scrollTo({ top: 0 });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, n, from]);

    const bump = (d) => { const v = Math.min(SIZES.length - 1, Math.max(0, size + d)); setSize(v); store.set('quran:size', v); };
    const mark = useCallback((a) => {
        const v = { s: n, a };
        setLast(v); store.set('quran:last', v);
        setToast(`Place saved: ${info[3]} ${a}`);
        clearTimeout(mark.t); mark.t = setTimeout(() => setToast(''), 1800);
    }, [n, info]);
    const go = (e) => {
        e.preventDefault();
        const a = Math.min(info[1], Math.max(1, parseInt(jump, 10) || 1));
        document.getElementById(`v${a}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setJump('');
    };

    // Group verses between page markers so each page starts on its own line.
    const parts = useMemo(() => {
        if (!data) return [];
        const out = []; let cur = null;
        data.a.forEach((text, i) => {
            const a = i + 1;
            if (a === 1 || data.p[a]) { cur = { page: data.p[a] ?? null, juz: data.j[a] ?? null, verses: [] }; out.push(cur); }
            cur.verses.push([a, text]);
        });
        return out;
    }, [data]);

    return (
        <>
            <div className="flex items-center gap-2">
                <button onClick={onBack} aria-label="All surahs" className="flex min-h-10 items-center gap-1 rounded-full bg-white px-3 text-[13px] font-semibold text-zinc-700 ring-1 ring-zinc-200 active:bg-zinc-50"><Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 rotate-180" />Surahs</button>
                <div className="ml-auto flex overflow-hidden rounded-full ring-1 ring-zinc-300" role="group" aria-label="Text size">
                    <button onClick={() => bump(-1)} disabled={size === 0} aria-label="Smaller text" className="min-h-10 w-11 bg-white text-[13px] font-bold text-zinc-600 disabled:opacity-40">A−</button>
                    <button onClick={() => bump(1)} disabled={size === SIZES.length - 1} aria-label="Larger text" className="min-h-10 w-11 border-l border-zinc-200 bg-white text-[17px] font-bold text-zinc-800 disabled:opacity-40">A+</button>
                </div>
            </div>

            <div className="mt-4 text-center" data-no-i18n>
                <div style={QURAN} className="text-[34px] leading-tight text-zinc-900">{info[2]}</div>
                <div className="mt-1 text-[15px] font-semibold text-zinc-800">{n}. {info[3]}</div>
                <div className="text-[12.5px] text-zinc-500">{info[4]} · {info[5]} · {info[1]} verses</div>
            </div>

            <form onSubmit={go} className="mt-3 flex items-center justify-center gap-2">
                <label className="sr-only" htmlFor="jump">Go to verse</label>
                <input id="jump" value={jump} onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder={`Verse 1–${info[1]}`} className="min-h-10 w-32 rounded-full border-0 bg-white px-4 text-center text-[14px] ring-1 ring-zinc-300 outline-none focus:ring-2 focus:ring-brand-600" />
                <button className="min-h-10 rounded-full bg-brand-700 px-5 text-[14px] font-semibold text-white active:bg-brand-800">Go</button>
            </form>

            {err && <div className="panel mt-6 p-5 text-center"><p className="text-[14px] text-zinc-600">Could not load this surah. Check your connection and try again.</p><button onClick={() => { setErr(false); loadSurah(n).then(setData).catch(() => setErr(true)); }} className="mt-3 min-h-10 rounded-full bg-brand-700 px-5 text-[14px] font-semibold text-white">Try again</button></div>}
            {!data && !err && <p className="mt-10 text-center text-sm text-zinc-400">Loading…</p>}

            {data && (
                <div className="panel mt-5 px-4 py-5" data-no-i18n>
                    {data.bism && <div style={QURAN} className="mb-4 text-center text-[1.15em] text-brand-800" lang="ar" dir="rtl"><span style={{ fontSize: SIZES[size] }}>{data.bism}</span></div>}
                    {parts.map((part, pi) => (
                        <div key={pi}>
                            {(part.page || part.juz) && (
                                <div className="my-3 flex items-center gap-2 text-[11.5px] font-semibold text-zinc-400">
                                    <span className="h-px flex-1 bg-zinc-200" />{part.juz && <span className="rounded-full bg-gold-50 px-2 py-0.5 text-gold-800">Juz {part.juz}</span>}{part.page && <span>Page {part.page}</span>}<span className="h-px flex-1 bg-zinc-200" />
                                </div>
                            )}
                            <p lang="ar" dir="rtl" style={{ ...QURAN, fontSize: SIZES[size], lineHeight: 2.2, textAlign: 'justify' }} className="text-zinc-900">
                                {part.verses.map(([a, text]) => {
                                    const inRange = to ? a >= from && a <= to : false;
                                    const saved = last && last.s === n && last.a === a;
                                    return (
                                        <span key={a} id={`v${a}`} onClick={() => mark(a)} className={`cursor-pointer rounded-lg py-0.5 ${inRange ? 'bg-gold-100' : saved ? 'bg-brand-50 ring-1 ring-brand-200' : ''}`}>
                                            {text}{' '}<span className="whitespace-nowrap text-[.72em] text-brand-700">﴿{toAr(a)}﴾</span>{' '}
                                        </span>
                                    );
                                })}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {data && (
                <div className="mt-4 flex gap-2.5">
                    <button disabled={n === 1} onClick={() => onOpen(n - 1)} className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full bg-white text-[14px] font-semibold text-zinc-700 ring-1 ring-zinc-300 disabled:opacity-40"><Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 rotate-180" />{n > 1 ? surah(n - 1)[3] : 'Previous'}</button>
                    <button disabled={n === 114} onClick={() => onOpen(n + 1)} className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full bg-brand-700 text-[14px] font-semibold text-white disabled:opacity-40">{n < 114 ? surah(n + 1)[3] : 'Next'}<Glyph name="chevron" weight="bold" className="h-3.5 w-3.5" /></button>
                </div>
            )}
            <Attribution />
            {toast && <div role="status" className="fixed inset-x-0 bottom-24 z-40 mx-auto w-max max-w-[90%] rounded-full bg-zinc-900/90 px-4 py-2 text-[13px] font-medium text-white shadow-lg">{toast}</div>}
        </>
    );
}

/** The list of 114 surahs, with search ("67", "mulk", or "67:5" to jump to a verse). */
function Surahs({ onOpen }) {
    const [q, setQ] = useState('');
    const last = store.get('quran:last', null);
    const jump = q.trim().match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
    const list = useMemo(() => {
        const t = q.trim().toLowerCase().replace(/[^a-z0-9ʿʾ' -]/g, '');
        if (!t || jump) return SURAHS;
        return SURAHS.filter((s) => String(s[0]) === t || s[3].toLowerCase().replace(/[-']/g, '').includes(t.replace(/[-']/g, '')) || s[4].toLowerCase().includes(t) || s[2].includes(q.trim()));
    }, [q, jump]);

    return (
        <>
            <h1 className="text-[22px] font-bold tracking-tight text-zinc-900">Quran</h1>
            <p className="mt-0.5 text-sm text-zinc-500">Read the Quran, in the script of the Madinah Mushaf.</p>

            {last && surah(last.s) && (
                <button onClick={() => onOpen(last.s, last.a)} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-brand-800 p-4 text-left text-white shadow-md shadow-brand-900/15 active:bg-brand-900">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15"><Glyph name="book" weight="fill" className="h-6 w-6 text-gold-300" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold uppercase tracking-wider text-gold-300">Continue reading</span><span className="block truncate text-[16px] font-bold">{surah(last.s)[3]} · verse {last.a}</span></span>
                    <Glyph name="chevron" weight="bold" className="h-4 w-4 text-white/60" />
                </button>
            )}

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a surah, or type 67:5" aria-label="Find a surah" className="min-h-11 w-full border-0 bg-transparent px-0 text-[15px] outline-none focus:ring-0" />
            </div>

            {jump && SURAHS[+jump[1] - 1] && (
                <button onClick={() => onOpen(+jump[1], Math.min(+jump[2], SURAHS[+jump[1] - 1][1]))} className="mt-3 flex w-full items-center gap-3 rounded-xl bg-gold-50 px-4 py-3 text-left ring-1 ring-gold-200 active:bg-gold-100">
                    <Glyph name="arrow" weight="bold" className="h-5 w-5 text-gold-700" /><span className="text-[15px] font-semibold text-gold-900">Open {SURAHS[+jump[1] - 1][3]}, verse {Math.min(+jump[2], SURAHS[+jump[1] - 1][1])}</span>
                </button>
            )}

            <Link href="/quran/tajweed" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-white px-4 ring-1 ring-zinc-200 active:bg-zinc-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name="info" className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">Tajweed guide</span><span className="block text-[12.5px] text-zinc-500">The rules for reciting well, in plain words.</span></span>
                <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-400" />
            </Link>

            <ul className="panel mt-4 overflow-hidden" data-no-i18n>
                {list.map((s) => (
                    <li key={s[0]} className="border-b border-zinc-100 last:border-0">
                        <button onClick={() => onOpen(s[0])} className="flex min-h-[3.6rem] w-full items-center gap-3 px-4 py-2.5 text-left active:bg-zinc-50">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold tabular-nums text-brand-800">{s[0]}</span>
                            <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold text-zinc-900">{s[3]}</span><span className="block truncate text-[12.5px] text-zinc-500">{s[4]} · {s[5]} · {s[1]} verses</span></span>
                            <span style={QURAN} className="shrink-0 text-[24px] text-zinc-800" lang="ar">{s[2]}</span>
                        </button>
                    </li>
                ))}
                {list.length === 0 && <li className="p-6 text-center text-sm text-zinc-500">No surah matches.</li>}
            </ul>
            <Attribution />
        </>
    );
}

export default function Reader({ start }) {
    const [view, setView] = useState(start ? { s: start.s, from: start.from, to: start.to } : null);
    const sync = (v) => { try { window.history.replaceState(window.history.state, '', v ? url(v.s, v.from, v.to) : '/quran'); } catch { /* ignore */ } };
    const open = (s, from = 1, to = 0) => { const v = { s, from, to }; setView(v); sync(v); };
    const back = () => { setView(null); sync(null); };
    const top = useRef(null);

    return (
        <>
            <Head title="Quran" />
            <div ref={top}>
                {view ? <Reading key={view.s} n={view.s} from={view.from} to={view.to} onBack={back} onOpen={(n) => open(n)} /> : <Surahs onOpen={open} />}
            </div>
        </>
    );
}

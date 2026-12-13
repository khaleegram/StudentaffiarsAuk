import { Head, Link, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Glyph from '../../Components/Glyph';
import QuranListen from '../../Components/QuranListen';
import Sheet from '../../Components/Sheet';
import { SURAHS } from '../../lib/quranMeta';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toAr = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const SIZES = [22, 27, 33, 40];
const QURAN = { fontFamily: "'Amiri Quran', 'Noto Naskh Arabic', serif" };
const PAGES = 604;
const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
/** Where you stopped, per surah: { "2": 255 }. Kept on this phone. */
const places = {
    all: () => store.get('quran:places', {}),
    get: (s) => places.all()[s] ?? null,
    set: (s, a) => store.set('quran:places', { ...places.all(), [s]: a }),
};

// ---- Data: one file per surah, plus a small index of which verses sit on each of the 604 pages ----
const cache = new Map();
async function loadSurah(n) {
    if (cache.has(n)) return cache.get(n);
    const r = await fetch(`/quran-data/${n}.json`);
    if (!r.ok) throw new Error('load');
    const d = await r.json();
    cache.set(n, d);
    return d;
}
let pagesPromise = null;
const loadPages = () => (pagesPromise ??= fetch('/quran-data/pages.json').then((r) => { if (!r.ok) throw new Error('pages'); return r.json(); }).catch((e) => { pagesPromise = null; throw e; }));
function usePages() {
    const [idx, setIdx] = useState(null);
    const [err, setErr] = useState(false);
    const [n, retry] = useState(0);
    useEffect(() => { setErr(false); loadPages().then(setIdx).catch(() => setErr(true)); }, [n]);
    return [idx, err, () => retry((x) => x + 1)];
}
const surah = (n) => SURAHS[n - 1];
const pageOf = (idx, s, a) => {
    for (let i = 0; i < idx.length; i++) for (const [ss, a1, a2] of idx[i][1]) if (ss === s && a >= a1 && a <= a2) return i + 1;
    return 1;
};
const clampPage = (p) => Math.min(PAGES, Math.max(1, p));
const urlFor = (page) => (page ? `/quran?page=${page}` : '/quran');

function Attribution() {
    return <p className="mt-8 pb-2 text-center text-[11.5px] text-zinc-400">Quran text: <a href="https://tanzil.net" target="_blank" rel="noreferrer" className="underline">Tanzil Project</a> (tanzil.net)</p>;
}

/** "Go to": a page number, a surah and verse like 2:255, or one of the 30 parts (juz). */
function GoTo({ idx, juz, onPage, onClose }) {
    const [q, setQ] = useState('');
    const [bad, setBad] = useState(false);
    const submit = (e) => {
        e.preventDefault();
        const t = q.trim();
        let m;
        if ((m = t.match(/^(\d{1,3})$/)) && +m[1] >= 1 && +m[1] <= PAGES) return onPage(+m[1]);
        if ((m = t.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/)) && surah(+m[1]) && +m[2] >= 1 && +m[2] <= surah(+m[1])[1]) return onPage(pageOf(idx, +m[1], +m[2]), { s: +m[1], from: +m[2], to: +m[2] });
        setBad(true);
    };
    const juzPage = (k) => idx.findIndex((e) => e[0] === k) + 1;
    return (
        <Sheet onClose={onClose}>
            <h2 className="text-[17px] font-semibold text-zinc-900">Go to</h2>
            <form onSubmit={submit} className="mt-3 flex gap-2">
                <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setBad(false); }} inputMode="text" placeholder="Page, or surah:verse" aria-label="Page, or surah:verse" className="min-h-12 min-w-0 flex-1 rounded-xl border-0 bg-zinc-50 px-4 text-[16px] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-brand-600" />
                <button className="min-h-12 rounded-xl bg-brand-700 px-5 text-[15px] font-semibold text-white active:bg-brand-800">Go</button>
            </form>
            <p className={`mt-1.5 text-[12.5px] ${bad ? 'text-rose-600' : 'text-zinc-500'}`}>{bad ? 'Enter a page from 1 to 604, or a verse like 2:255.' : 'For example 42, or 2:255.'}</p>
            <h3 className="mb-2 mt-4 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Parts (juz)</h3>
            <div className="grid grid-cols-6 gap-2" data-no-i18n>
                {Array.from({ length: 30 }, (_, i) => i + 1).map((k) => (
                    <button key={k} onClick={() => onPage(juzPage(k))} className={`min-h-11 rounded-xl text-[15px] font-semibold tabular-nums active:scale-95 ${k === juz ? 'bg-brand-700 text-white' : 'bg-zinc-100 text-zinc-800'}`}>{k}</button>
                ))}
            </div>
        </Sheet>
    );
}

/** The Quran, one Mushaf page at a time. Swipe, tap Next, or use "Go to". */
function Reading({ idx, page, hl, onPage, onBack }) {
    const [juz, segs] = idx[page - 1];
    const [, force] = useState(0);
    const [err, setErr] = useState(false);
    const [size, setSize] = useState(() => store.get('quran:size', 1));
    const [toast, setToast] = useState('');
    const { quranAudio } = usePage().props;
    const [goto, setGoto] = useState(false);
    const [listenAt, setListenAt] = useState(null);   // null = closed; otherwise which verse of the page to start from
    const [marked, setMarked] = useState(() => places.all());
    const touch = useRef(null);
    const toastTimer = useRef(null);
    const ready = segs.every(([s]) => cache.has(s));
    const items = useMemo(() => segs.flatMap(([s, a1, a2]) => Array.from({ length: a2 - a1 + 1 }, (_, i) => [s, a1 + i])), [page]); // eslint-disable-line react-hooks/exhaustive-deps

    // Load this page's surahs, and quietly the neighbours', so turning a page is instant.
    useEffect(() => {
        let live = true;
        setErr(false);
        Promise.all(segs.map(([s]) => loadSurah(s))).then(() => live && force((x) => x + 1)).catch(() => live && setErr(true));
        [page - 1, page + 1].forEach((p) => idx[p - 1]?.[1].forEach(([s]) => loadSurah(s).catch(() => {})));
        window.scrollTo({ top: 0 });
        return () => { live = false; };
    }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

    // Where you stopped: the first verse of the surah you are reading at the top of this page.
    useEffect(() => {
        const [s, a1, a2] = segs[0];
        const a = hl && hl.s === s && hl.from >= a1 && hl.from <= a2 ? hl.from : a1;
        places.set(s, a);
        store.set('quran:last', { s, a, page });
        setMarked(places.all());
    }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

    // Opened at a verse (from "Go to", or a Quran portion)? Bring it into view.
    useEffect(() => {
        if (!ready || !hl) return;
        document.getElementById(`v${hl.s}-${hl.from}`)?.scrollIntoView({ block: 'center' });
    }, [ready, page]); // eslint-disable-line react-hooks/exhaustive-deps

    const go = useCallback((p) => { const n = clampPage(p); if (n !== page) onPage(n); }, [page, onPage]);
    useEffect(() => {
        const key = (e) => { if (e.key === 'ArrowLeft') go(page - 1); if (e.key === 'ArrowRight') go(page + 1); };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [go, page]);

    const bump = (d) => { const v = Math.min(SIZES.length - 1, Math.max(0, size + d)); setSize(v); store.set('quran:size', v); };
    const mark = (s, a) => {
        places.set(s, a);
        store.set('quran:last', { s, a, page });
        setMarked(places.all());
        setToast(`Place saved: ${surah(s)[3]} ${a}`);
        clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 1800);
    };
    const onTouchStart = (e) => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY]; };
    const onTouchEnd = (e) => {
        if (!touch.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touch.current[0]; const dy = t.clientY - touch.current[1];
        touch.current = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? page + 1 : page - 1);
    };

    const title = segs.map(([s]) => surah(s)[3]).join(' · ');
    return (
        <>
            <div className="flex items-center gap-2">
                <button onClick={onBack} aria-label="All surahs" className="flex min-h-10 items-center gap-1 rounded-full bg-white px-3 text-[13px] font-semibold text-zinc-700 ring-1 ring-zinc-200 active:bg-zinc-50"><Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 rotate-180" />Surahs</button>
                <button onClick={() => { const l = store.get('quran:last', null); const i = l && l.page === page ? items.findIndex(([s, a]) => s === l.s && a === l.a) : 0; setListenAt(Math.max(0, i)); }} disabled={!quranAudio} aria-label="Listen to this page" className="ml-auto flex min-h-10 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-[13px] font-semibold text-white active:bg-brand-800 disabled:opacity-50"><Glyph name="listen" weight="fill" className="h-4 w-4" />Listen</button>
                <div className="flex overflow-hidden rounded-full ring-1 ring-zinc-300" role="group" aria-label="Text size">
                    <button onClick={() => bump(-1)} disabled={size === 0} aria-label="Smaller text" className="min-h-10 w-11 bg-white text-[13px] font-bold text-zinc-600 disabled:opacity-40">A−</button>
                    <button onClick={() => bump(1)} disabled={size === SIZES.length - 1} aria-label="Larger text" className="min-h-10 w-11 border-l border-zinc-200 bg-white text-[17px] font-bold text-zinc-800 disabled:opacity-40">A+</button>
                </div>
            </div>

            <button onClick={() => setGoto(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 ring-1 ring-zinc-200 active:bg-zinc-50" aria-label="Go to a page, verse or part">
                <span className="min-w-0 truncate text-[15px] font-semibold text-zinc-900" data-no-i18n>{title}</span>
                <span className="shrink-0 text-[12.5px] text-zinc-500" data-no-i18n>{`Juz ${juz} · Page ${page}`}</span>
                <Glyph name="search" className="h-4 w-4 shrink-0 text-zinc-400" />
            </button>

            {err && <div className="panel mt-5 p-5 text-center"><p className="text-[14px] text-zinc-600">Could not load this page. Check your connection and try again.</p><button onClick={() => { setErr(false); Promise.all(segs.map(([s]) => loadSurah(s))).then(() => force((x) => x + 1)).catch(() => setErr(true)); }} className="mt-3 min-h-10 rounded-full bg-brand-700 px-5 text-[14px] font-semibold text-white">Try again</button></div>}
            {!ready && !err && <p className="mt-10 text-center text-sm text-zinc-400">Loading…</p>}

            {ready && (
                <div className="panel mt-3 px-4 py-5" data-no-i18n onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                    {segs.map(([s, a1, a2]) => {
                        const d = cache.get(s);
                        const info = surah(s);
                        return (
                            <div key={`${s}:${a1}`} className="mb-4 last:mb-0">
                                {a1 === 1 && (
                                    <div className="mb-3 rounded-xl bg-gold-50/60 px-3 py-2 text-center ring-1 ring-gold-200/70">
                                        <div style={QURAN} className="text-[30px] leading-tight text-zinc-900" lang="ar">{info[2]}</div>
                                        <div className="text-[12px] text-zinc-500">{`${s}. ${info[3]} · ${info[4]}`}</div>
                                    </div>
                                )}
                                {a1 === 1 && d.bism && <div style={{ ...QURAN, fontSize: SIZES[size] }} className="mb-3 text-center text-brand-800" lang="ar" dir="rtl">{d.bism}</div>}
                                <p lang="ar" dir="rtl" style={{ ...QURAN, fontSize: SIZES[size], lineHeight: 2.2, textAlign: 'justify' }} className="text-zinc-900">
                                    {Array.from({ length: a2 - a1 + 1 }, (_, i) => a1 + i).map((a) => {
                                        const inRange = hl && hl.s === s && hl.to ? a >= hl.from && a <= hl.to : false;
                                        const saved = marked[s] === a;
                                        return (
                                            <span key={a} id={`v${s}-${a}`} onClick={() => mark(s, a)} className={`cursor-pointer rounded-lg py-0.5 ${inRange ? 'bg-gold-100' : saved ? 'bg-brand-50 ring-1 ring-brand-200' : ''}`}>
                                                {d.a[a - 1]}{' '}<span className="whitespace-nowrap text-[.72em] text-brand-700">﴿{toAr(a)}﴾</span>{' '}
                                            </span>
                                        );
                                    })}
                                </p>
                            </div>
                        );
                    })}
                    <div className="mt-2 text-center text-[13px] text-zinc-400" style={QURAN}>{toAr(page)}</div>
                </div>
            )}

            <div className="mt-4 flex items-center gap-2.5">
                <button disabled={page === 1} onClick={() => go(page - 1)} className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full bg-white text-[14px] font-semibold text-zinc-700 ring-1 ring-zinc-300 disabled:opacity-40"><Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 rotate-180" />Previous</button>
                <button onClick={() => setGoto(true)} className="min-h-12 shrink-0 rounded-full bg-zinc-100 px-4 text-[14px] font-semibold tabular-nums text-zinc-700" data-no-i18n>{`${page} / ${PAGES}`}</button>
                <button disabled={page === PAGES} onClick={() => go(page + 1)} className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full bg-brand-700 text-[14px] font-semibold text-white disabled:opacity-40">Next<Glyph name="chevron" weight="bold" className="h-3.5 w-3.5" /></button>
            </div>
            <Attribution />
            {toast && <div role="status" className="fixed inset-x-0 bottom-24 z-40 mx-auto w-max max-w-[90%] rounded-full bg-zinc-900/90 px-4 py-2 text-[13px] font-medium text-white shadow-lg">{toast}</div>}
            {listenAt !== null && quranAudio && <QuranListen cfg={quranAudio} items={items} title={`Page ${page}`} startAt={listenAt} onNextPage={page < PAGES ? () => go(page + 1) : undefined} onClose={() => setListenAt(null)} />}
            {goto && idx && <GoTo idx={idx} juz={juz} onClose={() => setGoto(false)} onPage={(p, h) => { setGoto(false); onPage(p, h); }} />}
        </>
    );
}

/** The list of 114 surahs, with search ("67", "mulk", "67:5" for a verse, or "p42" for a page). Asks whether to continue or start fresh. */
function Surahs({ idx, onOpen }) {
    const [q, setQ] = useState('');
    const [ask, setAsk] = useState(null);   // the surah we are asking about
    const last = store.get('quran:last', null);
    const saved = places.all();
    const jump = q.trim().match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
    const pg = q.trim().match(/^p(?:age)?\s*(\d{1,3})$/i);
    const list = useMemo(() => {
        const t = q.trim().toLowerCase().replace(/[^a-z0-9ʿʾ' -]/g, '');
        if (!t || jump || pg) return SURAHS;
        return SURAHS.filter((s) => String(s[0]) === t || s[3].toLowerCase().replace(/[-']/g, '').includes(t.replace(/[-']/g, '')) || s[4].toLowerCase().includes(t) || s[2].includes(q.trim()));
    }, [q, jump, pg]);

    const open = (n) => {
        if (!idx) return;
        const a = saved[n];
        if (a && a > 1) setAsk(n); else onOpen(pageOf(idx, n, 1));
    };
    const askPage = ask && idx ? pageOf(idx, ask, saved[ask]) : null;

    return (
        <>
            <h1 className="text-[22px] font-bold tracking-tight text-zinc-900">Quran</h1>
            <p className="mt-0.5 text-sm text-zinc-500">Read the Quran, in the script of the Madinah Mushaf.</p>

            {last && surah(last.s) && idx && (
                <button onClick={() => onOpen(last.page ?? pageOf(idx, last.s, last.a))} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-brand-800 p-4 text-left text-white shadow-md shadow-brand-900/15 active:bg-brand-900">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15"><Glyph name="book" weight="fill" className="h-6 w-6 text-gold-300" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold uppercase tracking-wider text-gold-300">Continue reading</span><span className="block truncate text-[16px] font-bold" data-no-i18n>{`${surah(last.s)[3]} · page ${last.page ?? pageOf(idx, last.s, last.a)}`}</span></span>
                    <Glyph name="chevron" weight="bold" className="h-4 w-4 text-white/60" />
                </button>
            )}

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600">
                <Glyph name="search" className="h-5 w-5 text-zinc-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a surah, or type 67:5 or p42" aria-label="Find a surah" className="min-h-11 w-full border-0 bg-transparent px-0 text-[15px] outline-none focus:ring-0" />
            </div>

            {idx && jump && surah(+jump[1]) && (
                <button onClick={() => { const a = Math.min(+jump[2], surah(+jump[1])[1]); onOpen(pageOf(idx, +jump[1], a), { s: +jump[1], from: a, to: a }); }} className="mt-3 flex w-full items-center gap-3 rounded-xl bg-gold-50 px-4 py-3 text-left ring-1 ring-gold-200 active:bg-gold-100">
                    <Glyph name="arrow" weight="bold" className="h-5 w-5 text-gold-700" /><span className="text-[15px] font-semibold text-gold-900" data-no-i18n>{`Open ${surah(+jump[1])[3]}, verse ${Math.min(+jump[2], surah(+jump[1])[1])}`}</span>
                </button>
            )}
            {idx && pg && +pg[1] >= 1 && +pg[1] <= PAGES && (
                <button onClick={() => onOpen(+pg[1])} className="mt-3 flex w-full items-center gap-3 rounded-xl bg-gold-50 px-4 py-3 text-left ring-1 ring-gold-200 active:bg-gold-100">
                    <Glyph name="arrow" weight="bold" className="h-5 w-5 text-gold-700" /><span className="text-[15px] font-semibold text-gold-900" data-no-i18n>{`Open page ${+pg[1]}`}</span>
                </button>
            )}

            <Link href="/quran/tajweed" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-white px-4 ring-1 ring-zinc-200 active:bg-zinc-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name="info" className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">Tajweed guide</span><span className="block text-[12.5px] text-zinc-500">The rules for reciting well, in plain words.</span></span>
                <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-400" />
            </Link>

            <Link href="/quran/downloads" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-white px-4 ring-1 ring-zinc-200 active:bg-zinc-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name="download" className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">Offline audio</span><span className="block text-[12.5px] text-zinc-500">Save a surah to listen without data.</span></span>
                <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-400" />
            </Link>

            <ul className="panel mt-4 overflow-hidden" data-no-i18n>
                {list.map((s) => (
                    <li key={s[0]} className="border-b border-zinc-100 last:border-0">
                        <button onClick={() => open(s[0])} className="flex min-h-[3.6rem] w-full items-center gap-3 px-4 py-2.5 text-left active:bg-zinc-50">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold tabular-nums text-brand-800">{s[0]}</span>
                            <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold text-zinc-900">{s[3]}</span><span className="block truncate text-[12.5px] text-zinc-500">{s[4]} · {s[5]} · {s[1]} verses{idx && saved[s[0]] > 1 && <span className="font-semibold text-gold-700">{` · you stopped at ${saved[s[0]]}`}</span>}</span></span>
                            <span style={QURAN} className="shrink-0 text-[24px] text-zinc-800" lang="ar">{s[2]}</span>
                        </button>
                    </li>
                ))}
                {list.length === 0 && <li className="p-6 text-center text-sm text-zinc-500">No surah matches.</li>}
            </ul>
            <Attribution />

            {ask && askPage && (
                <Sheet onClose={() => setAsk(null)}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">{`Continue ${surah(ask)[3]}?`}</h2>
                    <p className="mt-1 text-[14.5px] text-zinc-600">{`You stopped at verse ${saved[ask]}, on page ${askPage}.`}</p>
                    <button onClick={() => { setAsk(null); onOpen(askPage); }} className="mt-4 min-h-12 w-full rounded-full bg-brand-700 text-[15px] font-semibold text-white active:bg-brand-800">{`Continue from verse ${saved[ask]}`}</button>
                    <button onClick={() => { places.set(ask, 1); setAsk(null); onOpen(pageOf(idx, ask, 1)); }} className="mt-2.5 min-h-12 w-full rounded-full bg-zinc-100 text-[15px] font-semibold text-zinc-800 active:bg-zinc-200">Start from the beginning</button>
                    <button onClick={() => setAsk(null)} className="mt-1 min-h-11 w-full text-[14px] font-medium text-zinc-500">Cancel</button>
                </Sheet>
            )}
        </>
    );
}

export default function Reader({ start }) {
    const [idx, err, retry] = usePages();
    const [view, setView] = useState(null);   // null = the surah list; otherwise { page, hl }
    const opened = useRef(false);

    const sync = (page) => { try { window.history.replaceState(window.history.state, '', urlFor(page)); } catch { /* ignore */ } };
    const open = useCallback((page, hl = null) => { setView({ page, hl }); sync(page); }, []);
    const back = () => { setView(null); sync(null); };

    // A link can open the Quran at a page, or at a verse or a range (the "Read" button on a Quran portion).
    useEffect(() => {
        if (!idx || opened.current) return;
        opened.current = true;
        if (start?.page) open(clampPage(start.page));
        else if (start?.s) open(pageOf(idx, start.s, start.from), start.to ? { s: start.s, from: start.from, to: start.to } : null);
    }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps

    const waiting = !idx && !err && (start?.page || start?.s);
    return (
        <>
            <Head title="Quran" />
            {err && <div className="panel mt-6 p-5 text-center"><p className="text-[14px] text-zinc-600">Could not load the Quran. Check your connection and try again.</p><button onClick={retry} className="mt-3 min-h-10 rounded-full bg-brand-700 px-5 text-[14px] font-semibold text-white">Try again</button></div>}
            {waiting && <p className="mt-10 text-center text-sm text-zinc-400">Loading…</p>}
            {!err && !waiting && (view && idx
                ? <Reading idx={idx} page={view.page} hl={view.hl} onPage={(p, h) => open(p, h ?? view.hl)} onBack={back} />
                : <Surahs idx={idx} onOpen={open} />)}
        </>
    );
}

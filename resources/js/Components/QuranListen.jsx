import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Glyph from './Glyph';
import Sheet from './Sheet';
import { Select, Toggle } from './ui';
import { SURAHS } from '../lib/quranMeta';
import { removeVerses, savedCount, savedUrl, saveVerses, verseUrl } from '../lib/quranAudio';

const QURAN = { fontFamily: "'Amiri Quran', 'Noto Naskh Arabic', serif" };
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toAr = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/**
 * Listen to a run of verses: one surah, verse `from` to `to`. Streams by default; verses can be saved for offline.
 * Repeat each verse (for learning), loop the whole run, and change the speed.
 */
export default function QuranListen({ cfg, s, from, to, items: given, title, startAt = 0, onNextPage, onClose }) {
    const reciters = cfg.reciters;
    // The verses to play: either a list of [surah, verse], or one surah from `from` to `to`.
    const items = useMemo(() => given ?? Array.from({ length: to - from + 1 }, (_, i) => [s, from + i]), [given, s, from, to]);
    const [rk, setRk] = useState(() => (reciters.some((r) => r.key === store.get('quran:reciter', '')) ? store.get('quran:reciter') : reciters[0].key));
    const [repeat, setRepeat] = useState(() => store.get('quran:repeat', 1));
    const [loop, setLoop] = useState(() => store.get('quran:loop', false));
    const [turn, setTurn] = useState(() => store.get('quran:autoturn', true));   // go on to the next page when this one ends
    const [rate, setRate] = useState(() => store.get('quran:rate', 1));
    const [idx, setIdx] = useState(Math.min(startAt, items.length - 1));
    const [rep, setRep] = useState(1);
    const [playing, setPlaying] = useState(false);
    const [problem, setProblem] = useState('');
    const [texts, setTexts] = useState({});
    const [saved, setSaved] = useState(0);
    const [saving, setSaving] = useState(null);   // { done, total }
    const [note, setNote] = useState('');
    const reciter = reciters.find((r) => r.key === rk) ?? reciters[0];
    const urls = useMemo(() => items.map(([ss, a]) => verseUrl(cfg, reciter, ss, a)), [cfg, reciter, items]);

    const audio = useRef(null);
    const blob = useRef(null);
    const resume = useRef(false);
    const live = useRef({});
    live.current = { idx, rep, repeat, loop, rate, urls, items, turn, next: onNextPage };
    // When the page turns, `items` changes a moment before the position resets; never read past the end.
    const at = Math.min(idx, items.length - 1);
    const [cs, ca] = items[at];
    const info = SURAHS[cs - 1];
    const heading = title ?? `${SURAHS[items[0][0] - 1][3]} ${items[0][1]}${items.length > 1 ? `–${items[items.length - 1][1]}` : ''}`;

    // The verse text, from the same verified files the reader uses.
    useEffect(() => {
        let ok = true;
        const need = [...new Set(items.map(([ss]) => ss))];
        Promise.all(need.map((ss) => fetch(`/quran-data/${ss}.json`).then((r) => r.json()).then((d) => [ss, d.a]))).then((list) => ok && setTexts(Object.fromEntries(list))).catch(() => {});
        return () => { ok = false; };
    }, [items]);
    useEffect(() => { savedCount(urls).then(setSaved); }, [urls]);

    const play = useCallback(async (i, r = 1) => {
        const el = audio.current;
        if (!el) return;
        const { urls: list, rate: speed } = live.current;
        setIdx(i); setRep(r); setProblem('');
        const url = list[i];
        const local = await savedUrl(url);
        if (blob.current) URL.revokeObjectURL(blob.current);
        blob.current = local;
        el.src = local ?? url;
        el.playbackRate = speed;
        try { await el.play(); setPlaying(true); } catch { setPlaying(false); }
        // Warm the next verse so there is no gap.
        const next = list[i + 1];
        if (next) { const w = new Audio(); w.preload = 'auto'; w.src = next; }
    }, []);

    // One audio element for the whole sheet; what happens when a verse ends lives in one place.
    useEffect(() => {
        const el = new Audio();
        audio.current = el;
        const ended = () => {
            const { idx: i, rep: r, repeat: times, loop: again, items: v, turn: auto, next } = live.current;
            if (r < times) return play(i, r + 1);
            if (i + 1 < v.length) return play(i + 1, 1);
            if (again) return play(0, 1);
            if (auto && next) { resume.current = true; next(); return undefined; }   // the page turns; the effect below carries on
            setPlaying(false);
        };
        const failed = () => { setPlaying(false); setProblem(navigator.onLine ? 'This verse could not be played. Try again in a moment.' : 'You are offline. Save the verses for offline while you have a connection.'); };
        el.addEventListener('ended', ended);
        el.addEventListener('error', failed);
        // Some recordings say they are a little longer than the audio they hold, so the browser reaches the end and
        // waits forever without saying "ended". If playback sits still right at the end, carry on ourselves.
        let tick = Date.now(); let last = -1;
        const moved = () => { if (el.currentTime !== last) { last = el.currentTime; tick = Date.now(); } };
        const fresh = () => { last = -1; tick = Date.now(); };
        el.addEventListener('timeupdate', moved); el.addEventListener('loadstart', fresh);
        const watchdog = setInterval(() => {
            if (el.paused || el.ended || !Number.isFinite(el.duration) || !el.src) return;
            if (el.currentTime >= el.duration - 0.8 && Date.now() - tick > 1500) { fresh(); ended(); }
        }, 500);
        return () => {
            clearInterval(watchdog);
            el.removeEventListener('timeupdate', moved); el.removeEventListener('loadstart', fresh);
            el.pause(); el.removeAttribute('src'); el.load();
            el.removeEventListener('ended', ended); el.removeEventListener('error', failed);
            if (blob.current) URL.revokeObjectURL(blob.current);
        };
    }, [play]);

    // The reader turned the page for us: carry on from the first verse of the new page.
    useEffect(() => {
        if (!resume.current) return;
        resume.current = false;
        setRep(1);
        play(0, 1);
    }, [items, play]);

    // Lock-screen and headset controls.
    useEffect(() => {
        if (!('mediaSession' in navigator)) return undefined;
        const ms = navigator.mediaSession;
        ms.metadata = new window.MediaMetadata({ title: `${info[3]} ${ca}`, artist: reciter.name, album: 'Student Affairs' });
        ms.setActionHandler('play', () => audio.current?.play().then(() => setPlaying(true)).catch(() => {}));
        ms.setActionHandler('pause', () => { audio.current?.pause(); setPlaying(false); });
        ms.setActionHandler('nexttrack', () => idx + 1 < items.length && play(idx + 1));
        ms.setActionHandler('previoustrack', () => idx > 0 && play(idx - 1));
        return () => { ['play', 'pause', 'nexttrack', 'previoustrack'].forEach((a) => ms.setActionHandler(a, null)); };
    }, [idx, items, reciter, info, ca, play]);

    const toggle = () => {
        const el = audio.current;
        if (playing) { el.pause(); setPlaying(false); return; }
        if (!el.src) { play(idx, rep); return; }
        el.play().then(() => setPlaying(true)).catch(() => play(idx, rep));
    };
    const changeReciter = (k) => {
        setRk(k); store.set('quran:reciter', k);
        // Carry on from the same verse with the new reciter.
        if (playing) setTimeout(() => play(live.current.idx, live.current.rep), 0);
        else if (audio.current) { audio.current.pause(); audio.current.removeAttribute('src'); }
    };
    const changeRate = (v) => { setRate(v); store.set('quran:rate', v); if (audio.current) audio.current.playbackRate = v; };

    const allSaved = saved === urls.length;
    const save = async () => {
        setNote(''); setSaving({ done: 0, total: urls.length });
        try {
            const bytes = await saveVerses(urls, (done, total) => setSaving({ done, total }));
            setNote(bytes ? `Saved ${mb(bytes)}.` : '');
        } catch { setNote('Could not save. Check your connection and try again.'); }
        setSaving(null);
        setSaved(await savedCount(urls));
    };
    const forget = async () => { await removeVerses(urls); setSaved(0); setNote(''); };

    return (
        <Sheet onClose={() => { onClose(); }} tall>
            <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Listen</div>
                    <h2 className="truncate text-[18px] font-semibold text-zinc-900" data-no-i18n>{heading}</h2>
                </div>
                <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600 active:bg-zinc-200"><Glyph name="close" className="h-5 w-5" /></button>
            </div>

            <div className="mt-4 rounded-2xl bg-zinc-50 px-4 py-5 ring-1 ring-zinc-100" data-no-i18n>
                <div className="mb-2 flex items-center justify-between text-[12.5px] text-zinc-500">
                    <span>{`${info[3]} · verse ${ca} · ${at + 1} of ${items.length}`}</span>
                    {repeat > 1 && <span>{`Time ${rep} of ${repeat}`}</span>}
                </div>
                <p lang="ar" dir="rtl" style={{ ...QURAN, fontSize: 30, lineHeight: 2.1, textAlign: 'center' }} className="min-h-[3.5em] text-zinc-900">
                    {texts[cs] ? <>{texts[cs][ca - 1]} <span className="text-[.6em] text-brand-700">﴿{toAr(ca)}﴾</span></> : ' '}
                </p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-5">
                <button onClick={() => at > 0 && play(at - 1)} disabled={at === 0} aria-label="Previous verse" className="grid h-12 w-12 place-items-center rounded-full bg-zinc-100 text-zinc-700 disabled:opacity-40 active:bg-zinc-200"><Glyph name="chevron" weight="bold" className="h-5 w-5 rotate-180" /></button>
                <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid h-16 w-16 place-items-center rounded-full bg-brand-700 text-white shadow-lg shadow-brand-900/20 active:bg-brand-800">
                    {playing
                        ? <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                        : <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" /></svg>}
                </button>
                <button onClick={() => at + 1 < items.length && play(at + 1)} disabled={at + 1 >= items.length} aria-label="Next verse" className="grid h-12 w-12 place-items-center rounded-full bg-zinc-100 text-zinc-700 disabled:opacity-40 active:bg-zinc-200"><Glyph name="chevron" weight="bold" className="h-5 w-5" /></button>
            </div>
            {problem && <p role="alert" className="mt-3 text-center text-[13px] text-rose-600">{problem}</p>}

            <div className="mt-5 space-y-3">
                <div>
                    <label className="mb-1 block text-[13px] font-semibold text-zinc-700" htmlFor="rec">Reciter</label>
                    <Select id="rec" value={rk} onChange={(e) => changeReciter(e.target.value)}>{reciters.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</Select>
                    <p className="mt-1 text-[12.5px] text-zinc-500">{reciter.about}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-[13px] font-semibold text-zinc-700" htmlFor="rep">Repeat each verse</label>
                        <Select id="rep" value={repeat} onChange={(e) => { const v = Number(e.target.value); setRepeat(v); store.set('quran:repeat', v); }}>{[1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>{n === 1 ? 'Once' : `${n} times`}</option>)}</Select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[13px] font-semibold text-zinc-700" htmlFor="rate">Speed</label>
                        <Select id="rate" value={rate} onChange={(e) => changeRate(Number(e.target.value))}>{[0.75, 1, 1.25].map((n) => <option key={n} value={n}>{n === 1 ? 'Normal' : `${n}×`}</option>)}</Select>
                    </div>
                </div>
                <div className="flex min-h-12 items-center justify-between rounded-xl bg-zinc-50 px-4 ring-1 ring-zinc-100">
                    <span className="text-[14.5px] font-semibold text-zinc-800">Play again from the start</span>
                    <Toggle on={loop} onChange={(v) => { setLoop(v); store.set('quran:loop', v); }} label="Play again from the start" />
                </div>
                {onNextPage && (
                    <div className={`flex min-h-12 items-center justify-between rounded-xl bg-zinc-50 px-4 ring-1 ring-zinc-100 ${loop ? 'opacity-50' : ''}`}>
                        <span className="min-w-0 pr-3"><span className="block text-[14.5px] font-semibold text-zinc-800">Turn the page when it ends</span>{loop && <span className="block text-[12px] text-zinc-500">Off while it plays again from the start.</span>}</span>
                        <Toggle on={turn && !loop} disabled={loop} onChange={(v) => { setTurn(v); store.set('quran:autoturn', v); }} label="Turn the page when it ends" />
                    </div>
                )}
                <div className="rounded-xl bg-zinc-50 px-4 py-3 ring-1 ring-zinc-100">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-[14.5px] font-semibold text-zinc-800">{allSaved ? 'Saved for offline' : 'Save for offline'}</div>
                            <div className="text-[12.5px] text-zinc-500" data-no-i18n>{saving ? `Saving ${saving.done} of ${saving.total}…` : allSaved ? `${urls.length} verses on this phone` : saved ? `${saved} of ${urls.length} verses saved` : 'Listen without data, any time.'}</div>
                        </div>
                        {allSaved
                            ? <button onClick={forget} className="min-h-10 shrink-0 rounded-full bg-white px-4 text-[13px] font-semibold text-zinc-700 ring-1 ring-zinc-300">Remove</button>
                            : <button onClick={save} disabled={!!saving} className="min-h-10 shrink-0 rounded-full bg-brand-700 px-4 text-[13px] font-semibold text-white disabled:opacity-60">Save</button>}
                    </div>
                    {note && <p className="mt-1.5 text-[12.5px] text-zinc-600" data-no-i18n>{note}</p>}
                    {onNextPage && <Link href={`/quran/downloads?s=${cs}`} className="mt-2 inline-block text-[13px] font-semibold text-brand-700">Save the whole surah instead</Link>}
                </div>
            </div>
        </Sheet>
    );
}

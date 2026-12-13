// Saving whole surahs for offline listening. Runs in the page (not on our server) and carries on while you move
// around the app; it stops if the app is closed, and picking it up again resumes where it left off.
import { useSyncExternalStore } from 'react';
import { AUDIO_CACHE, verseUrl } from './quranAudio';
import { SURAH_CHARS } from './quranSizes';
import { SURAHS } from './quranMeta';

const jobs = new Map();           // "folder:surah" -> { done, total, state, ctl }
let snap = new Map();
const listeners = new Set();
const publish = () => { snap = new Map(jobs); listeners.forEach((l) => l()); };
export const useJobs = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => snap);
export const jobKey = (folder, s) => `${folder}:${s}`;
const canCache = () => typeof caches !== 'undefined';

const SIZES = 'quran:audio:sizes';   // real bytes saved per "folder:surah", remembered on this phone
const readSizes = () => { try { return JSON.parse(localStorage.getItem(SIZES) || '{}'); } catch { return {}; } };
const writeSizes = (v) => { try { localStorage.setItem(SIZES, JSON.stringify(v)); } catch { /* private mode */ } };
export const savedBytes = (folder, s) => readSizes()[jobKey(folder, s)] ?? null;

/** About how big a surah's audio is. Rough (within about a quarter), enough to say "about 40 MB". */
export function estimateBytes(reciter, s) {
    const f = reciter.size ?? { per_char: 4000, per_verse: 0 };
    return Math.max(60000, f.per_char * SURAH_CHARS[s - 1] + f.per_verse * SURAHS[s - 1][1]);
}
export const prettySize = (b) => (b >= 1048576 ? `${b >= 10485760 ? Math.round(b / 1048576) : (b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** { folder: { surah: versesSaved } } for everything saved on this phone. One pass over the cache. */
export async function tally() {
    const out = {};
    if (!canCache()) return out;
    try {
        const keys = await (await caches.open(AUDIO_CACHE)).keys();
        const re = /\/([^/]+)\/(\d{3})(\d{3})\.mp3$/;
        for (const k of keys) {
            const m = re.exec(k.url);
            if (!m) continue;
            const by = out[m[1]] ?? (out[m[1]] = {});
            by[+m[2]] = (by[+m[2]] ?? 0) + 1;
        }
    } catch { /* ignore */ }
    return out;
}

export async function freeSpace() {
    try { const e = await navigator.storage?.estimate?.(); return e?.quota ? e.quota - (e.usage ?? 0) : null; } catch { return null; }
}

export async function startSurah(cfg, reciter, s) {
    const key = jobKey(reciter.folder, s);
    if (jobs.has(key) && jobs.get(key).state === 'running') return;
    const ctl = new AbortController();
    const urls = Array.from({ length: SURAHS[s - 1][1] }, (_, i) => verseUrl(cfg, reciter, s, i + 1));
    const job = { done: 0, total: urls.length, state: 'running', ctl };
    jobs.set(key, job); publish();
    try {
        const cache = await caches.open(AUDIO_CACHE);
        const todo = [];
        for (const u of urls) { if (await cache.match(u)) job.done++; else todo.push(u); }
        publish();
        let bytes = 0; let next = 0; let failed = false;
        const worker = async () => {
            while (next < todo.length && !failed && !ctl.signal.aborted) {
                const u = todo[next++];
                try {
                    const r = await fetch(u, { mode: 'cors', signal: ctl.signal });
                    if (!r.ok) throw new Error('http');
                    bytes += Number(r.headers.get('content-length') || 0);
                    await cache.put(u, r);
                    job.done++; publish();
                } catch (e) { if (!ctl.signal.aborted) failed = true; }
            }
        };
        await Promise.all(Array.from({ length: 4 }, worker));
        if (bytes) { const z = readSizes(); z[key] = (z[key] ?? 0) + bytes; writeSizes(z); }
        if (ctl.signal.aborted) { jobs.delete(key); publish(); return; }
        if (failed) { job.state = 'error'; publish(); return; }
        jobs.delete(key); publish();
        try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
    } catch { job.state = 'error'; publish(); }
}

export const cancelSurah = (folder, s) => jobs.get(jobKey(folder, s))?.ctl.abort();

export async function removeSurah(cfg, reciter, s) {
    if (!canCache()) return;
    const cache = await caches.open(AUDIO_CACHE);
    await Promise.all(Array.from({ length: SURAHS[s - 1][1] }, (_, i) => cache.delete(verseUrl(cfg, reciter, s, i + 1))));
    const z = readSizes(); delete z[jobKey(reciter.folder, s)]; writeSizes(z);
    publish();
}

export async function removeAll() {
    if (canCache()) await caches.delete(AUDIO_CACHE);
    writeSizes({});
    publish();
}

// Quran audio helpers: where a verse's file lives, and saving verses on the phone for offline listening.
// Files are one small mp3 per verse. Saved ones live in the browser's Cache Storage (never on our server).

export const AUDIO_CACHE = 'quran-audio-v1';
const pad = (n) => String(n).padStart(3, '0');
export const verseUrl = (cfg, reciter, s, a) => `${cfg.base}/${reciter.folder}/${pad(s)}${pad(a)}.mp3`;
const canCache = () => typeof caches !== 'undefined';

/** A playable address for a saved verse (or null if it isn't saved). Remember to revoke it when you are done. */
export async function savedUrl(url) {
    if (!canCache()) return null;
    try {
        const hit = await (await caches.open(AUDIO_CACHE)).match(url);
        return hit ? URL.createObjectURL(await hit.blob()) : null;
    } catch { return null; }
}

/** How many of these verses are already saved on this phone. */
export async function savedCount(urls) {
    if (!canCache()) return 0;
    try {
        const c = await caches.open(AUDIO_CACHE);
        let n = 0;
        for (const u of urls) if (await c.match(u)) n++;
        return n;
    } catch { return 0; }
}

/** Save verses for offline. Reports progress; stops quietly if cancelled. Returns the bytes saved. */
export async function saveVerses(urls, onProgress, signal) {
    if (!canCache()) throw new Error('unsupported');
    const c = await caches.open(AUDIO_CACHE);
    let bytes = 0;
    for (let i = 0; i < urls.length; i++) {
        if (signal?.aborted) break;
        if (!(await c.match(urls[i]))) {
            const r = await fetch(urls[i], { mode: 'cors', signal });
            if (!r.ok) throw new Error('save');
            bytes += Number(r.headers.get('content-length') || 0);
            await c.put(urls[i], r);
        }
        onProgress?.(i + 1, urls.length);
    }
    try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
    return bytes;
}

export async function removeVerses(urls) {
    if (!canCache()) return;
    const c = await caches.open(AUDIO_CACHE);
    await Promise.all(urls.map((u) => c.delete(u)));
}

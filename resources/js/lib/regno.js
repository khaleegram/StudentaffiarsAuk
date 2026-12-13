/* AUK registration numbers: AAA/AAA/00/0000. Letters are capitalised and the slashes appear by themselves while typing. */
export const REG_EXAMPLE = 'AUK/CSC/24/0001';

export function formatRegNo(raw, typing = true) {
    const kept = [];
    for (const c of String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '')) {
        if (kept.length >= 12) break;
        if (kept.length < 6 ? /[A-Z]/.test(c) : /[0-9]/.test(c)) kept.push(c);
    }
    const out = [kept.slice(0, 3), kept.slice(3, 6), kept.slice(6, 8), kept.slice(8, 12)].filter((g) => g.length).map((g) => g.join('')).join('/');
    // A slash follows each completed part as you type, but not when you are deleting.
    return typing && [3, 6, 8].includes(kept.length) ? `${out}/` : out;
}

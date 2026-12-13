// English / Hausa. English is the source text in the code; when Hausa is on, every piece of
// visible text (and placeholders, labels, titles) is translated in the browser as it appears.
// Nothing is translated twice, names and other people's text are left as typed, and anything
// not in the dictionary simply stays in English.
import { exact, patterns, days, months } from './ha';

const KEY = 'lang';
export const getLang = () => { try { return localStorage.getItem(KEY) === 'ha' ? 'ha' : 'en'; } catch { return 'en'; } };
export const setLang = (l) => { try { localStorage.setItem(KEY, l); } catch { /* private mode */ } window.location.reload(); };

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'CODE']);
const ready = (s) => s.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (m) => days[m]).replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b(?=\s*[\d,·]|$)/g, (m) => months[m]);
const DATEISH = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/;

function translate(raw) {
    const t = raw.trim();
    if (!t || t.length > 600) return null;
    let out = exact[t];
    if (out === undefined) {
        for (const [re, fn] of patterns) {
            const m = t.match(re);
            if (m) { out = fn(...m.slice(1)); break; }
        }
    }
    if (out === undefined && DATEISH.test(t)) {
        const d = ready(t);
        if (d !== t) out = d;
    }
    if (out === undefined || out === t) return null;
    return raw.replace(t, out);
}

function fixNode(n) {
    if (n.nodeType === 3) {
        if (n.parentElement && (SKIP.has(n.parentElement.tagName) || n.parentElement.tagName === 'TEXTAREA' || n.parentElement.closest('[data-no-i18n]'))) return;
        // React draws "{n} member{n === 1 ? '' : 's'}" as separate pieces: fold the plural "s" in.
        if (n.data === 's' && n.previousSibling?.nodeType === 3) { n.data = ''; return; }
        const plural = n.nextSibling?.nodeType === 3 && n.nextSibling.data === 's';
        const r = translate(plural ? n.data.replace(/(\S)(\s*)$/, '$1s$2') : n.data);
        if (r !== null) n.data = r;
        return;
    }
    if (n.nodeType !== 1 || SKIP.has(n.tagName) || n.closest?.('[data-no-i18n]')) return;
    for (const a of ATTRS) {
        const v = n.getAttribute(a);
        if (v) { const r = translate(v); if (r !== null) n.setAttribute(a, r); }
    }
    if (n.tagName === 'TEXTAREA') return; // what people type is theirs
    for (const c of n.childNodes) fixNode(c);
}

export function startTranslator() {
    if (getLang() !== 'ha') return;
    document.documentElement.lang = 'ha';
    const root = document.getElementById('app') || document.body;
    fixNode(root);
    new MutationObserver((list) => {
        for (const m of list) {
            if (m.type === 'characterData') fixNode(m.target);
            else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); const r = v && translate(v); if (r) m.target.setAttribute(m.attributeName, r); }
            else m.addedNodes.forEach(fixNode);
        }
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

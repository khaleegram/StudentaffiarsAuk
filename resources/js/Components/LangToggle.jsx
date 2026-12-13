import { getLang, setLang } from '../lib/i18n';

/** English / Hausa. Shows the language you would switch TO. */
export default function LangToggle({ className = '' }) {
    const ha = getLang() === 'ha';
    return (
        <button type="button" onClick={() => setLang(ha ? 'en' : 'ha')} data-no-i18n aria-label={ha ? 'Switch to English' : 'Canza zuwa Hausa (Switch to Hausa)'} title={ha ? 'English' : 'Hausa'} className={`flex h-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white px-2 text-[12px] font-bold tracking-wide text-zinc-700 active:bg-zinc-100 ${className}`}>
            {ha ? 'EN' : 'HA'}
        </button>
    );
}

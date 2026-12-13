import { Head, Link } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { PageTitle } from '../../Components/ui';
import { getLang } from '../../lib/i18n';
import { GUIDE } from '../../lib/tajweedGuide';
import { SURAHS } from '../../lib/quranMeta';

const AR = { fontFamily: "'Amiri Quran Variable', 'Amiri Quran', 'Scheherazade New', serif" };

function Example({ s, a, word }) {
    return (
        <Link href={`/quran?s=${s}&from=${a}&to=${a}`} className="flex min-h-10 items-center gap-1.5 rounded-full bg-brand-50 px-3.5 text-[13px] font-semibold text-brand-800 ring-1 ring-brand-100 active:bg-brand-100">
            <Glyph name="book" className="h-4 w-4" />{SURAHS[s - 1][3]} {a}<Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 text-brand-500" />
        </Link>
    );
}

function Rule({ r, t, last }) {
    return (
        <div className={`px-4 py-4 ${last ? '' : 'border-b border-zinc-100'}`}>
            <h3 className="text-[15.5px] font-semibold text-zinc-900">{r.name[t]}</h3>
            <p className="mt-1 text-[14.5px] leading-relaxed text-zinc-700">{r.body[t]}</p>
            {r.letters && (
                <div className="mt-3 rounded-xl bg-zinc-50 px-3.5 py-2.5 ring-1 ring-zinc-100">
                    {r.letterNote && <div className="text-[12px] font-medium uppercase tracking-wide text-zinc-500">{r.letterNote[t]}</div>}
                    <div style={AR} lang="ar" dir="rtl" className="mt-0.5 text-[26px] leading-[1.7] text-zinc-900">{r.letters}</div>
                </div>
            )}
            {r.ex && (
                <div className="mt-3">
                    <div className="mb-1.5 text-[12px] font-medium uppercase tracking-wide text-zinc-500">{t === 'ha' ? 'Duba shi a Alƙur\'ani' : 'See it in the Quran'}</div>
                    <div className="flex flex-wrap gap-2">{r.ex.map(([s, a]) => <Example key={`${s}:${a}`} s={s} a={a} />)}</div>
                </div>
            )}
        </div>
    );
}

export default function Tajweed() {
    const t = getLang();
    return (
        <>
            <Head title={t === 'ha' ? 'Jagorar Tajweed' : 'Tajweed guide'} />
            <PageTitle title={t === 'ha' ? 'Jagorar Tajweed' : 'Tajweed guide'} back="/quran" />
            {/* data-no-i18n: this page carries its own English and Hausa text, so the page translator leaves it alone. */}
            <div data-no-i18n>
                <p className="text-[14.5px] leading-relaxed text-zinc-600">{GUIDE.intro[t]}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-zinc-500">{GUIDE.counts[t]}</p>

                <div className="mt-5 space-y-3">
                    {GUIDE.topics.map((topic) => (
                        <details key={topic.id} className="panel group overflow-hidden">
                            <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-3 px-4 py-3 active:bg-zinc-50 [&::-webkit-details-marker]:hidden">
                                <span style={AR} lang="ar" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-[24px] leading-none text-brand-800 ring-1 ring-brand-100">{topic.ar}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[16px] font-semibold text-zinc-900">{topic.title[t]}</span>
                                    <span className="block text-[13px] leading-snug text-zinc-500">{topic.about[t]}</span>
                                </span>
                                <Glyph name="chevron" weight="bold" className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-90" />
                            </summary>
                            <div className="border-t border-zinc-100">
                                {topic.rules.map((r, i) => <Rule key={r.name.en} r={r} t={t} last={i === topic.rules.length - 1} />)}
                            </div>
                        </details>
                    ))}
                </div>
                <p className="mt-6 pb-2 text-center text-[12px] text-zinc-400">{t === 'ha' ? "Jagora ne na koyo. Malaminka ne ke da ikon ƙarshe." : 'A learning guide. Your teacher has the final word.'}</p>
            </div>
        </>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { PageTitle, Toggle } from '../../Components/ui';

const EDIT = { levels: 'levels', meetings: 'schedule', details: 'details', questions: 'questions', attendance: 'attendance', quran: 'progress' };
// Each tool has its own picture and colour, so the list reads at a glance.
const LOOK = {
    levels: ['users', 'bg-sky-100 text-sky-800'], meetings: ['calendar', 'bg-gold-100 text-gold-800'], attendance: ['check', 'bg-brand-100 text-brand-800'],
    details: ['idea', 'bg-rose-100 text-rose-700'], questions: ['chat', 'bg-sky-100 text-sky-800'], quran: ['book', 'bg-brand-100 text-brand-800'],
};

export default function Tools({ kind, group, tools }) {
    const base = `/groups/${kind}/${group.id}`;
    const set = (tool, on) => router.post(`${base}/tools`, { tool, on }, { preserveScroll: true });
    return (
        <>
            <Head title="Set up" />
            <PageTitle title="Set up" back={base} subtitle={`${group.name}. Switch on only what you need.`} />
            <div className="divide-y divide-zinc-200/80">
                {tools.map((t) => {
                    const [icon, tone] = LOOK[t.key] ?? ['gear', 'bg-zinc-100 text-zinc-700'];
                    return (
                        <div key={t.key} className="py-4 first:pt-1">
                            <div className="flex items-center gap-3.5">
                                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${t.on ? tone : 'bg-zinc-100 text-zinc-400'}`}><Glyph name={icon} className="h-6 w-6" /></span>
                                <div className="min-w-0 flex-1">
                                    <div className={`text-[15.5px] font-semibold ${t.on ? 'text-zinc-900' : 'text-zinc-600'}`}>{t.title}</div>
                                    <div className="text-[13px] leading-snug text-zinc-500">{t.hint}</div>
                                </div>
                                <Toggle on={t.on} onChange={(v) => set(t.key, v)} label={t.title} />
                            </div>
                            {t.on && (
                                <Link href={`${base}/${EDIT[t.key]}`} className="ml-[62px] mt-2 inline-flex min-h-10 items-center gap-1 text-[14px] font-semibold text-brand-700">
                                    {t.key === 'attendance' ? 'Take attendance' : t.key === 'quran' ? 'Open progress' : t.count ? `Edit (${t.count})` : 'Set it up'}
                                    <Glyph name="chevron" weight="bold" className="h-4 w-4" />
                                </Link>
                            )}
                        </div>
                    );
                })}
            </div>
        </>
    );
}

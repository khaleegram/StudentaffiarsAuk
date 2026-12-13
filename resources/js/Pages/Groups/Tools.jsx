import { Head, Link, router } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { PageTitle, Toggle } from '../../Components/ui';

const EDIT = { levels: 'levels', meetings: 'schedule', details: 'details', questions: 'questions', attendance: 'attendance', quran: 'progress' };
// Each tool has its own picture and colour, so the list reads at a glance.
const LOOK = {
    levels: ['users', 'bg-sky-100 text-sky-800'], meetings: ['calendar', 'bg-gold-100 text-gold-800'], attendance: ['check', 'bg-brand-100 text-brand-800'],
    details: ['idea', 'bg-rose-100 text-rose-700'], questions: ['chat', 'bg-sky-100 text-sky-800'], quran: ['book', 'bg-brand-100 text-brand-800'],
};

function Row({ t, base, set }) {
    const [icon, tone] = LOOK[t.key] ?? ['gear', 'bg-zinc-100 text-zinc-700'];
    const go = t.key === 'attendance' ? 'Take attendance' : t.key === 'quran' ? 'Open progress' : t.count ? `Edit (${t.count})` : 'Set it up';
    return (
        <div className="flex items-center gap-3 py-2.5">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${t.on ? tone : 'bg-zinc-100 text-zinc-400'}`}><Glyph name={icon} className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
                <div className={`truncate text-[15px] font-semibold ${t.on ? 'text-zinc-900' : 'text-zinc-700'}`}>{t.title}</div>
                {t.on
                    ? <Link href={`${base}/${EDIT[t.key]}`} className="inline-flex min-h-8 items-center gap-0.5 text-[13px] font-semibold text-brand-700">{go}<Glyph name="chevron" weight="bold" className="h-3.5 w-3.5" /></Link>
                    : <div className="truncate text-[12.5px] text-zinc-500">{t.hint}</div>}
            </div>
            <Toggle on={t.on} onChange={(v) => set(t.key, v)} label={t.title} />
        </div>
    );
}

export default function Tools({ kind, group, tools }) {
    const base = `/groups/${kind}/${group.id}`;
    const set = (tool, on) => router.post(`${base}/tools`, { tool, on }, { preserveScroll: true });
    const used = tools.filter((t) => t.on);
    const more = tools.filter((t) => ! t.on);
    return (
        <>
            <Head title="Set up" />
            <PageTitle title="Set up" back={base} subtitle={`${group.name}. Switch on only what you need.`} />
            {used.length > 0 && (
                <>
                    <h2 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{`In use (${used.length})`}</h2>
                    <div className="divide-y divide-zinc-200/80">{used.map((t) => <Row key={t.key} t={t} base={base} set={set} />)}</div>
                </>
            )}
            {more.length > 0 && (
                <div className={`-mx-4 px-4 pb-2 pt-4 ${used.length ? 'mt-6 bg-brand-50' : ''}`}>
                    <h2 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{used.length ? 'Add more' : 'Switch on what you need'}</h2>
                    <div className="divide-y divide-zinc-200/60">{more.map((t) => <Row key={t.key} t={t} base={base} set={set} />)}</div>
                </div>
            )}
        </>
    );
}

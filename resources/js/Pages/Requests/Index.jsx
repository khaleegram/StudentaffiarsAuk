import { Head, Link, router } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { Workflow } from '../../Components/pickers';
import { Badge, Empty, Pager } from '../../Components/ui';

const KINDS = [
    ['complaint', 'warn', 'Report a problem', 'Tell us what went wrong'],
    ['request', 'ask', 'Ask for something', 'A letter, a document, an appointment'],
    ['feedback', 'idea', 'Share an idea', 'Say what you think'],
];
const ICON = { request: 'ask', complaint: 'warn', feedback: 'idea' };

function Thread({ r, admin }) {
    const done = r.status === 'resolved';
    return (
        <Link href={`/requests/${r.id}`} className="flex gap-3 border-b border-zinc-100 px-4 py-3.5 last:border-0 active:bg-zinc-50">
            <span className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${r.replied ? 'bg-brand-700 text-white' : 'bg-zinc-100 text-zinc-500'}`}><Glyph name={ICON[r.type]} className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold text-zinc-900">{r.subject}</span>
                    <span className="shrink-0 text-xs text-zinc-400">{r.when}</span>
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-zinc-500">{admin ? `${r.from} · ${r.reg_no || 'no reg. no.'} · ${r.category}` : r.category}</span>
                <span className="mt-1.5 flex items-center gap-1.5">
                    {r.priority === 'urgent' && <Badge tone="rose">Urgent</Badge>}
                    {done ? <span className="text-xs font-semibold text-zinc-500">Closed</span>
                        : r.replied ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700"><span className="h-1.5 w-1.5 rounded-full bg-brand-600" />Reply ready</span>
                        : <span className="text-xs font-semibold text-gold-700">Waiting for Student Affairs</span>}
                </span>
            </span>
        </Link>
    );
}

export default function Index({ requests, isAdmin, status, category, q, categories, counts }) {
    const go = (extra) => router.get('/requests', { status, category, q, ...extra }, { preserveState: true, replace: true });
    const list = requests.data;

    if (isAdmin) {
        return (
            <>
                <Head title="Requests" />
                <h1 className="text-[22px] font-bold tracking-tight text-zinc-900">Student requests</h1>
                <form className="mt-3" onSubmit={(e) => { e.preventDefault(); go({ q: new FormData(e.target).get('q') }); }}>
                    <div className="flex items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand-600"><Glyph name="search" className="h-5 w-5 text-zinc-400" /><input name="q" defaultValue={q} placeholder="Name, reg. number or title" className="min-h-11 w-full border-0 bg-transparent text-[15px] outline-none" /></div>
                </form>
                <div className="mt-3"><Workflow value={status ?? ''} onChange={(v) => go({ status: v || undefined })} items={[['', 'All', Object.values(counts ?? {}).reduce((a, b) => a + b, 0)], ['open', 'Open', counts?.open ?? 0], ['in_review', 'In review', counts?.in_review ?? 0], ['resolved', 'Done', counts?.resolved ?? 0]]} /></div>
                <select value={category ?? ''} onChange={(e) => go({ category: e.target.value || undefined })} aria-label="Topic" className="mt-2.5 min-h-11 w-full rounded-xl border-0 bg-white px-3.5 text-[14.5px] text-zinc-800 ring-1 ring-zinc-200"><option value="">All topics</option>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <div className="panel mt-4 overflow-hidden">{list.length ? list.map((r) => <Thread key={r.id} r={r} admin />) : <p className="p-6 text-center text-sm text-zinc-500">No requests match.</p>}</div>
                <Pager data={requests} />
            </>
        );
    }

    return (
        <>
            <Head title="Help" />
            <h1 className="text-[22px] font-bold tracking-tight text-zinc-900">How can we help?</h1>
            <p className="mt-1 text-sm text-zinc-500">Student Affairs replies right here.</p>
            <div className="mt-4 grid gap-2.5">
                {KINDS.map(([k, icon, title, sub]) => (
                    <Link key={k} href={`/requests/new?type=${k}`} className="panel flex items-center gap-3.5 p-3.5 active:scale-[.99]">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name={icon} className="h-6 w-6" /></span>
                        <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">{title}</span><span className="block text-[13px] text-zinc-500">{sub}</span></span>
                        <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-300" />
                    </Link>
                ))}
            </div>
            {list.length > 0 && (
                <>
                    <h2 className="mb-2 mt-7 text-[13px] font-semibold uppercase tracking-wider text-zinc-500">Your messages</h2>
                    <div className="panel overflow-hidden">{list.map((r) => <Thread key={r.id} r={r} />)}</div>
                    <Pager data={requests} />
                </>
            )}
        </>
    );
}

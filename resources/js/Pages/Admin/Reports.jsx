import { Head } from '@inertiajs/react';
import { Empty, PageTitle, StatusBadge, naira } from '../../Components/ui';

export default function Reports({ totals, programmes }) {
    const figures = [[totals.students, 'Students'], [totals.registrations, 'Places taken'], [naira(totals.revenue_kobo), 'Paid in'], [totals.open_requests, 'Open requests']];
    return (
        <>
            <Head title="Reports" />
            <PageTitle title="Reports" back="/admin" subtitle="How the platform is being used" />
            <div className="panel grid grid-cols-2 divide-x divide-y divide-zinc-100 overflow-hidden">
                {figures.map(([v, l], i) => (
                    <div key={l} className={`px-4 py-3.5 ${i < 2 ? 'border-t-0' : ''}`}>
                        <div className="text-[22px] font-bold tabular-nums tracking-tight text-zinc-900">{v}</div>
                        <div className="text-xs text-zinc-500">{l}</div>
                    </div>
                ))}
            </div>
            <h2 className="mb-2 mt-6 px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-500">Programmes</h2>
            {programmes.length ? (
                <ul className="panel px-4">
                    {programmes.map((p) => {
                        const pct = p.capacity ? Math.min(100, Math.round((p.confirmed / p.capacity) * 100)) : null;
                        return (
                            <li key={p.id} className="border-b border-zinc-100 py-3 last:border-0">
                                <div className="flex items-start justify-between gap-2"><span className="text-[15px] font-semibold text-zinc-900">{p.title}</span><StatusBadge status={p.status} /></div>
                                <div className="mt-1 flex flex-wrap gap-x-4 text-[13px] text-zinc-500"><span><b className="text-zinc-900">{p.confirmed}</b>{p.capacity ? ` of ${p.capacity}` : ''} joined</span>{p.pending > 0 && <span><b className="text-gold-700">{p.pending}</b> unpaid</span>}{p.revenue_kobo > 0 && <span><b className="text-zinc-900">{naira(p.revenue_kobo)}</b> paid</span>}</div>
                                {pct !== null && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} /></div>}
                            </li>
                        );
                    })}
                </ul>
            ) : <Empty icon="chart" title="No programmes yet" />}
        </>
    );
}

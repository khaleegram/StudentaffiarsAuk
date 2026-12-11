import { Head } from '@inertiajs/react';
import { Card, Empty, PageTitle, Section, Stat, StatusBadge, naira } from '../../Components/ui';

export default function Reports({ totals, programmes }) {
    return (
        <>
            <Head title="Reports" />
            <PageTitle title="Reports" back="/admin" subtitle="How the platform is being used" />
            <div className="grid grid-cols-2 gap-3">
                <Stat value={totals.students} label="Students" tone="emerald" icon="users" />
                <Stat value={totals.registrations} label="Confirmed places" tone="sky" icon="check" />
                <Stat value={naira(totals.revenue_kobo)} label="Payments received" tone="violet" icon="wallet" />
                <Stat value={totals.open_requests} label="Open requests" tone="rose" icon="chat" />
            </div>
            <Section title="Programmes">
                {programmes.length ? (
                    <div className="space-y-3">{programmes.map((p) => {
                        const pct = p.capacity ? Math.min(100, Math.round((p.confirmed / p.capacity) * 100)) : null;
                        return (
                            <Card key={p.id}>
                                <div className="flex items-start justify-between gap-2"><div className="font-bold text-gray-900">{p.title}</div><StatusBadge status={p.status} /></div>
                                <div className="mt-2 flex gap-4 text-sm text-gray-600"><span><b className="text-gray-900">{p.confirmed}</b> confirmed</span><span><b className="text-gray-900">{p.pending}</b> unpaid</span><span><b className="text-gray-900">{naira(p.revenue_kobo)}</b> paid</span></div>
                                {pct !== null && <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500" style={{ width: `${pct}%` }} /></div>}
                            </Card>
                        );
                    })}</div>
                ) : <Empty icon="chart" title="No programmes yet" />}
            </Section>
        </>
    );
}

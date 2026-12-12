import { Head, Link } from '@inertiajs/react';
import { Button, Card, Empty, Icon, PageTitle } from '../Components/ui';

export default function Schedule({ days }) {
    return (
        <>
            <Head title="Schedule" />
            <PageTitle title="My schedule" subtitle="Your upcoming sessions" />
            {days.length ? days.map((d) => (
                <div key={d.day} className="mb-5">
                    <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{d.day}</h2>
                    <div className="space-y-2">
                        {d.items.map((s) => (
                            <Link key={s.id} href={`/programmes/${s.programme_id}`} className="flex gap-3 panel rounded-xl p-3">
                                <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-700 py-2 text-white"><Icon name="clock" className="mb-1 h-4 w-4 opacity-80" /><span className="text-sm font-extrabold">{s.time}</span></div>
                                <div className="min-w-0 py-1"><div className="truncate font-bold text-gray-900">{s.programme}</div><div className="truncate text-sm text-gray-500">{s.title}{s.venue ? ` · ${s.venue}` : ''}</div></div>
                            </Link>
                        ))}
                    </div>
                </div>
            )) : <Empty icon="calendar" title="Nothing scheduled" hint="When you join a programme, its sessions will show up here." action={<Button href="/programmes">Find a programme</Button>} />}
        </>
    );
}

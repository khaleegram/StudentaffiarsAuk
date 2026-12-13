import { Head } from '@inertiajs/react';
import { Empty, PageTitle, Pager } from '../../Components/ui';

export default function Audit({ logs }) {
    return (
        <>
            <Head title="Activity log" />
            <PageTitle title="Activity log" back="/admin" subtitle="Important actions, newest first" />
            {logs.data.length ? (
                <ul className="panel px-4 py-1">
                    {logs.data.map((l, i) => (
                        <li key={l.id} className="relative flex gap-3 py-3">
                            {i < logs.data.length - 1 && <span className="absolute left-[4px] top-7 h-[calc(100%-14px)] w-px bg-zinc-200" />}
                            <span className={`relative mt-1.5 h-[9px] w-[9px] shrink-0 rounded-full ${i === 0 ? 'bg-gold-500' : 'bg-zinc-300'}`} />
                            <span className="min-w-0 flex-1">
                                <span className="block text-[14.5px] font-medium capitalize text-zinc-900">{l.action.replaceAll('.', ' · ').replaceAll('_', ' ')}</span>
                                <span className="block text-xs text-zinc-500">{l.user} · {l.when}</span>
                            </span>
                        </li>
                    ))}
                </ul>
            ) : <Empty icon="shield" title="Nothing recorded yet" />}
            <Pager data={logs} />
        </>
    );
}

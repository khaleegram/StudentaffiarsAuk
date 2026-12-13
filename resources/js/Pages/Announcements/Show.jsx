import { Head } from '@inertiajs/react';
import { PageTitle } from '../../Components/ui';

export default function Show({ announcement: a }) {
    return (
        <>
            <Head title={a.title} />
            <PageTitle title={a.title} back="/announcements" subtitle={`${a.author} · ${a.when}`} />
            <article className="panel p-4">
                <div className="text-[11.5px] font-semibold uppercase tracking-wider text-gold-700">{a.target}</div>
                <p className="mt-2 whitespace-pre-line text-[15.5px] leading-relaxed text-zinc-800">{a.body}</p>
            </article>
        </>
    );
}

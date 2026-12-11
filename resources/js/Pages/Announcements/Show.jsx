import { Head } from '@inertiajs/react';
import { Badge, Card, PageTitle } from '../../Components/ui';

export default function Show({ announcement: a }) {
    return (
        <>
            <Head title={a.title} />
            <PageTitle title={a.title} back="/announcements" subtitle={`${a.author} · ${a.when}`} />
            <Card><Badge tone="rose">{a.target}</Badge><p className="mt-3 whitespace-pre-line text-base leading-relaxed text-gray-800">{a.body}</p></Card>
        </>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import { Card, Icon, PageTitle, Toggle } from '../../Components/ui';

const EDIT = { levels: 'levels', meetings: 'schedule', details: 'details', questions: 'questions', attendance: 'attendance', quran: 'progress' };
const ICON = { levels: 'users', meetings: 'calendar', attendance: 'check', details: 'file', questions: 'chat', quran: 'file' };

export default function Tools({ kind, group, tools }) {
    const base = `/groups/${kind}/${group.id}`;
    const set = (tool, on) => router.post(`${base}/tools`, { tool, on }, { preserveScroll: true });
    return (
        <>
            <Head title="Set up" />
            <PageTitle title="Set up" back={base} subtitle={`${group.name}. Switch on only what you need.`} />
            <div className="space-y-3">
                {tools.map((t) => (
                    <Card key={t.key}>
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-gray-600"><Icon name={ICON[t.key]} /></span>
                            <div className="min-w-0 flex-1">
                                <div className="font-bold text-gray-900">{t.title}</div>
                                <div className="text-sm text-gray-600">{t.hint}</div>
                            </div>
                            <Toggle on={t.on} onChange={(v) => set(t.key, v)} label={t.title} />
                        </div>
                        {t.on && (
                            <Link href={`${base}/${EDIT[t.key]}`} className="mt-3 flex min-h-12 items-center justify-between rounded-2xl bg-brand-50 px-4 text-sm font-bold text-brand-800">
                                <span>{t.key === 'attendance' ? 'Take attendance' : t.key === 'quran' ? 'Open progress' : t.count ? `Edit (${t.count})` : 'Set it up'}</span>
                                <Icon name="chevron" className="h-5 w-5" />
                            </Link>
                        )}
                    </Card>
                ))}
            </div>
        </>
    );
}

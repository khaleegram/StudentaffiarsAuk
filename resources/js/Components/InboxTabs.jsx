import { usePage } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { UnderTabs } from './pickers';

/** The bell's two pages: what happened to me, and official news. */
export default function InboxTabs() {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const value = path.startsWith('/announcements') ? '/announcements' : '/notifications';
    return <div className="mb-4"><UnderTabs value={value} onChange={(v) => router.get(v)} items={[['/notifications', 'Alerts', props.unreadNotifications ?? 0], ['/announcements', 'News']]} /></div>;
}

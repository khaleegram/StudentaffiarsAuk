import { router } from '@inertiajs/react';

/* Makes tab-to-tab navigation feel instant on slow links. When the browser is idle after the first screen,
   it fetches each main tab's data (Inertia prefetch, cached for a minute) and downloads that screen's code,
   so the tap only has to paint. Skipped entirely on Data Saver or very slow connections. */
const pages = import.meta.glob('../Pages/**/*.jsx');
const COMPONENT = {
    '/dashboard': 'Dashboard', '/programmes': 'Programmes/Index', '/groups': 'Groups/Index', '/schedule': 'Schedule', '/requests': 'Requests/Index',
    '/notifications': 'Notifications/Index', '/announcements': 'Announcements/Index', '/proposals': 'Proposals/Index', '/chat': 'Chat/Index', '/admin': 'Admin/Index',
};
const idle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));

export function warmTabs(hrefs, current) {
    const c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return () => {};
    let stopped = false;
    const timers = [];
    idle(() => {
        hrefs.filter((h) => h !== current && COMPONENT[h]).forEach((href, i) => timers.push(setTimeout(() => {
            if (stopped) return;
            const loader = pages[`../Pages/${COMPONENT[href]}.jsx`];
            if (loader) loader().catch(() => {});
            router.prefetch(href, { preserveState: true }, { cacheFor: '60s' });
        }, i * 500)));
    });
    return () => { stopped = true; timers.forEach(clearTimeout); };
}

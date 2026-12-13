import '@fontsource-variable/inter';
import '@fontsource/amiri-quran/arabic-400.css';
import './../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import AppLayout from './Layouts/AppLayout';
import { InstallBanner } from './Components/PwaBanners';
import LangToggle from './Components/LangToggle';
import { startTranslator } from './lib/i18n';
import './lib/pwa';
import './lib/warm';

createInertiaApp({
    // Show the bar the instant a tap happens (no delay) so navigation never feels frozen.
    progress: { delay: 0, color: '#2f7550', includeCSS: true, showSpinner: false },
    title: (title) => (title ? `${title} · Student Affairs` : 'Student Affairs'),
    // Pages are code-split: each screen downloads only when opened (kind to slow connections).
    resolve: async (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        const page = await pages[`./Pages/${name}.jsx`]();
        page.default.layout ??= name.startsWith('Auth/') ? (p) => <><div className="bg-paper px-4 pt-4"><div className="mx-auto max-w-sm"><div className="mb-3 flex justify-end"><LangToggle /></div><InstallBanner /></div></div>{p}</> : (p) => <AppLayout>{p}</AppLayout>;
        return page;
    },
    setup({ el, App, props }) {
        startTranslator();
        createRoot(el).render(<App {...props} />);
        // First page is painted: fade the launch screen away (two frames so the content has really been drawn).
        requestAnimationFrame(() => requestAnimationFrame(() => window.__hideSplash?.()));
    },
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

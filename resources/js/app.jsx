import '@fontsource-variable/plus-jakarta-sans';
import './../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import AppLayout from './Layouts/AppLayout';
import { InstallBanner } from './Components/PwaBanners';
import './lib/pwa';

createInertiaApp({
    title: (title) => (title ? `${title} · Student Affairs` : 'Student Affairs'),
    // Pages are code-split: each screen downloads only when opened (kind to slow connections).
    resolve: async (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        const page = await pages[`./Pages/${name}.jsx`]();
        page.default.layout ??= name.startsWith('Auth/') ? (p) => <><div className="bg-paper px-4 pt-4"><div className="mx-auto max-w-sm"><InstallBanner /></div></div>{p}</> : (p) => <AppLayout>{p}</AppLayout>;
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

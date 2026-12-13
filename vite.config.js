import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({ input: ['resources/css/app.css', 'resources/js/app.jsx'], refresh: true }),
        react(),
        tailwindcss(),
    ],
    build: {
        // Vendor code rarely changes, so keep it in its own files: after a deploy, phones only re-download the app code that changed.
        rolldownOptions: { output: { codeSplitting: { groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'vendor-inertia', test: /node_modules[\\/](@inertiajs|laravel-precognition|es-toolkit|axios|lodash[^\\/]*|qs|nprogress)[\\/]/, priority: 20 },
            { name: 'vendor-icons', test: /node_modules[\\/]@phosphor-icons[\\/]/, priority: 10 },
        ] } } },
    },
    server: { watch: { ignored: ['**/storage/framework/views/**'] } },
});

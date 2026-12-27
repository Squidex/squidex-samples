import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    // Relative addresses, so that the files also work in a subfolder.
    base: './',
    plugins: [react()],
    preview: { port: 4200 },
    server: { port: 4200 },
});

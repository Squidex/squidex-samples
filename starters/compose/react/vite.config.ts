import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    // The preview and editor addresses of the template use the same port.
    preview: { port: 3000 },
    server: { port: 3000 },
});

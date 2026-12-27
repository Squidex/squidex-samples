import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    // The preview and editor addresses of the template use the same port.
    preview: { port: 3000 },
    server: { port: 3000 },
});

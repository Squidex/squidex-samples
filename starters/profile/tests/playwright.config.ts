import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: '.',
    use: {
        baseURL: process.env.BASE_URL || 'http://localhost:3000',
        locale: 'en-US',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
        { name: 'mobile', use: { ...devices['Pixel 7'] } },
    ],
});

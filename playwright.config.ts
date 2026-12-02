import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  // Pixel-sampling contrast checks load 108 CDN photos (~4 min): run with `npm run test:contrast`.
  grepInvert: process.env.CONTRAST ? undefined : /@contrast/,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build && npm run start',
    url: `http://localhost:${PORT}/studios`,
    reuseExistingServer: false, // always test a fresh build (a stale server masked failures twice)
    timeout: 240_000,
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'webkit-mobile', use: { ...devices['iPhone SE'], viewport: { width: 375, height: 667 } } },
  ],
});

import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests', workers: 1, timeout: 20000,
  use: { baseURL: 'http://127.0.0.1:4173', launchOptions: {
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  }},
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } }
  ],
  webServer: [
    { command: 'npm run dev -- --port 4173 --strictPort', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
    { command: 'node scripts/serve-legacy.mjs', url: 'http://127.0.0.1:4174', reuseExistingServer: false }
  ]
});

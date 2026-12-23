import { defineConfig } from '@playwright/test';

const basePath = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const baseURL = new URL(basePath, 'http://127.0.0.1:4322').href;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    {
      name: 'webkit',
      use: { browserName: 'webkit', launchOptions: { executablePath: process.env.WEBKIT_PATH } },
    },
  ],
  webServer: {
    command: 'node scripts/preview.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    env: { BASE_PATH: basePath },
  },
});

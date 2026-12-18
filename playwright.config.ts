import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';
export default defineConfig({
  testDir: 'tests',
  use: { baseURL },
  projects: [
    { name:'chromium', use:{ browserName:'chromium', launchOptions:{ executablePath:process.env.CHROMIUM_PATH } } },
    { name:'firefox', use:{ browserName:'firefox' } },
    { name:'webkit', use:{ browserName:'webkit', launchOptions:{ executablePath:process.env.WEBKIT_PATH } } },
  ],
  webServer: { reuseExistingServer: true, command: 'node scripts/preview.mjs', url: baseURL },
});

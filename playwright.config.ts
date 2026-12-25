import { defineConfig } from '@playwright/test';
const url = `http://127.0.0.1:${process.env.BROWSER_PORT || 4318}`;
export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: url, trace: 'retain-on-failure' },
  webServer: {
    command: `bun run start --hostname 127.0.0.1 --port ${new URL(url).port}`,
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});

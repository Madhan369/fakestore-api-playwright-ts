import { defineConfig } from '@playwright/test';
import { getEnv } from './utils/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['dot'], ['github'], ['html', { open: 'never' }], ['allure-playwright']]
    : [['html'], ['list'], ['allure-playwright']],
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: getEnv('API_BASE_URL', 'https://fakestoreapi.com'),
      },
    },
  ],
});

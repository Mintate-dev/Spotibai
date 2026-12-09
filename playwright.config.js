import { defineConfig, devices } from '@playwright/test';

const testEnvironmentVerified = process.env.SMOKE_TEST_ENVIRONMENT === 'test'
  && process.env.SMOKE_TEST_CONFIRMATION === 'I_VERIFIED_THIS_IS_AN_ISOLATED_TEST_PROJECT'
  && Boolean(process.env.SMOKE_TEST_SUPABASE_URL?.trim())
  && Boolean(process.env.SMOKE_TEST_SUPABASE_PUBLISHABLE_KEY?.trim())
  && Boolean(process.env.SMOKE_TEST_EMAIL?.trim())
  && Boolean(process.env.SMOKE_TEST_PASSWORD);

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.smoke.spec.js',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  outputDir: 'test-results',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4179',
    screenshot: 'off',
    trace: 'off',
    video: 'off'
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4179 --strictPort',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      VITE_SUPABASE_URL: testEnvironmentVerified
        ? process.env.SMOKE_TEST_SUPABASE_URL
        : 'https://smoke-test.invalid',
      VITE_SUPABASE_PUBLISHABLE_KEY: testEnvironmentVerified
        ? process.env.SMOKE_TEST_SUPABASE_PUBLISHABLE_KEY
        : 'playwright-noncredential-placeholder'
    }
  }
});

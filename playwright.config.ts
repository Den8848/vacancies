import { defineConfig, devices } from '@playwright/test'

import { E2E_API_BASE_URL } from './e2e/mockApi'

const PORT = 4173
const BASE_URL = `http://localhost:${PORT}`
const IS_CI = Boolean(process.env.CI)
const SERVER_TIMEOUT_MS = 120_000

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: IS_CI ? 1 : 0,
  reporter: IS_CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Tests run against the production build, so lazy chunks and SPA routing are exercised for real.
  webServer: {
    command: `npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !IS_CI,
    timeout: SERVER_TIMEOUT_MS,
    // Process env takes precedence over .env.local, so the real API is never called.
    env: { VITE_API_BASE_URL: E2E_API_BASE_URL },
  },
})

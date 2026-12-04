import { defineConfig, devices } from '@playwright/test'
import { PORT, REMOTE, REQUEST_LOG } from './tests/e2e/env'

export default defineConfig({
  testDir: 'tests/e2e',
  // One worker: the update test rewrites dist/sw.js and the request log is shared.
  workers: 1,
  reporter: [['list']],
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  // Service workers are only supported by Playwright in Chromium.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: REMOTE
    ? undefined
    : {
        command: 'npm run build && node scripts/serve.ts',
        url: `http://localhost:${PORT}/probe.txt`,
        env: { PORT: String(PORT), SLM_REQUEST_LOG: REQUEST_LOG },
        reuseExistingServer: false,
        timeout: 180_000,
      },
})

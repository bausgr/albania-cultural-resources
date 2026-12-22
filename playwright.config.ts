import { defineConfig, devices } from '@playwright/test'

try {
  process.loadEnvFile()
} catch {
  // No .env file: the variables come from the environment.
}

// Runs against the built app and a seeded local database: `npm run build` first.
// Another port can be given when 3100 is taken.
const port = process.env.E2E_PORT ?? '3100'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    // The site address makes the server build the sitemap.
    command: 'node .output/server/index.mjs',
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    env: { NUXT_PUBLIC_SITE_URL: 'https://site.example', HOST: '127.0.0.1', PORT: port, DATABASE_URL: process.env.DATABASE_URL ?? '', DATABASE_URL_POOLED: '' },
  },
})

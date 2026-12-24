import { defineConfig } from '@playwright/test'

const localURL = 'http://127.0.0.1:4381'
const baseURL = process.env.PLAYWRIGHT_BASE_URL || localURL

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'line',
  use: { baseURL, reducedMotion: 'reduce' },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: 'node scripts/serve-test-site.mjs', url: localURL },
})

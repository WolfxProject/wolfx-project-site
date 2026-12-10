import { defineConfig } from '@playwright/test'

const localURL = 'http://127.0.0.1:4381'
const baseURL = process.env.PLAYWRIGHT_BASE_URL || localURL

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'line',
  use: { baseURL, reducedMotion: 'reduce' },
  projects: [
    {
      name: 'desktop-chromium',
      testIgnore: /mobile\.spec\.mjs/,
      use: { browserName: 'chromium' },
    },
    ...['firefox', 'webkit'].map(browserName => ({
      name: `desktop-${browserName}`,
      testMatch: /localized-homes\.spec\.mjs/,
      use: { browserName },
    })),
    ...['chromium', 'webkit'].map(browserName => ({
      name: `mobile-${browserName}`,
      testMatch: /mobile\.spec\.mjs/,
      use: { browserName, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    })),
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: 'node scripts/serve-test-site.mjs', url: localURL },
})

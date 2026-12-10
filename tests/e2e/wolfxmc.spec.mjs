import { expect, minecraftStatus, test } from './site.mjs'

test('Minecraft status distinguishes a confirmed count (including zero), offline, and unavailable', async ({ page }) => {
  for (const [json, expected, httpStatus = 200] of [
    [{ status: 'success', online: true, players: { now: 7 } }, '7 players online'],
    [{ status: 'success', online: true, players: { now: 0 } }, '0 players online'],
    [{ status: 'success', online: false }, 'Offline'],
    [{ status: 'error', online: false }, 'Status unavailable'],
    [{ status: 'success', online: true, players: { now: 'unknown' } }, 'Status unavailable'],
    [{ status: 'success', online: false }, 'Status unavailable', 503],
    [null, 'Status unavailable'],
  ]) {
    await page.route(url => url.href === minecraftStatus, route => json ? route.fulfill({ status: httpStatus, json }) : route.abort(), { times: 1 })
    await page.goto('/en/mc')
    const status = page.locator('.mc-server-status')
    await expect(status).toContainText(expected)
    if (!expected.includes('players online'))
      await expect(status).not.toContainText(/players? online/i)
  }
})

test('the default Chinese server address copies the advertised hostname and announces success', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async value => (window.copiedAddress = value) },
  }))
  await page.goto('/mc')
  await page.locator('.mc-server-chip').getByRole('button').click()
  await expect(page.locator('.mc-server-chip [aria-live]')).toHaveText('已复制')
  expect(await page.evaluate(() => window.copiedAddress)).toBe('wolfx.jp')
})

test('Minecraft status reuses the last check on return and refreshes after five minutes', async ({ page }) => {
  await page.clock.install()
  let requests = 0
  await page.route(url => url.href === minecraftStatus, route => route.fulfill({
    json: { status: 'success', online: true, players: { now: ++requests } },
  }))
  await page.goto('/en/mc')
  const status = page.getByRole('status').filter({ hasText: /players? online/ })
  await expect(status).toContainText('1 player online')
  const nav = page.getByRole('navigation', { name: 'Wolfx Survival navigation' })
  await nav.getByRole('link', { name: 'Rules' }).click()
  await expect(page).toHaveURL(/\/en\/mc\/rules$/)
  await nav.getByRole('link', { name: 'Overview' }).click()
  await expect(status).toContainText('1 player online')
  await page.clock.fastForward(5 * 60_000)
  await expect(status).toContainText('2 players online')
  await nav.getByRole('link', { name: 'Rules' }).click()
  await expect(page).toHaveURL(/\/en\/mc\/rules$/)
  await page.clock.fastForward(5 * 60_000)
  expect(requests).toBe(2)
})

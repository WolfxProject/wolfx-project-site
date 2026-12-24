import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin
  await page.route(url => url.origin !== origin, route => route.abort())
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
  const messages = await page.consoleMessages()
  expect(messages.map(message => message.text()).filter(text => /hydration|\[Vue warn\]/i.test(text))).toEqual([])
})

test('language selection preserves the URL and respects explicit locales', async ({ page }) => {
  await page.goto('/projects?tag=a&tag=b#open-source')
  const language = page.getByRole('combobox')
  await expect(language).toHaveValue('ja')
  await language.selectOption('en')
  await expect(page).toHaveURL(/\/en\/projects\?tag=a&tag=b#open-source$/)
  await page.goto('/mc/rules?tag=a&tag=b#main-content')
  await expect(page).toHaveURL(/\/en\/mc\/rules\?tag=a&tag=b#main-content$/)
  await page.goto('/ja/mc/rules')
  await expect(language).toHaveValue('ja')
  await language.selectOption('zh')
  await expect(page).toHaveURL(/\/mc\/rules$/)
})

test('search opens a localized document from the static index', async ({ page }) => {
  await page.goto('/zh')
  await page.locator('.search-trigger').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('combobox').fill('PGA_EW')
  await dialog.locator('a[href="/zh/docs/seisjs-api"]').click()
  await expect(page).toHaveURL(/\/zh\/docs\/seisjs-api$/)
  await expect(dialog).toBeHidden()
})

test('mobile menu opens, returns focus and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en')
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  await menu.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await dialog.locator('a[href="/en/projects"]').click()
  await expect(page).toHaveURL(/\/en\/projects$/)
  await expect(dialog).toBeHidden()
})

test('WolfxMC shows the live count and copies the connection address', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async value => (window.copiedAddress = value) },
  }))
  await page.route('https://mcapi.us/server/status?ip=wolfx.jp', route =>
    route.fulfill({ json: { status: 'success', online: true, players: { now: 7 } } }))
  await page.goto('/mc')
  await expect(page.locator('.mc-server-status')).toContainText('7')
  await page.locator('.mc-server-chip').getByRole('button').click()
  await expect.poll(() => page.evaluate(() => window.copiedAddress)).toBe('wolfx.jp')
})

import { expect, test } from './site.mjs'

test('mobile menu and search support keyboard dismissal, focus return and navigation', async ({ page }) => {
  await page.goto('/en')
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  await menu.click()
  const navigation = page.getByRole('dialog', { name: 'Menu' })
  await expect(navigation.getByRole('button', { name: 'Close menu' })).toBeFocused()
  await page.keyboard.press('/')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await navigation.getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/en\/projects$/)
  await expect(navigation).toBeHidden()

  const search = page.getByRole('button', { name: 'Search', exact: true })
  await search.click()
  const dialog = page.getByRole('dialog', { name: 'Search' })
  const input = dialog.getByRole('combobox')
  await expect(input).toBeFocused()
  await input.fill('SCEEW')
  await expect(dialog.locator('a[href="/en/projects"]')).toBeInViewport()
  await input.press('Escape')
  await expect(search).toBeFocused()
})

test('project links and long documentation remain usable at a narrow width in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  async function expectLayout(path) {
    await expect(page).toHaveURL(url => url.pathname === path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('html')).toHaveClass(/dark/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(1)
  }

  await page.goto('/mc')
  await expectLayout('/mc')
  await page.getByRole('combobox').selectOption('en')
  const footer = page.getByRole('contentinfo')
  await footer.getByRole('link', { name: 'Projects', exact: true }).click()
  await expectLayout('/en/projects')
  const link = page.getByRole('link', { name: /source code.*EEWParser-Rust/i })
  await link.scrollIntoViewIfNeeded()
  await expect(link).toBeInViewport({ ratio: 1 })

  await page.getByRole('main').locator('a[href="/en/docs/open-api"]').click()
  await expectLayout('/en/docs/open-api')
  const table = page.locator('.table-scroll').filter({ hasText: 'events[].completeness' })
  await table.evaluate(element => (element.scrollLeft = element.scrollWidth))
  expect(await table.evaluate(element => element.scrollLeft)).toBeGreaterThan(0)
  await page.evaluate(() => window.scrollTo(0, 1200))
  await page.getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await footer.getByRole('link', { name: 'Privacy policy' }).click()
  await expectLayout('/en/legal/privacy')
})

test('keyboard readers can skip navigation and follow a legal or documentation table of contents', async ({ page }) => {
  for (const path of ['/en/docs/websocket', '/en/legal/privacy']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    await skip.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
    const toc = page.getByRole('navigation', { name: 'On this page', exact: true })
    await toc.locator('summary').click()
    const link = toc.getByRole('link').last()
    const target = (await link.getAttribute('href')).slice(1)
    await link.click()
    await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe(`#${target}`)
    await expect.poll(() => page.evaluate((id) => {
      const heading = document.getElementById(id).getBoundingClientRect()
      return heading.top >= document.querySelector('header').getBoundingClientRect().bottom - 1 && heading.top < innerHeight
    }, target)).toBe(true)
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('language links, ordinary navigation and live-status explanations work on the static site', async ({ page }) => {
    await page.goto('/mc')
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
    await expect(page.locator('.mc-hero .static-status')).toBeVisible()
    await page.locator('a[hreflang="en-US"]').click()
    await expect(page).toHaveURL(/\/en\/mc\/?$/)
    await page.getByRole('navigation', { name: 'Menu', exact: true }).getByRole('link', { name: 'Documentation' }).click()
    await expect(page.locator('.api-status-panel .static-status')).toBeVisible()
    await page.getByRole('navigation', { name: 'On this page', exact: true }).locator('summary').click()
    await expect(page.locator('.docs-toc--compact a').first()).toBeVisible()
  })

  test('missing routes return a readable 404 with working localized home links', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist')
    expect(response.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('404')
    const home = page.locator('main a[href="/en"]')
    await home.click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  })
})

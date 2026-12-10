import { apiStatus, expect, test } from './site.mjs'

test('search retries a failed index request and reuses the index after navigation', async ({ page }) => {
  let requests = 0
  await page.route('**/search-index.json', async (route) => {
    requests += 1
    if (requests === 1)
      await route.fulfill({ status: 503 })
    else
      await route.continue()
  })
  await page.goto('/en/projects', { waitUntil: 'networkidle' })
  await page.keyboard.press('/')
  await page.getByRole('button', { name: 'Try again' }).click()
  const search = page.getByRole('dialog', { name: 'Search' })
  const input = search.getByRole('combobox')
  await input.fill('ＷｅｂＳｏｃｋｅｔ')
  await expect(search.locator('a[href="/en/docs/websocket"]')).toBeVisible()
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(search).toBeVisible()
  expect(new URL(page.url()).pathname.replace(/\/$/, '')).toBe('/en/projects')
  const selected = search.getByRole('option', { selected: true })
  const firstPath = await selected.getAttribute('href')
  await input.press('ArrowDown')
  await expect(selected).not.toHaveAttribute('href', firstPath)
  const selectedPath = await selected.getAttribute('href')
  await input.press('Enter')
  await expect(page).toHaveURL(url => url.pathname === selectedPath)
  await expect(search).toBeHidden()
  await page.locator('.search-trigger').click()
  await input.fill('jma_eew')
  await expect(search.locator('a[href="/en/docs/open-api"]')).toBeVisible()
  expect(requests).toBe(2)
})

test('explicit light and dark themes remain legible and persisted', async ({ page }) => {
  await page.goto('/en')

  const themeButton = page.getByRole('button', { name: /Change theme/ })
  for (const theme of ['light', 'dark']) {
    await themeButton.click()
    await expect(page.locator('html')).toHaveClass(new RegExp(`(^|\\s)${theme}(\\s|$)`))
    await page.reload()
    await expect(page.locator('html')).toHaveClass(new RegExp(`(^|\\s)${theme}(\\s|$)`))
    const primary = page.getByRole('link', { name: 'API documentation', exact: true })
    const contrast = () => primary.evaluate((button) => {
      const style = getComputedStyle(button)
      const context = document.createElement('canvas').getContext('2d')
      function luminance(color) {
        context.fillStyle = getComputedStyle(document.body).backgroundColor
        context.fillRect(0, 0, 1, 1)
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        const channels = context.getImageData(0, 0, 1, 1).data.slice(0, 3)
        return Array.from(channels).reduce((sum, channel, index) => {
          const value = channel / 255
          const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
          return sum + linear * [0.2126, 0.7152, 0.0722][index]
        }, 0)
      }
      const [darker, lighter] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => a - b)
      return (lighter + 0.05) / (darker + 0.05)
    })
    expect(await contrast(), theme).toBeGreaterThanOrEqual(4.5)
    await primary.hover()
    expect(await contrast(), `${theme} hover`).toBeGreaterThanOrEqual(4.5)
  }
})

test('API status refreshes live data and charts and recovers from failed responses', async ({ page }) => {
  let requests = 0
  const update = '2026-08-04 22:00:00'
  const refresh = Promise.withResolvers()
  await page.route(apiStatus, async (route) => {
    requests++
    if (requests === 1)
      return route.fulfill({ status: 503 })
    if (requests === 2)
      await refresh.promise
    return route.fulfill({ json: { client_counts: 5678, update_at: update } })
  })
  const weekly = /^https:\/\/api\.wolfx\.jp\/status\/nginx_request-week\.png\?ts=\d+$/
  await page.route(weekly, route => route.fulfill({ status: 503 }), { times: 1 })

  await page.goto('/en/docs/open-api')
  const panel = page.getByRole('region', { name: 'API Status' })
  await expect(panel).toContainText('Unable to load status')
  await panel.scrollIntoViewIfNeeded()
  await expect(panel).toContainText('Unable to load chart')
  const firstChart = panel.getByRole('img').first()
  const initialUrl = await firstChart.getAttribute('src')
  try {
    await panel.getByRole('button', { name: 'Refresh', exact: true }).click()
    await expect(panel.getByRole('button', { name: 'Refreshing' })).toBeDisabled()
  }
  finally {
    refresh.resolve()
  }
  await expect(panel).toContainText('5,678')
  await expect(panel).toContainText(update)
  const charts = panel.getByRole('img')
  await expect(charts).toHaveCount(4)
  for (const chart of await charts.all()) {
    await chart.scrollIntoViewIfNeeded()
    await expect(chart).toHaveAccessibleName(/\S/)
    await expect.poll(() => chart.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(firstChart).not.toHaveAttribute('src', initialUrl)
  expect(requests).toBe(2)

  await page.getByRole('navigation', { name: 'Menu', exact: true }).getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/en\/projects$/)
  await page.goBack()
  await expect(panel).toContainText(update)
  expect(requests).toBe(3)
})

test('the wallet copy action reports the value written and announces a clipboard denial', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async (value) => {
        if (window.copiedAddress)
          throw new DOMException('Denied', 'NotAllowedError')
        window.copiedAddress = value
      },
    },
  }))
  await page.goto('/en/donate')
  const wallets = page.locator('[data-donation-address]')
  const first = wallets.first()
  await first.getByRole('button').click()
  await expect(first.locator('[aria-live]')).toHaveText('Copied')
  expect(await page.evaluate(() => window.copiedAddress)).toBe(await first.locator('code').textContent())
  const next = wallets.nth(1)
  await next.getByRole('button').click()
  await expect(next.locator('[aria-live]')).toHaveText('Copy failed')
})

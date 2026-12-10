import { expect, test } from './site.mjs'

const projects = [
  ['MCEEW', '/releases/latest'],
  ['SCEEW', '/releases/latest'],
  ['HoshiGuard', '/blob/main/docs/deployment.md'],
  ['EEWParser-Rust', '/blob/main/README.md#クイックスタート'],
]

for (const [locale, prefix] of [['ja', ''], ['zh', '/zh'], ['en', '/en']]) {
  test(`${locale} home opens the catalog, provides project actions and searches localized pages`, async ({ page }) => {
    const path = `${prefix}/projects`
    await page.goto(`${prefix}/`)
    for (const href of [`${prefix}/docs/open-api`, 'https://seis.wolfx.jp/', 'https://ssv.wolfx.jp', 'https://status.wolfx.jp'])
      await expect(page.getByRole('article').locator(`a[href="${href}"]`)).toBeVisible()
    await page.locator(`main a[href="${path}#open-source"]`).click()
    await expect(page).toHaveURL(new RegExp(`${path}#open-source$`))

    for (const [name, action] of projects) {
      const repo = `https://github.com/TenkyuChimata/${name}`
      const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) })
      for (const href of [repo, repo + action]) {
        const link = card.locator(`a[href="${href}"]`)
        await expect(link).toBeVisible()
        await expect(link).toHaveAccessibleName(new RegExp(name))
      }
    }
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
    }

    await page.locator('.search-trigger').click()
    const dialog = page.getByRole('dialog')
    const input = dialog.getByRole('combobox')
    for (const [name] of projects) {
      await input.fill(name)
      await expect(dialog.locator(`a[href="${path}"]`)).toBeVisible()
    }
    await input.fill('PGA_EW')
    await expect(dialog.locator(`a[href="${prefix}/docs/seisjs-api"]`)).toBeVisible()
    await input.fill('VTSE41')
    await expect(dialog.locator(`a[href="${prefix}/docs/open-api"]`)).toBeVisible()
    await input.fill('all_eew exclude')
    await dialog.locator(`a[href="${prefix}/docs/websocket"]`).click()
    await expect(page).toHaveURL(new RegExp(`${prefix}/docs/websocket/?$`))
  })
}

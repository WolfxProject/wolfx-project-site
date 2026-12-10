import { expect, test } from './site.mjs'

test.use({ locale: 'en-US' })

test('unprefixed URLs use each site’s default even with an English browser', async ({ page }) => {
  for (const [path, lang] of [['/projects', 'ja-JP'], ['/mc/rules', 'zh-CN']]) {
    await page.goto(path)
    await expect(page.getByRole('combobox')).toBeEnabled()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    expect(new URL(page.url()).pathname).toBe(path)
  }
})

test('a saved language applies to direct entries, respects explicit routes and preserves location details', async ({ page }) => {
  await page.goto('/zh/projects?source=test#open-source')
  await page.getByRole('combobox').selectOption('en')
  await expect(page).toHaveURL(/\/en\/projects\?source=test#open-source$/)
  await page.goto('/projects?tag=a&tag=b#open-source')
  await expect(page).toHaveURL(/\/en\/projects\?tag=a&tag=b#open-source$/)
  await page.goto('/mc/rules?ref=join')
  await expect(page).toHaveURL(/\/en\/mc\/rules\?ref=join$/)
  await page.goto('/ja/mc/rules')
  await expect(page.getByRole('combobox')).toHaveValue('ja')
  await page.getByRole('combobox').selectOption('zh')
  await expect(page).toHaveURL(/\/mc\/rules$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
})

test('language navigation remains usable when preference storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem']) {
      const original = Storage.prototype[method]
      Storage.prototype[method] = function (key, ...rest) {
        if (key === 'wolfx-locale')
          throw new DOMException('Storage unavailable', 'SecurityError')
        return original.call(this, key, ...rest)
      }
    }
  })
  await page.goto('/projects')
  await page.getByRole('combobox').selectOption('en')
  await expect(page).toHaveURL(/\/en\/projects$/)
  await page.goto('/projects')
  await expect(page.getByRole('combobox')).toHaveValue('ja')
})

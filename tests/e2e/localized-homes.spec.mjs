import { expect, test } from './site.mjs'

test('localized homes preserve language, repeated parameters and fragment through reload and history', async ({ page, baseURL }) => {
  const suffix = '?ref=home&tag=a&tag=b#main-content'
  const language = page.getByRole('combobox')
  async function expectHome(path, lang) {
    await expect(page).toHaveURL(new URL(path + suffix, baseURL).href)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wolfx Project')
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://wolfx.jp${path}`)
    await expect(language).toBeEnabled()
  }

  await page.goto(`/zh/${suffix}`)
  await expectHome('/zh', 'zh-CN')
  await page.reload()
  await expectHome('/zh', 'zh-CN')
  await language.selectOption('en')
  await expectHome('/en', 'en-US')
  await page.goBack()
  await expectHome('/zh', 'zh-CN')
  await page.goForward()
  await expectHome('/en', 'en-US')
})

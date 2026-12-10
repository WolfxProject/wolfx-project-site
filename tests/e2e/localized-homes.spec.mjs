import { expect, test } from '@playwright/test'

const languages = { zh: 'zh-CN', en: 'en-US' }
const suffix = '?ref=home&tag=a&tag=b#main-content'

async function expectHome(page, locale) {
  await expect(page.locator('html')).toHaveAttribute('lang', languages[locale])
  await expect(page.locator('.hero-section h1')).toHaveText('Wolfx Project')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://wolfx.jp/${locale}`)
  for (const [language, path] of [['ja', '/'], ['zh-CN', '/zh'], ['en', '/en'], ['x-default', '/']])
    await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute('href', `https://wolfx.jp${path}`)
}

test('localized home survives direct entry, reload, language switching and history', async ({ page, baseURL }) => {
  const problems = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' || /hydration|\[Vue warn\]/i.test(message.text()))
      problems.push(`${message.location().url} ${message.text()}`)
  })
  page.on('response', (response) => {
    if (response.url().startsWith(baseURL) && response.status() >= 400)
      problems.push(`${response.status()} ${response.url()}`)
  })
  const language = page.locator('.language-select:not([inert]) select')
  const url = locale => new URL(`/${locale}${suffix}`, baseURL).href
  const preloaded = page.waitForResponse(response => new URL(response.url()).pathname === '/zh/_payload.json')
  for (const locale of Object.keys(languages)) {
    const response = await page.goto(`/${locale}/${suffix}`, { waitUntil: 'networkidle' })
    expect(response.status()).toBe(200)
    await expectHome(page, locale)
    await expect(language).toBeEnabled()
    await expect(page).toHaveURL(url(locale))
    if (locale === 'zh') {
      const payload = await preloaded
      const { pathname, search } = new URL(payload.url())
      expect(payload.status()).toBe(200)
      await expect(page.locator(`link[rel="preload"][href="${pathname}${search}"]`)).toHaveAttribute('as', 'fetch')
    }
    const reload = await page.reload({ waitUntil: 'networkidle' })
    expect([200, 304]).toContain(reload.status())
    if (reload.status() === 304) {
      const original = await response.allHeaders()
      expect(original.etag || original['last-modified']).toBeTruthy()
    }
    await expect(language).toBeEnabled()
    await expectHome(page, locale)
    await expect(page).toHaveURL(url(locale))

    // Playwright disables the browser's HTTP cache while request routing is active.
    await page.context().route('**/*', route => route.continue())
    const uncached = await page.reload({ waitUntil: 'networkidle' })
    expect(uncached.status()).toBe(200)
    await expectHome(page, locale)
    await expect(page).toHaveURL(url(locale))
    await page.context().unroute('**/*')
  }

  let documents = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.resourceType() === 'document')
      documents++
  })
  await language.selectOption('zh')
  await expect(page).toHaveURL(url('zh'))
  await expectHome(page, 'zh')
  await page.goBack()
  await expect(page).toHaveURL(url('en'))
  await expectHome(page, 'en')
  await page.goForward()
  await expect(page).toHaveURL(url('zh'))
  await expectHome(page, 'zh')
  expect(documents).toBe(0)
  expect(problems).toEqual([])
})

test('home and Projects render the service cards and open-source catalog without external requests', async ({ page, baseURL }) => {
  test.setTimeout(60_000)
  const origin = new URL(baseURL).origin
  const externalRequests = []
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === origin)
      return route.continue()
    externalRequests.push(url.href)
    return route.abort()
  })

  const releases = '/releases/latest'
  const projects = [
    ['MCEEW', releases],
    ['SCEEW', releases],
    ['HoshiGuard', '/blob/main/docs/deployment.md'],
    ['EEWParser-Rust', '/blob/main/README.md#クイックスタート'],
  ]
  const serviceTitles = ['Wolfx Open API', 'Wolfx SeisJS', 'Seismic Stations Viewer']
  for (const [prefix, statusTitle] of [['', 'サービスの稼働状況'], ['/zh', '服务状态'], ['/en', 'Service Status']]) {
    const projectPath = `${prefix}/projects`
    for (const path of [`${prefix}/`, projectPath]) {
      expect((await page.goto(path, { waitUntil: 'networkidle' }))?.ok(), path).toBeTruthy()
      const isHome = path !== projectPath
      const grid = page.locator(isHome ? '.project-grid' : '.project-grid--services')
      const cards = grid.locator('.project-card')
      await expect(cards.locator('h3'), path).toHaveText(isHome ? [...serviceTitles, statusTitle] : serviceTitles)
      const links = [`${prefix}/docs/open-api`, 'https://seis.wolfx.jp/', 'https://ssv.wolfx.jp']
      if (isHome)
        links.push('https://status.wolfx.jp')
      for (const [index, href] of links.entries())
        await expect(cards.nth(index).locator('a'), path).toHaveAttribute('href', href)

      const images = cards.locator('img')
      const filenames = ['API.webp', 'seisJS.webp', 'SSV.webp']
      await expect(images, path).toHaveCount(filenames.length)
      for (const [index, filename] of filenames.entries()) {
        const img = images.nth(index)
        await expect(img, path).toHaveAttribute('src', `/images/cards/${filename}`)
        await img.scrollIntoViewIfNeeded()
        await expect.poll(() => img.evaluate(element => element.naturalWidth), { message: `${path}: ${filename}` }).toBeGreaterThan(0)
      }

      if (isHome) {
        await page.locator(`main a[href="${projectPath}#open-source"]`).click()
        await expect(page).toHaveURL(new RegExp(`${projectPath}#open-source$`))
        await expect(page.locator('h2#open-source')).toBeVisible()
      }
      else {
        const catalog = page.locator('section[aria-labelledby="open-source"]')
        await expect(page.locator('main h1')).toHaveCount(1)
        await expect(page.locator('main h2')).toHaveCount(2)
        await expect(catalog.locator('h3')).toHaveText(projects.map(([name]) => name))
        await expect(catalog.locator('header a')).toHaveAttribute('href', 'https://github.com/WolfxProject')
        for (const [name, actionPath] of projects) {
          const repo = `https://github.com/TenkyuChimata/${name}`
          const actions = catalog.locator(`#${name.toLowerCase()} .project-card__actions a`)
          await expect(actions).toHaveCount(2)
          await expect(actions.first()).toHaveAttribute('href', `${repo}${actionPath}`)
          await expect(actions.last()).toHaveAttribute('href', repo)
        }
        const appIcon = catalog.locator('#sceew img')
        await expect(appIcon).toHaveAttribute('src', '/images/cards/SCEEW.webp')
        await appIcon.scrollIntoViewIfNeeded()
        await expect.poll(() => appIcon.evaluate(element => element.naturalWidth)).toBe(48)
      }
    }
  }

  expect(externalRequests).toEqual([])
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('localized home HTML and language links work before hydration', async ({ page }) => {
    for (const locale of Object.keys(languages)) {
      expect((await page.goto(`/${locale}/${suffix}`)).status()).toBe(200)
      await expectHome(page, locale)
      expect(new URL(page.url()).search + new URL(page.url()).hash).toBe(suffix)
      const other = locale === 'zh' ? 'en' : 'zh'
      const link = page.locator(`.language-links a[hreflang="${languages[other]}"]`)
      await expect(link).toHaveAttribute('href', `/${other}`)
      await link.click()
      await expectHome(page, other)
    }
  })
})

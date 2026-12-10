import { expect, test as base } from '@playwright/test'

export const minecraftStatus = 'https://mcapi.us/server/status?ip=wolfx.jp'
export const apiStatus = 'https://api.wolfx.jp/ws_clients.json'
const chartUrl = /^https:\/\/api\.wolfx\.jp\/status\/(?:nginx_request|if_eth0)-(?:day|week)\.png\?ts=\d+$/
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=', 'base64')

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL).origin
    const problems = []
    page.on('pageerror', error => problems.push(error.message))
    page.on('console', (message) => {
      if (/hydration|\[Vue warn\]|failed to load icon/i.test(message.text()))
        problems.push(message.text())
    })
    page.on('response', (response) => {
      const url = new URL(response.url())
      if (url.origin === origin && /\/(?:_nuxt\/|_i18n\/|images\/|_payload\.json$)/.test(url.pathname) && response.status() >= 400)
        problems.push(`${response.status()} ${url.pathname}`)
    })

    // Ordinary outbound links must remain passive. Only the two live status panels
    // can initiate cross-origin requests, and browser tests never need the network.
    await page.route(url => url.origin !== origin, (route) => {
      const request = route.request()
      const url = request.url()
      const path = new URL(page.url()).pathname.replace(/\/$/, '')
      if (/^(?:\/(?:zh|en|ja))?\/mc$/.test(path) && url === minecraftStatus && request.resourceType() === 'fetch')
        return route.fulfill({ json: { status: 'success', online: true, players: { now: 3 } } })
      if (/^(?:\/(?:zh|en))?\/docs\/open-api$/.test(path)) {
        if (url === apiStatus && request.resourceType() === 'fetch')
          return route.fulfill({ json: { client_counts: 1234, update_at: '2026-08-04 21:30:00' } })
        if (chartUrl.test(url) && request.resourceType() === 'image')
          return route.fulfill({ contentType: 'image/png', body: png })
      }
      problems.push(`${path} requested ${url}`)
      return route.abort()
    })
    await use(page)
    expect(problems).toEqual([])
  },
})

export { expect }

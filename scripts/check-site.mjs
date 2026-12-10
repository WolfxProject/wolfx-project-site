import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { collectSitemap } from '@nuxtjs/sitemap/utils'
import { parse } from 'parse5'
import { parseConfigFileTextToJson } from 'typescript'
import { visit } from 'unist-util-visit'
import { parsePage } from './content-markdown.mjs'

const root = resolve(import.meta.dirname, '..')
const output = join(root, '.output/public')
const origin = 'https://wolfx.jp'
const languages = { ja: 'ja-JP', zh: 'zh-CN', en: 'en-US' }
const families = [
  '/', '/projects', '/donate', '/docs/open-api', '/docs/websocket', '/docs/seisjs-api',
  '/legal/privacy', '/legal/terms', '/mc', '/mc/join', '/mc/rules', '/mc/vote',
]

function canonicalPath(family, locale) {
  if (locale === (family.startsWith('/mc') ? 'zh' : 'ja')) return family
  return family === '/' ? `/${locale}` : `/${locale}${family}`
}

function alternates(family) {
  return {
    'ja': origin + canonicalPath(family, 'ja'),
    'zh-CN': origin + canonicalPath(family, 'zh'),
    'en': origin + canonicalPath(family, 'en'),
    'x-default': origin + family,
  }
}

const wrangler = parseConfigFileTextToJson('wrangler.jsonc', await readFile(join(root, 'wrangler.jsonc'), 'utf8'))
assert(!wrangler.error && wrangler.config.workers_dev === false && wrangler.config.preview_urls === false, 'Wrangler must publish only on wolfx.jp')
assert.equal(JSON.parse(await readFile(join(output, '../nitro.json'), 'utf8')).preset, 'static', 'Nitro preset')
assert(!existsSync(join(output, '../server/index.mjs')), 'Unexpected SSR server')

const files = new Set((await readdir(output, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile()).map(entry => relative(output, join(entry.parentPath, entry.name)).replaceAll('\\', '/')))
const read = file => readFile(join(output, file), 'utf8')
const indexSource = await readFile(join(root, 'public/search-index.json'), 'utf8')
assert.equal(await read('search-index.json'), indexSource, 'Stale published search index')
const search = JSON.parse(indexSource)
const buildId = JSON.parse(await read('_nuxt/builds/latest.json')).id
assert(buildId, 'Missing current build ID')

const searchTerms = {
  '/projects': ['MCEEW', 'SCEEW', 'HoshiGuard', 'EEWParser-Rust'],
  '/docs/open-api': ['https://api.wolfx.jp/jma_tsunami.json'],
  '/docs/websocket': ['query_jmaeew'],
  '/docs/seisjs-api': ['PGA_EW'],
}
const donations = [
  'bc1qqrlqfhf3enhjexf5hl068el0rctv07zupcld23',
  'bc1pf47954hraeuyg6k088rt9wy9u49jjvpz70luw4ythamtd5l7dhxqzf70z5',
  '0x5f72A4a28D765E53e6F2a2C69a7CBD83172df2AA',
]

function elements(node, result = []) {
  if (node.tagName) {
    result.push({
      node,
      tag: node.tagName,
      attrs: Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])),
      text: node.childNodes.filter(child => child.nodeName === '#text').map(child => child.value).join(''),
    })
  }
  node.childNodes?.forEach(child => elements(child, result))
  return result
}

const pageTypes = { '/': 'WebSite', '/mc': 'WebSite', '/projects': 'CollectionPage' }

// Read through inline links, emphasis and code in both Markdown and rendered HTML.
function policyText(node) {
  if (node.type === 'break' || node.tagName === 'br') return ' '
  if (node.tagName === 'script' || node.tagName === 'style') return ''
  return node.value ?? (node.children ?? node.childNodes ?? []).map(policyText).join('')
}

async function checkPage(route, family, canonical, { locale, title }) {
  const language = languages[locale]
  const tags = elements(parse(await read(join(route, 'index.html'))))
  const find = (tag, key, value) => tags.find(node => node.tag === tag && (!key || node.attrs[key] === value))
  const links = tags.filter(node => node.tag === 'link').map(node => node.attrs)
  assert.equal(find('html').attrs.lang, language, `${route}: lang`)
  assert(find('title')?.text.trim() && find('meta', 'name', 'description')?.attrs.content, `${route}: missing title or description`)
  assert.equal(tags.filter(node => node.tag === 'h1').length, 1, `${route}: page heading`)
  assert.equal(links.find(link => link.rel === 'canonical')?.href, origin + canonical, `${route}: canonical`)
  assert.deepEqual(Object.fromEntries(links.filter(link => link.hreflang).map(link => [link.hreflang, link.href])), alternates(family), `${route}: hreflang`)
  assert.equal(find('meta', 'property', 'og:url')?.attrs.content, origin + canonical, `${route}: Open Graph URL`)
  assert(find('meta', 'name', 'twitter:card')?.attrs.content && find('meta', 'property', 'og:title')?.attrs.content && find('meta', 'property', 'og:description')?.attrs.content, `${route}: social metadata`)
  const schema = JSON.parse(find('script', 'type', 'application/ld+json').text)
  const type = family.startsWith('/docs/') ? 'TechArticle' : pageTypes[family] ?? 'WebPage'
  assert.equal(schema['@type'], type, `${route}: structured data type`)
  assert.equal(schema.url, origin + canonical, `${route}: structured data URL`)
  if (family.startsWith('/legal/')) {
    const { tree } = parsePage(await readFile(join(root, 'content', locale, `${family}.md`), 'utf8'))
    const body = find('article') ?? find('main')
    assert(body, `${route}: missing policy body`)
    const published = policyText(body.node).replace(/\s+/g, ' ')
    visit(tree, 'paragraph', (node) => {
      const paragraph = policyText(node).replace(/\s+/g, ' ').trim()
      assert(published.includes(paragraph), `${route}: missing policy paragraph: ${paragraph}`)
    })
  }
  for (const term of searchTerms[family] ?? []) {
    const visible = tags.some(node => node.tag !== 'script' && node.tag !== 'style' && node.text.includes(term))
    assert(visible, `${route}: missing prerendered content ${term}`)
  }
  if (family === '/donate') {
    for (const address of donations)
      assert(tags.some(node => node.tag === 'code' && node.text === address), `${route}: missing wallet ${address}`)
    assert(find('a', 'href', 'https://ifdian.net/a/wolfx'), `${route}: missing donation link`)
  }
  if (family === '/mc' || family === '/mc/join')
    assert(tags.some(node => node.tag === 'code' && node.text === 'wolfx.jp'), `${route}: server address`)

  const payload = join(route, '_payload.json').replaceAll('\\', '/')
  const versioned = `${payload}?_b=${buildId}`
  assert.equal(find('script', 'id', '__NUXT_DATA__')?.attrs['data-src'], versioned, `${route}: SSR payload`)
  assert(links.some(link => link.rel === 'preload' && link.href === versioned), `${route}: payload preload`)
  const data = JSON.parse(await read(payload))
  assert.equal(data[data[0].buildId], buildId, `${route}: stale payload`)
  assert(data.includes(title), `${route}: wrong page in payload`)

  const ids = new Set()
  const localLinks = new Set()
  for (const { tag, attrs } of tags) {
    if (attrs.id) ids.add(attrs.id)
    assert(tag !== 'iframe', `${route}: unexpected iframe`)
    const href = ['a', 'link'].includes(tag) ? attrs.href : attrs.src
    if (!href) continue
    const url = new URL(href, origin + route)
    if (tag !== 'a' && url.protocol !== 'data:')
      assert.equal(url.origin, origin, `${route}: unexpected resource ${href}`)
    if (tag === 'a' && /^(javascript|data):$/.test(url.protocol))
      assert.fail(`${route}: unsafe link ${href}`)
    if (url.origin === origin) localLinks.add(url.href)
  }
  return { ids, localLinks }
}

const pages = new Map()
const expectedSearchPaths = []
for (const family of families) {
  for (const locale of Object.keys(languages)) {
    const canonical = canonicalPath(family, locale)
    expectedSearchPaths.push(canonical)
    const entry = search.find(item => item.path === canonical)
    assert(entry?.locale === locale && entry.title && entry.text, `${canonical}: missing localized search entry`)
    for (const term of searchTerms[family] ?? [])
      assert(entry.text.includes(term), `${canonical}: missing search term ${term}`)

    // The explicit Simplified Chinese WolfxMC route shares its canonical and search entry.
    const routes = locale === 'zh' && family.startsWith('/mc') ? [canonical, '/zh' + family] : [canonical]
    for (const route of routes)
      pages.set(route, await checkPage(route, family, canonical, entry))
  }
}
assert.deepEqual(search.map(item => item.path).sort(), expectedSearchPaths.sort(), 'Published search routes')
for (const [route, { localLinks }] of pages) {
  for (const link of localLinks) {
    const { pathname, hash } = new URL(link)
    const target = pages.get(pathname.replace(/\/$/, '') || '/')
    if (target) {
      if (hash) assert(target.ids.has(decodeURIComponent(hash.slice(1))), `${route}: missing anchor ${link}`)
    }
    else {
      assert(files.has(decodeURIComponent(pathname.slice(1))), `${route}: missing resource ${link}`)
    }
  }
}

async function sitemap(file, type) {
  const parsed = await collectSitemap(await read(file))
  assert(parsed._tag === 'document' && parsed.document._tag === type, `${file}: expected sitemap ${type}`)
  return parsed.document.entries
}
const index = await sitemap('sitemap_index.xml', 'index')
assert.equal(await read('sitemap.xml'), await read('sitemap_index.xml'), 'Public sitemap index')
assert.deepEqual(index.map(entry => entry.loc).sort(), Object.values(languages).map(lang => `${origin}/__sitemap__/${lang}.xml`).sort(), 'Language sitemaps')
for (const [locale, language] of Object.entries(languages)) {
  const entries = await sitemap(`__sitemap__/${language}.xml`, 'urlset')
  assert.equal(entries.length, families.length, `${language}: sitemap size`)
  for (const family of families) {
    const loc = origin + canonicalPath(family, locale)
    const entry = entries.find(item => item.loc === loc)
    assert(entry, `Missing sitemap URL ${loc}`)
    assert.deepEqual(Object.fromEntries(entry.extensions.alternatives.map(alt => [alt.hreflang, alt.href])), alternates(family), `${loc}: sitemap hreflang`)
  }
}
const robots = await read('robots.txt')
assert(/^User-agent:\s*\*$/m.test(robots) && /^Allow:\s*\/$/m.test(robots) && robots.includes(`Sitemap: ${origin}/sitemap_index.xml`), 'robots.txt')

const errorPage = await read('404.html')
assert.match(errorPage, /<h1(?:\s[^>]*)?>[^<]+<\/h1>/)
assert.match(errorPage, /<meta name="robots" content="[^"]*noindex/)
assert.doesNotMatch(errorPage, /<script\b[^>]*type="module"/)
for (const home of ['/', '/zh', '/en']) assert(errorPage.includes(`href="${home}"`), `404: missing recovery link to ${home}`)

const htmlFiles = [...pages.keys()].map(route => join(route, 'index.html').slice(1).replaceAll('\\', '/'))
const expectedHtml = new Set([...htmlFiles, '200.html', '404.html'])
for (const file of files) {
  assert(!file.endsWith('.md'), `${file}: published Markdown source`)
  if (file.endsWith('.html')) assert(expectedHtml.has(file), `${file}: unexpected published route`)
  if (!/\.(?:html|json|js|css|xml|txt)$/.test(file)) continue
  const text = await read(file)
  assert(!text.includes(root) && !/(?:\/Users\/[^/]+\/[^"'\s]*wolfx|[A-Z]:\\Users\\[^\\]+\\[^"'\s]*wolfx)/i.test(text), `${file}: embedded workspace path`)
  assert(!/(?:CF_API_TOKEN|CLOUDFLARE_API_TOKEN|(?:^|[^A-Za-z])sk-[A-Za-z0-9_-]{20,})/.test(text), `${file}: private token pattern`)
  if (!file.startsWith('_nuxt/')) assert(!/localhost|127\.0\.0\.1:\d{2,5}/i.test(text), `${file}: local development URL`)
}
console.log(`PASS ${pages.size} static pages, SEO and sitemaps, ${search.length} localized search entries, links, payloads and published resources.`)

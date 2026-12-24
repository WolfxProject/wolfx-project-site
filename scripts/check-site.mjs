import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { collectSitemap } from '@nuxtjs/sitemap/utils'
import { parse } from 'parse5'
import { parseConfigFileTextToJson } from 'typescript'
import { publicPath, siteLocales, unlocalize } from '../shared/site-routes.ts'

const root = resolve(import.meta.dirname, '..')
const output = join(root, '.output/public')
const origin = 'https://wolfx.jp'
const languages = Object.fromEntries(siteLocales.map(({ code, language }) => [code, language]))

function alternates(family) {
  return {
    'ja': origin + publicPath(family, 'ja'),
    'zh-CN': origin + publicPath(family, 'zh'),
    'en': origin + publicPath(family, 'en'),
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

const families = search.filter(entry => entry.locale === 'ja').map(entry => unlocalize(entry.path))
assert(families.length, 'Empty search index')

function elements(node, result = []) {
  if (node.tagName) {
    result.push({
      tag: node.tagName,
      attrs: Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])),
      text: node.childNodes.filter(child => child.nodeName === '#text').map(child => child.value).join(''),
    })
  }
  node.childNodes?.forEach(child => elements(child, result))
  return result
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
  const payload = join(route, '_payload.json').replaceAll('\\', '/')
  const versioned = `${payload}?_b=${buildId}`
  assert.equal(find('script', 'id', '__NUXT_DATA__')?.attrs['data-src'], versioned, `${route}: SSR payload`)
  assert(JSON.parse(await read(payload)).includes(title), `${route}: wrong page in payload`)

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
    const canonical = publicPath(family, locale)
    expectedSearchPaths.push(canonical)
    const entry = search.find(item => item.path === canonical)
    assert(entry?.locale === locale && entry.title && entry.text, `${canonical}: missing localized search entry`)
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

const index = await collectSitemap(await read('sitemap_index.xml'))
assert.deepEqual(index.document.entries.map(entry => entry.loc).sort(),
  Object.values(languages).map(language => `${origin}/__sitemap__/${language}.xml`).sort(), 'Sitemap index')
for (const [locale, language] of Object.entries(languages)) {
  const { document } = await collectSitemap(await read(`__sitemap__/${language}.xml`))
  assert.deepEqual(document.entries.map(entry => entry.loc).sort(),
    families.map(family => origin + publicPath(family, locale)).sort(), `${language}: sitemap URLs`)
}
const robots = await read('robots.txt')
assert(/^User-agent:\s*\*$/m.test(robots) && /^Allow:\s*\/$/m.test(robots) && robots.includes(`Sitemap: ${origin}/sitemap_index.xml`), 'robots.txt')

const errorPage = await read('404.html')
assert.match(errorPage, /<h1(?:\s[^>]*)?>[^<]+<\/h1>/)
assert.match(errorPage, /<meta name="robots" content="[^"]*noindex/)
assert.doesNotMatch(errorPage, /<script\b[^>]*type="module"/)

const htmlFiles = [...pages.keys()].map(route => join(route, 'index.html').slice(1).replaceAll('\\', '/'))
const expectedHtml = new Set([...htmlFiles, '200.html', '404.html'])
for (const file of files) {
  assert(!file.endsWith('.md'), `${file}: published Markdown source`)
  if (file.endsWith('.html')) assert(expectedHtml.has(file), `${file}: unexpected published route`)
}
console.log(`PASS ${pages.size} static pages, SEO and sitemaps, ${search.length} localized search entries, links, payloads and published resources.`)

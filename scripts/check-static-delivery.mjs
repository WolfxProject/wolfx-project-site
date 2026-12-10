import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const server = process.argv[2]
assert(['nginx', 'cloudflare'].includes(server), 'Select nginx or cloudflare')
const cloudflare = server === 'cloudflare'
const base = cloudflare
  ? process.env.CLOUDFLARE_TEST_BASE_URL ?? 'http://127.0.0.1:8787'
  : process.env.NGINX_TEST_BASE_URL ?? 'http://127.0.0.1:8790'
const output = join(import.meta.dirname, '../.output/public')
const query = '?source=delivery&view=full'

async function request(path, status = 200, init) {
  const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15_000), ...init })
  assert.equal(response.status, status, `${server} ${init?.method ?? 'GET'} ${path}`)
  return response
}

function revalidates(response) {
  const cache = response.headers.get('cache-control') ?? ''
  assert.match(cache, /\bno-cache\b|\bmax-age=0\b/, response.url)
  assert.doesNotMatch(cache, /immutable|\bmax-age=[1-9]/, response.url)
}

function publicHeaders(response) {
  assert.equal(response.headers.get('access-control-allow-origin'), '*', response.url)
  assert.equal(response.headers.get('cross-origin-resource-policy'), 'cross-origin', response.url)
}

const build = await (await request('/_nuxt/builds/latest.json')).json()
assert.equal(build.id, JSON.parse(await readFile(join(output, '_nuxt/builds/latest.json'), 'utf8')).id, 'Server must serve the current build')
const bundles = new Set()
let pageCount = 0
for await (const file of glob('**/index.html', { cwd: output })) {
  const route = '/' + file.replaceAll('\\', '/').replace(/(?:^|\/)index\.html$/, '')
  const response = await request(route + query)
  assert.match(response.headers.get('content-type'), /text\/html/, route)
  revalidates(response)
  const html = await response.text()
  // Compare the served page and payload with the verified release; aliases and
  // query strings must reach the correct static files on both servers.
  assert(html === await readFile(join(output, file), 'utf8'), `${route}: wrong HTML`)
  const payload = `${route === '/' ? '' : route}/_payload.json`
  const data = await request(`${payload}?_b=${build.id}`)
  assert.match(data.headers.get('content-type'), /application\/json/, payload)
  revalidates(data)
  assert(await data.text() === await readFile(join(output, payload), 'utf8'), `${route}: wrong payload`)
  for (const match of html.matchAll(/(?:src|href)="(\/_nuxt\/[^"/?]+\.(?:js|css))"/g))
    bundles.add(match[1])
  pageCount++
}
assert(pageCount > 0, 'Missing generated routes')
for (const path of ['/zh', '/en', '/mc/rules']) {
  const slash = `${path}/${query}`
  const response = await request(slash, cloudflare ? 307 : 200)
  if (cloudflare) {
    assert.equal(response.headers.get('location'), path + query, slash)
    await response.body?.cancel()
  }
  else {
    assert(await response.text() === await readFile(join(output, path, 'index.html'), 'utf8'), slash)
  }
}

const pageHead = await request('/en/projects', 200, { method: 'HEAD' })
const pageTag = pageHead.headers.get('etag')
assert(pageTag, 'Missing HTML ETag')
revalidates(await request('/en/projects', 304, { headers: { 'If-None-Match': pageTag } }))

for (const ext of ['.css', '.js']) {
  const file = [...bundles].find(path => path.endsWith(ext))
  assert(file, `Missing ${ext} bundle`)
  const response = await request(file)
  assert.match(response.headers.get('content-type'), ext === '.css' ? /text\/css/ : /javascript/, file)
  assert(await response.text() === await readFile(join(output, file), 'utf8'), `${file}: incorrect bundle`)
  const cache = response.headers.get('cache-control')
  assert.match(cache, /\bmax-age=31536000\b/, file)
  assert.match(cache, /\bimmutable\b/, file)
  const etag = response.headers.get('etag')
  assert(etag, `${file}: missing ETag`)
  const cached = await request(file, 304, { headers: { 'If-None-Match': etag } })
  assert.equal(cached.headers.get('cache-control'), cache, `${file}: 304 cache policy`)
}

for (const [path, mime] of [
  ['/robots.txt', /text\/plain/], ['/sitemap.xml', /xml/], ['/search-index.json', /application\/json/],
  ['/_nuxt/builds/latest.json', /application\/json/], ['/images/cards/SCEEW.webp', /image\/webp/],
  ['/examples/jma_tsunami/warning.json', /application\/json/],
]) {
  const response = await request(path, 200, { method: 'HEAD' })
  assert.match(response.headers.get('content-type'), mime, path)
  publicHeaders(response)
  revalidates(response)
}

const js = [...bundles].find(path => path.endsWith('.js'))
const rejected = await request(js, 405, { method: 'POST' })
assert.equal(rejected.headers.get('allow'), 'GET, HEAD', js)
if (cloudflare) {
  // Workers Assets applies bundle cache headers by path, including on 405.
  // A POST representation must never be reusable as the bundle itself.
  const location = rejected.headers.get('content-location')
  assert(!location || new URL(location, rejected.url).href !== rejected.url, rejected.url)
}
else {
  revalidates(rejected)
  // The Nginx snippet explicitly handles range and precondition failures so
  // they cannot inherit a fingerprinted asset's one-year cache lifetime.
  for (const [headers, status] of [[{ Range: 'bytes=999999999999-' }, 416], [{ 'If-Match': '"old-build"' }, 412]]) {
    const failed = await request(js, status, { headers })
    revalidates(failed)
    if (status === 416) {
      assert.match(failed.headers.get('content-range'), /^bytes \*\/\d+$/)
      publicHeaders(failed)
    }
    await failed.body?.cancel()
  }
}
await rejected.body?.cancel()

const errorPage = await readFile(join(output, '404.html'), 'utf8')
for (const path of ['/missing-page', '/_nuxt/missing-bundle.js', '/donate.html', '/en/docs/open-api/index.html', '/mc/index', '/mc/index/', '/_headers', '/200', '/404', '/404.html']) {
  const response = await request(path + query, 404)
  revalidates(response)
  assert.match(response.headers.get('content-type'), /text\/html/, path)
  assert(await response.text() === errorPage, `${path}: incorrect fallback page`)
}
const head = await request('/_nuxt/missing-bundle.js', 404, { method: 'HEAD' })
assert.match(head.headers.get('content-type'), /text\/html/)
revalidates(head)
const conditional = await request('/_nuxt/missing-bundle.js', 404, { headers: { 'If-None-Match': '*' } })
await conditional.body?.cancel()

console.log(`PASS ${server}: ${pageCount} pages and payloads, query strings, bundles, cache policies, rejected methods and static 404s.`)

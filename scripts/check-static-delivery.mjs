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
let pageCount = 0
for await (const file of glob('**/index.html', { cwd: output })) {
  const route = '/' + file.replaceAll('\\', '/').replace(/(?:^|\/)index\.html$/, '')
  const response = await request(route + query)
  assert.match(response.headers.get('content-type'), /text\/html/, route)
  revalidates(response)
  const html = await response.text()
  assert(html === await readFile(join(output, file), 'utf8'), `${route}: wrong HTML`)
  const payload = `${route === '/' ? '' : route}/_payload.json`
  const data = await request(`${payload}?_b=${build.id}`)
  assert.match(data.headers.get('content-type'), /application\/json/, payload)
  revalidates(data)
  assert(await data.text() === await readFile(join(output, payload), 'utf8'), `${route}: wrong payload`)
  pageCount++
}
assert(pageCount > 0, 'Missing generated routes')
const slash = await request('/zh/' + query, cloudflare ? 307 : 200)
if (cloudflare) assert.equal(slash.headers.get('location'), '/zh' + query)
else assert(await slash.text() === await readFile(join(output, 'zh/index.html'), 'utf8'), 'Trailing slash')

const bundles = await Array.fromAsync(glob('_nuxt/*.{js,css}', { cwd: output }))
for (const ext of ['.css', '.js']) {
  const file = bundles.find(path => path.endsWith(ext))
  assert(file, `Missing ${ext} bundle`)
  const response = await request('/' + file.replaceAll('\\', '/'))
  assert.match(response.headers.get('content-type'), ext === '.css' ? /text\/css/ : /javascript/, file)
  assert(await response.text() === await readFile(join(output, file), 'utf8'), `${file}: incorrect bundle`)
  const cache = response.headers.get('cache-control')
  assert.match(cache, /\bmax-age=31536000\b/, file)
  assert.match(cache, /\bimmutable\b/, file)
}

for (const [path, mime] of [
  ['/search-index.json', /application\/json/], ['/_nuxt/builds/latest.json', /application\/json/],
  ['/sitemap.xml', /xml/],
]) {
  const response = await request(path, 200, { method: 'HEAD' })
  assert.match(response.headers.get('content-type'), mime, path)
  publicHeaders(response)
  revalidates(response)
}

const errorPage = await readFile(join(output, '404.html'), 'utf8')
for (const path of ['/missing-page', '/_nuxt/missing-bundle.js', '/en/docs/open-api/index.html', '/_headers']) {
  const response = await request(path + query, 404)
  revalidates(response)
  assert.match(response.headers.get('content-type'), /text\/html/, path)
  assert(await response.text() === errorPage, `${path}: incorrect fallback page`)
}

console.log(`PASS ${server}: ${pageCount} pages and payloads, query strings, bundles, cache policies and static 404s.`)

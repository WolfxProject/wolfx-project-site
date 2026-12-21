import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { auditPage } from '../scripts/audit-content.mjs'

async function publishedGuide(name) {
  return readFile(new URL(`../content/en/docs/${name}.md`, import.meta.url), 'utf8')
}

test('the HTTP contract catches renamed wire fields, omitted values and unsupported query parameters or values', async () => {
  const guide = await publishedGuide('open-api')
  const check = markdown => auditPage(markdown, 'en', 'docs/open-api.md')
  assert.throws(() => check(guide.replaceAll('`Magunitude`', '`Magnitude`')), /duplicate field Magnitude/)
  const missingRange = guide.replace(/^(\s*\|\s*`max_lpgm`\s*\|).*$/m, '$1 Long-period class, or an empty string (string) |')
  assert.throws(() => check(missingRange), /max_lpgm: missing 0/)
  assert.throws(() => check(guide.replace('/geoip?ip=', '/geoip?address=')), /unsupported query parameter/)
  assert.throws(() => check(guide.replace('/img?return=<img/json>', '/img?return=png')), /unsupported query parameter or value/)
})

test('a valid WebSocket command still has to be paired with the correct feed', async () => {
  const guide = await publishedGuide('websocket')
  const swapped = guide.replaceAll(/query_(jmaeew|sceew)\b/g, (_, command) => command === 'jmaeew' ? 'query_sceew' : 'query_jmaeew')
  assert.throws(() => auditPage(swapped, 'en', 'docs/websocket.md'), /endpoint and query command pairs/)
})

test('SeisJS keeps its own timestamp type and velocity units', async () => {
  const guide = await publishedGuide('seisjs-api')
  const check = markdown => auditPage(markdown, 'en', 'docs/seisjs-api.md')
  const wrongType = guide.replace(/^(\s*\|\s*`timestamp`\s*\|).*$/m, '$1 Message timestamp (string) |')
  assert.throws(() => check(wrongType), /heartbeat.timestamp: JSON type/)
  const wrongUnit = guide.replace(/^(\s*\|\s*`Max_Sva30`\s*\|).*$/m, '$1 Highest `Sva30` (cm/s², number) |')
  assert.throws(() => check(wrongUnit), /Max_Sva30: velocity unit/)
})

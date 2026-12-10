import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { visit } from 'unist-util-visit'
import { parsePage } from './content-markdown.mjs'

const root = resolve(import.meta.dirname, '..')
const archive = resolve(process.env.WOLFX_LEGACY_ROOT || join(root, '../wolfx-project'))
const revision = '8cd8387d334d8301d4f6c9ed7eeb5cc522fd8b42'
const git = promisify(execFile)
const documents = {
  apidoc: 'docs/open-api',
  wsapi: 'docs/websocket',
  privacy_policy: 'legal/privacy',
  tos: 'legal/terms',
}
const statusResources = new Set([
  'https://api.wolfx.jp/ws_clients.json',
  ...['nginx_request-day', 'nginx_request-week', 'if_eth0-day', 'if_eth0-week'].map(name => `https://api.wolfx.jp/status/${name}.png`),
])

function plain(value) {
  return value.replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', '\'').replaceAll('&nbsp;', ' ').replace(/\s+/g, ' ').trim()
}

for (const locale of ['ja', 'zh', 'en']) {
  for (const [name, page] of Object.entries(documents)) {
    const filename = `${name}${locale === 'ja' ? '' : `_${locale}`}.html`
    const { stdout: html } = await git('git', ['-C', archive, 'show', `${revision}:${filename}`])
    const historicalBody = html.match(/<div\s+class=["']ads["'][^>]*>([\s\S]*?)<div\s+class=["']footer["']/i)
    assert(historicalBody, `${filename}: archived content not found`)
    const body = historicalBody[1]
    const markdown = await readFile(join(root, 'content', locale, `${page}.md`), 'utf8')
    const { tree } = parsePage(markdown)
    const fieldNames = new Set()
    visit(tree, 'table', (table) => {
      for (const row of table.children.slice(1))
        visit(row.children[0], 'inlineCode', (node) => { fieldNames.add(node.value) })
    })
    const missing = new Set()
    for (const [, value] of body.matchAll(/<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>/gi)) {
      const field = plain(value)
      if (!fieldNames.has(field)) missing.add(field)
    }
    for (const [, value] of body.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/gi)) {
      const code = plain(value)
      if (!markdown.includes(code)) missing.add(code)
    }
    // Status graphs now live in the status panel. Site URLs were migrated
    // to localized routes. Preserve historical external links and API examples.
    const references = [
      ...Array.from(body.matchAll(/<a[^>]+href=["']([^"']+)/gi), match => plain(match[1])),
      ...Array.from(body.matchAll(/(?:https?|wss):\/\/[^\s<"']+/gi), match => plain(match[0]).replace(/[`),.;]+$/, '')),
    ]
    for (const reference of references) {
      if (reference === 'https://wolfx.jp' || reference.startsWith('https://wolfx.jp/')) continue
      if (name === 'apidoc' && statusResources.has(reference.split('?')[0])) continue
      const expected = reference === 'mailto:contact@mtf.edu.kg' ? 'mailto:contact@wolfx.jp' : reference
      if (!markdown.includes(expected)) missing.add(expected)
    }
    if (missing.size) {
      console.error(`FAIL ${filename} -> ${locale}/${page}: ${[...missing].join(', ')}`)
      process.exitCode = 1
    }
    else {
      console.log(`PASS ${filename} -> ${locale}/${page}`)
    }
  }
}

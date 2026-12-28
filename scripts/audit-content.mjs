import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { isIP } from 'node:net'
import { join } from 'node:path'
import { visit } from 'unist-util-visit'
import { siteLocales } from '../shared/site-routes.ts'
import { httpApis, messageFields, seisFields, subscriptions } from './api-contract.mjs'
import { markdownFiles, parsePage } from './content-markdown.mjs'

const apiOrigin = 'https://api.wolfx.jp/'
const socketOrigin = 'wss://ws-api.wolfx.jp/'
const aggregate = `${socketOrigin}all_eew`

function text(node) {
  return node.value ?? (node.children ?? []).map(text).join('')
}

function identifiers(tree) {
  const tokens = new Set()
  visit(tree, ['inlineCode', 'code'], (node) => {
    for (const line of node.value.split('\n')) tokens.add(line.trim())
  })
  return tokens
}

// Fenced URL examples declare routes. Prose links may cite other APIs.
function declaredUrls(tree) {
  const urls = new Set()
  visit(tree, 'code', (node, index, parent) => {
    for (const line of node.value.split('\n')) {
      const url = line.trim()
      if (!/^(?:https?|wss?):\/\//.test(url)) continue
      urls.add(url)
      if (!url.startsWith(apiOrigin)) continue
      const previous = parent.children[index - 1]
      const method = previous?.type === 'paragraph' && text(previous).match(/^(?:HTTP\s+)?(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/i)?.[1]
      if (method) {
        const file = new URL(url).pathname.slice(1)
        assert.equal(method.toUpperCase(), 'GET', `${file}: HTTP method`)
      }
    }
  })
  return urls
}

function linkTargets(tree) {
  const links = new Set()
  visit(tree, 'link', (node) => {
    links.add(node.url)
  })
  return links
}

function sections(tree) {
  const groups = [{ type: 'root', children: [] }]
  for (const node of tree.children) {
    if (node.type === 'heading' && node.depth === 2)
      groups.push({ type: 'root', children: [] })
    groups.at(-1).children.push(node)
  }
  return groups
}

// Type labels stay translatable. Units, recommendations and time formats may
// share their parentheses. Read the JSON type separately from those notes.
const typeNames = [
  ['object[]', /object array|array of objects|オブジェクト配列|对象数组/i],
  ['string[]', /string array|array of strings|文字列配列|字符串数组/i],
  ['number[]', /number array|array of numbers|数値型の配列|数值型数组/i],
  ['array', /\barray\b|配列|数组/i], ['boolean', /boolean|真偽|布尔/i],
  ['integer', /integer|整数/i], ['number', /number|数値|数值/i],
  ['string', /string|文字列|字符串/i], ['object', /object|オブジェクト|对象/i],
]
function typeLabel(description) {
  return description.match(/[（(]([^（）()]*)[）)][。.\s]*$/u)?.[1] ?? ''
}

function fieldType(description) {
  const label = typeLabel(description)
  const match = typeNames.find(([, pattern]) => pattern.test(label))
  assert(match, `missing JSON type annotation in ${description}`)
  const [kind, pattern] = match
  assert(!typeNames.some(([, other]) => other.test(label.replace(pattern, ''))), `ambiguous JSON type annotation: ${label}`)
  const nullable = /\bnull\b/i.test(label)
  const optional = /optional|可选|任意/i.test(label)
  return `${kind}${nullable ? '/null' : ''}${optional ? '?' : ''}`
}

function fieldRows(table) {
  return table.children.slice(1).flatMap((row) => {
    const [nameCell, descriptionCell] = row.children
    assert(descriptionCell, 'missing API field description')
    const names = [...identifiers(nameCell)]
    assert(names.length, `API field identifier must be in inline code: ${text(nameCell)}`)
    const description = text(descriptionCell).trim()
    const nested = names.includes('type') && identifiers(descriptionCell).has('NoN')
    return names.map(name => ({ name: name.replace(/^No\s*\(1~50\)$/, 'No(1~50)'), description, nested }))
  })
}

function schemaTable(node) {
  return node.type === 'table' && node.children.slice(1).some(({ children: [, description] }) =>
    description && typeNames.some(([, pattern]) => pattern.test(typeLabel(text(description)))))
}

function checkFields(tables, schema, values, scope, internalFields = []) {
  const expected = scope === 'observation'
    ? new Map(Object.entries(schema))
    : new Map(Object.entries(schema).flatMap(([type, names]) => names.split(' ').map(name => [name, type])))
  for (const name of internalFields) {
    assert(expected.has(name), `${scope}: unknown internal field ${name}`)
    expected.delete(name)
  }
  const actual = new Map()
  for (const row of tables.flatMap(fieldRows)) {
    // The two wire keys are both `type`. The NoN scope is explicitly named in
    // that field's description. This remains independent of the table order.
    const name = scope === 'cenc_eqlist' && row.name === 'type' && row.nested ? 'NoN.type' : row.name
    assert(!internalFields.includes(name), `${scope}.${name}: internal field must not appear in public documentation`)
    assert(!actual.has(name), `${scope}: duplicate field ${name}`)
    assert.equal(fieldType(row.description), expected.get(name), `${scope}.${name}: JSON type`)
    assert(row.description.replace(/[（(][^（）()]*[）)][。.\s]*$/u, '').trim(), `${scope}.${name}: empty description`)
    actual.set(name, row)
  }
  assert.deepEqual(new Set(actual.keys()), new Set(expected.keys()), `${scope}: fields`)
  for (const [field, tokens] of Object.entries(values ?? {})) {
    const row = actual.get(field)
    for (const token of tokens) {
      if (token === '') {
        assert(/""|空文字列|空字符串|\bempty string\b/iu.test(row.description), `${scope}.${field}: missing empty string`)
        continue
      }
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      assert(new RegExp(`(?<![a-zA-Z0-9_])${escaped}(?![a-zA-Z0-9_])`).test(row.description), `${scope}.${field}: missing ${token}`)
    }
  }
  return actual
}

function checkOpenApi(tree, locale, examples) {
  const expected = Object.entries(httpApis).filter(([, api]) => !api.locales || api.locales.includes(locale))
  const seen = new Set()
  const documentedParameters = new Set()
  for (const section of sections(tree)) {
    const urls = declaredUrls(section)
    const bases = []
    for (const address of urls) {
      const url = new URL(address)
      if (url.host === 'ws-api.wolfx.jp') {
        assert(url.protocol === 'wss:' && Object.hasOwn(subscriptions, url.pathname.slice(1)), `unsupported WebSocket endpoint ${address}`)
        continue
      }
      if (url.host !== 'api.wolfx.jp') continue
      const file = url.pathname.slice(1)
      const api = httpApis[file]
      assert(url.protocol === 'https:' && Object.hasOwn(httpApis, file), `unknown HTTP API ${address}`)
      if (!url.search) bases.push(file)
      for (const [name, value] of url.searchParams) {
        const allowed = api.parameters?.[name]
        const valid = allowed === 'address'
          ? isIP(value) || /^<[^<>]+>$/.test(value)
          : Array.isArray(allowed) && value.replace(/^<(.+)>$/, '$1').split('/').every(option => allowed.includes(option))
        assert(valid, `unsupported query parameter or value in ${address}`)
        documentedParameters.add(`${file}?${name}`)
      }
    }
    for (const file of bases) {
      const api = httpApis[file]
      assert(!seen.has(file), `duplicate HTTP API declaration for ${file}`)
      seen.add(file)
      const feed = file.replace(/\.json$/, '')
      const subscribed = Object.hasOwn(subscriptions, feed)
      const sockets = [...urls].filter(url => url.startsWith('wss:'))
      assert.deepEqual(sockets, subscribed ? [socketOrigin + feed] : [], `${file}: matching WebSocket endpoint`)
      if (api.fields) {
        const values = subscribed ? { ...api.values, type: ['WebSocket', feed] } : api.values
        checkFields(section.children.filter(schemaTable), api.fields, values, feed, api.internalFields)
      }
      if (api.properties) {
        const tokens = identifiers(section)
        for (const name of api.properties) assert(tokens.has(name), `${file}: missing ${name}`)
      }
      const links = linkTargets(section)
      for (const url of [...(api.links ?? []), ...(examples[api.examples] ?? [])]) assert(links.has(url), `${file}: missing link ${url}`)
    }
  }
  assert.deepEqual(seen, new Set(expected.map(([file]) => file)), `${locale}: HTTP APIs`)
  for (const [file, api] of expected) {
    for (const name of Object.keys(api.parameters ?? {}))
      assert(documentedParameters.has(`${file}?${name}`), `${file}: missing query example for ${name}`)
  }
}

function checkSocketDoc(tree, isStationGuide) {
  const tokens = identifiers(tree)
  const urls = declaredUrls(tree)
  const seen = new Set()
  const commands = new Map()
  let packet
  for (const node of tree.children) {
    if (node.type === 'heading') packet = text(node).match(/\b(heartbeat|pong)\b/)?.[1]
    if (node.type !== 'table') continue
    if (!isStationGuide && node.children.slice(1).some(row => row.children[2] && text(row.children[2]).startsWith('query_'))) {
      for (const row of node.children.slice(1)) {
        const [source, url, command] = row.children.map(cell => text(cell).trim())
        assert(source && url.startsWith(socketOrigin) && !commands.has(url), `invalid or duplicate subscription ${url}`)
        commands.set(url, command)
      }
      continue
    }
    const observation = isStationGuide && node.children.slice(1).some(row => identifiers(row.children[0]).has('PGA'))
    const role = packet ?? (observation ? 'observation' : 'common')
    const schema = role === 'observation' ? seisFields : messageFields[role]
    if (!schemaTable(node)) continue
    assert(!seen.has(role), `duplicate ${role} table`)
    seen.add(role)
    const values = packet ? { type: [packet] } : {}
    if (role === 'observation') {
      values.Sva30 = ['1.6', '7.8', '30']
      values.Max_Sva30 = ['Sva30']
    }
    const fields = checkFields([node], schema, values, role)
    if (role === 'observation') {
      assert.deepEqual([...fields.keys()], Object.keys(seisFields), 'SeisJS measurement field order')
      assert.match(fields.get('Sva30').description.normalize('NFKC'), /(?<![\d.])5\s*%/, 'Sva30: damping ratio')
      for (const name of ['Sva30', 'Max_Sva30']) {
        const velocity = /(?:cm\s*\/\s*s|cm[\s·⋅]+s(?:⁻¹|\^[-−]1))(?![\p{N}a-zA-Z_^/⁻⁺])/u
        assert.match(fields.get(name).description, velocity, `${name}: velocity unit`)
      }
    }
  }
  assert.deepEqual(seen, new Set([...Object.keys(messageFields), ...(isStationGuide ? ['observation'] : [])]), 'message tables')
  assert(tokens.has('ping'), 'missing ping command')
  if (isStationGuide) {
    assert.deepEqual([...urls].filter(url => url.startsWith('wss://')), ['wss://seisjs.wolfx.jp/all_seis'], 'SeisJS endpoint')
    return
  }
  assert.deepEqual(commands, new Map(Object.entries(subscriptions).map(([feed, command]) => [socketOrigin + feed, command])), 'WebSocket endpoint and query command pairs')
  assert(urls.has(aggregate), 'missing aggregate endpoint')
  assert.match(text(tree), /\b400\b/, 'missing unknown-source handshake status')
  const validCommands = new Set(commands.values())
  for (const token of tokens) {
    if (token.startsWith('query_')) assert(validCommands.has(token), `unknown query command ${token}`)
  }
  for (const token of urls) {
    if (!token.startsWith('wss://') || commands.has(token) || token === aggregate) continue
    const url = new URL(token)
    assert.equal(`${url.origin}${url.pathname}`, aggregate, `unknown WebSocket endpoint ${token}`)
    assert.deepEqual([...url.searchParams.keys()], ['exclude'], `unsupported filter in ${token}`)
    const excluded = url.searchParams.get('exclude').split(',')
    assert(excluded.every(feed => Object.hasOwn(subscriptions, feed)), `unknown exclusion in ${token}`)
  }
}

const root = join(import.meta.dirname, '..')
const examples = {}
for (const { examples: directory } of Object.values(httpApis)) {
  if (!directory) continue
  const folder = join(root, 'public/examples', directory)
  const files = (await readdir(folder)).filter(name => name.endsWith('.json'))
  assert(files.length, `no published examples for ${directory}`)
  for (const file of files) JSON.parse(await readFile(join(folder, file), 'utf8'))
  examples[directory] = files.map(name => `/examples/${directory}/${name}`)
}

const pages = await markdownFiles(join(root, 'content/ja'))
for (const guide of ['open-api', 'websocket', 'seisjs-api'])
  assert(pages.includes(`docs/${guide}.md`), `missing API guide: ${guide}`)

for (const { code } of siteLocales) {
  const dir = join(root, 'content', code)
  if (code !== 'ja') assert.deepEqual(await markdownFiles(dir), pages, `${code}: translated pages`)
  for (const file of pages) {
    const { data, tree } = parsePage(await readFile(join(dir, file), 'utf8'))
    assert.equal(data.locale, code, `${code}/${file}: locale`)
    assert(data.title?.trim() && data.description?.trim() && text(tree).trim(), `${code}/${file}: missing metadata or content`)
    if (file === 'docs/open-api.md') checkOpenApi(tree, code, examples)
    if (file === 'docs/websocket.md') checkSocketDoc(tree, false)
    if (file === 'docs/seisjs-api.md') checkSocketDoc(tree, true)
  }
}
console.log(`PASS ${pages.length * siteLocales.length} pages, API fields and types, WebSocket commands and examples.`)

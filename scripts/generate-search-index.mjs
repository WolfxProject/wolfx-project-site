import fs from 'node:fs/promises'
import path from 'node:path'
import { wolfxMc } from '../data/wolfxmc.ts'
import { publicPath, siteLocales } from '../shared/site-routes.ts'
import { markdownFiles, parsePage } from './content-markdown.mjs'

const root = path.resolve(import.meta.dirname, '..')
const contentRoot = path.join(root, 'content')
const outputFile = path.join(root, 'public/search-index.json')

const inlineContainers = new Set(['heading', 'paragraph', 'tableCell', 'strong', 'emphasis', 'delete', 'link'])
const visibleProp = /^(?:(?:.*-)?(?:title|label|description)|subtitle|address|action|network|method)$/

function searchableContent(tree) {
  const headings = []
  function textOf(node) {
    if (node.type === 'html' || node.type === 'definition')
      return ''
    if (typeof node.value === 'string')
      return node.value
    if (node.type === 'image')
      return node.alt || ''
    if (node.name === 'mc-vote-links')
      return wolfxMc.voteLinks.map(([name]) => name).join(' ')
    const children = (node.children || []).map(textOf)
    const text = children.join(inlineContainers.has(node.type) ? '' : ' ')
    if (node.type === 'heading' && node.depth > 1) {
      headings.push(text.trim())
      return ''
    }
    if (node.type === 'link' && text !== node.url)
      return `${text} ${node.url}`
    if (node.attributes) {
      const labels = Object.entries(node.attributes)
        .filter(([key, value]) => visibleProp.test(key) && typeof value === 'string')
        .map(([, value]) => value)
      return [...labels, text].join(' ')
    }
    return text
  }
  const text = textOf(tree).replace(/\s+/g, ' ').trim()
  return { headings, text }
}

const searchEntries = []
for (const { code: locale } of siteLocales) {
  const localeRoot = path.join(contentRoot, locale)
  for (const file of await markdownFiles(localeRoot)) {
    const { data, tree } = parsePage(await fs.readFile(path.join(localeRoot, file), 'utf8'))
    const { headings, text } = searchableContent(tree)
    const route = `/${file.slice(0, -3)}`.replace(/\/index$/, '') || '/'
    searchEntries.push({
      title: data.title,
      description: data.description,
      path: publicPath(route, locale),
      locale,
      section: data.layout,
      ...(headings.length ? { headings } : {}),
      text,
    })
  }
}

const json = `${JSON.stringify(searchEntries)}\n`
if (process.argv.includes('--check')) {
  if (await fs.readFile(outputFile, 'utf8') !== json)
    throw new Error('public/search-index.json is stale. Run pnpm search:generate.')
}
else {
  await fs.writeFile(outputFile, json)
  console.log(`Generated ${searchEntries.length} search entries at public/search-index.json.`)
}

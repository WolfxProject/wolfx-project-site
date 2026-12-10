import { glob } from 'node:fs/promises'
import { sep } from 'node:path'
import remarkGfm from 'remark-gfm'
import remarkMdc, { parseFrontMatter } from 'remark-mdc'
import remarkParse from 'remark-parse'
import { unified } from 'unified'

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMdc)

export function parsePage(markdown) {
  const { data, content } = parseFrontMatter(markdown)
  return { data, tree: parser.parse(content) }
}

export async function markdownFiles(directory) {
  const files = await Array.fromAsync(glob('**/*.md', { cwd: directory }))
  return files.map(file => file.split(sep).join('/')).sort()
}

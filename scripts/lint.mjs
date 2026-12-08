import { execFile } from 'node:child_process'
import { lstatSync } from 'node:fs'
import { promisify } from 'node:util'
import { ESLint } from 'eslint'

// Include staged and unstaged source, using Git's nested and local excludes.
const { stdout } = await promisify(execFile)('git', [
  'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate',
])
const files = stdout.split('\0').filter(file => file && lstatSync(file, { throwIfNoEntry: false })?.isFile())
const fix = process.argv.includes('--fix')
const eslint = new ESLint({ fix, globInputPaths: false, passOnNoPatterns: true, warnIgnored: false })
const results = await eslint.lintFiles(files)

if (fix) await ESLint.outputFixes(results)
const formatted = await (await eslint.loadFormatter('stylish')).format(results)
if (formatted) process.stdout.write(formatted)
if (results.some(result => result.errorCount > 0)) process.exitCode = 1

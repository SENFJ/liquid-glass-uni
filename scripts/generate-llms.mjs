import { resolve, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, '..')
const docsDir = resolve(repoRoot, 'docs')
const outPath = resolve(docsDir, 'public/llms.txt')

function collectMarkdown(dir, list = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'public' || name === 'node_modules') continue
    const full = resolve(dir, name)
    if (statSync(full).isDirectory()) {
      collectMarkdown(full, list)
    } else if (name.endsWith('.md')) {
      list.push(full)
    }
  }
  return list
}

const ordered = [
  'guide/introduction.md',
  'guide/getting-started.md',
  'guide/i18n-tempo.md',
  'guide/agent-skill.md',
  'platforms/matrix.md',
  'platforms/mp-weixin.md',
  'platforms/app-plus.md',
]

const allFiles = collectMarkdown(docsDir)
  .map((f) => relative(docsDir, f).replace(/\\/g, '/'))
  .filter((rel) => rel !== 'index.md' && rel !== 'en/index.md')

const rest = allFiles.filter((f) => !ordered.includes(f)).sort()
const finalOrder = [...ordered.filter((f) => allFiles.includes(f)), ...rest]

const sections = [
  '# Liquid Glass Uni — LLM Documentation Index',
  '',
  '> WebGL2 liquid-glass UI components with spring physics for uni-app (H5, iOS/Android App, WeChat Mini Program) and pure Vue 3 Web.',
  '> Package: `liquid-glass-uni` (uni-app entry) & `liquid-glass-uni/web` (pure Vue 3 Web entry + `liquid-glass-uni/web/style.css`).',
  '',
]

for (const rel of finalOrder) {
  const raw = readFileSync(resolve(docsDir, rel), 'utf8').trim()
  sections.push(`---`, `<!-- Source: docs/${rel} -->`, '', raw, '')
}

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, sections.join('\n'), 'utf8')
console.log(`[generate-llms] Wrote ${finalOrder.length} docs pages -> docs/public/llms.txt`)

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, '..')
const h5Dist = resolve(repoRoot, 'playground/dist/build/h5')
const docsDist = resolve(repoRoot, 'docs/.vitepress/dist')
const target = resolve(docsDist, 'playground')

if (!existsSync(h5Dist)) {
  console.error('[assemble-site] Missing playground H5 build. Run `pnpm playground:build:h5` first.')
  process.exit(1)
}
if (!existsSync(docsDist)) {
  console.error('[assemble-site] Missing docs build. Run `pnpm docs:build` first.')
  process.exit(1)
}

if (existsSync(target)) rmSync(target, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
cpSync(h5Dist, target, { recursive: true })
console.log('[assemble-site] Copied uni-app H5 playground -> docs/.vitepress/dist/playground/')

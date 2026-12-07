#!/usr/bin/env node
/**
 * Diagnostic script to verify liquid-glass-uni setup in a uni-app or pure Vue 3 Web project.
 * Usage: node scripts/check-setup.mjs [project-dir]
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'

const targetDir = resolve(process.argv[2] || process.cwd())
const pkgPath = join(targetDir, 'package.json')

const results = []
const pass = (msg) => results.push({ level: 'PASS', msg })
const warn = (msg) => results.push({ level: 'WARN', msg })
const fail = (msg) => results.push({ level: 'FAIL', msg })

if (!existsSync(pkgPath)) {
  console.error(`[FAIL] No package.json found at ${targetDir}`)
  process.exit(1)
}

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
const deps = { ...pkg.dependencies, ...pkg.devDependencies }

const isUniApp = Boolean(
  deps['@dcloudio/uni-app'] ||
    deps['@dcloudio/vite-plugin-uni'] ||
    existsSync(join(targetDir, 'src/manifest.json')) ||
    existsSync(join(targetDir, 'manifest.json')),
)

console.log(`\nLiquid Glass Uni — Setup Audit (${targetDir})`)
console.log(`Detected project mode: ${isUniApp ? 'uni-app (Vue 3)' : 'Pure Vue 3 Web'}\n`)

// 1. Check liquid-glass-uni dependency
if (deps['liquid-glass-uni']) {
  pass(`liquid-glass-uni is installed (${deps['liquid-glass-uni']})`)
} else {
  fail('liquid-glass-uni is not listed in dependencies. Run: pnpm add liquid-glass-uni')
}

// 2. Check Vue version >= 3.3
const vueRange = deps.vue
if (!vueRange) {
  warn('vue is not explicitly listed in package.json (ensure Vue >= 3.3 is provided by host)')
} else {
  const match = /(\d+)\.(\d+)/.exec(vueRange)
  if (match && (Number(match[1]) < 3 || (Number(match[1]) === 3 && Number(match[2]) < 3))) {
    fail(`Vue ${vueRange} detected. liquid-glass-uni requires Vue >= 3.3 (for defineOptions).`)
  } else {
    pass(`Vue version compatible (${vueRange})`)
  }
}

// 3. Check vite.config.*
const viteConfigFile = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs']
  .map((f) => join(targetDir, f))
  .find((p) => existsSync(p))

if (isUniApp) {
  if (!viteConfigFile) {
    warn('No vite.config.{ts,js,mjs} found. If using Vite CLI, add optimizeDeps.exclude: ["liquid-glass-uni"].')
  } else {
    const content = readFileSync(viteConfigFile, 'utf8')
    if (content.includes('liquid-glass-uni') && content.includes('exclude')) {
      pass('vite.config excludes liquid-glass-uni from optimizeDeps')
    } else {
      fail('vite.config is missing `optimizeDeps: { exclude: ["liquid-glass-uni"] }` required for uni-app #ifdef processing.')
    }
  }
}

// 4. Scan src/ files for entrypoint usage & hooks
const srcDir = existsSync(join(targetDir, 'src')) ? join(targetDir, 'src') : targetDir
const codeFiles = []
function walk(dir, depth = 0) {
  if (depth > 5) return
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'cache' || (name.startsWith('.') && name !== '.vitepress')) continue
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walk(full, depth + 1)
    else if (/\.(vue|ts|js|tsx|jsx)$/.test(name)) codeFiles.push(full)
  }
}
walk(srcDir)

let combined = ''
for (const file of codeFiles) {
  combined += '\n' + readFileSync(file, 'utf8')
}

if (isUniApp) {
  if (/from\s+['"]liquid-glass-uni\/web['"]/.test(combined)) {
    warn('Found imports from "liquid-glass-uni/web" in a uni-app project. Use "liquid-glass-uni" for multi-platform support.')
  } else {
    pass('Using uni-app multi-platform entrypoint ("liquid-glass-uni")')
  }

  if (combined.includes('useGlassBackdrop')) {
    pass('WeChat backdrop registration (useGlassBackdrop) detected')
  } else {
    warn('No useGlassBackdrop() call found. WeChat Mini Program pages need useGlassBackdrop() + .lg-paint for background refraction.')
  }

  if (combined.includes('useGlassAndroidBack')) {
    pass('Android hardware back hook (useGlassAndroidBack) detected')
  } else {
    warn('No useGlassAndroidBack() call found. Call it on App pages with dialogs/menus/popovers.')
  }

  if (combined.includes('GlassStyles')) {
    pass('<GlassStyles /> host detected')
  } else {
    warn('<GlassStyles /> not found. Mount <GlassStyles /> once per page for H5/WebGL styles.')
  }

  // Check wxcomponents/glass-tabs
  const wxTabsJson = join(targetDir, 'src/wxcomponents/glass-tabs/index.json')
  if (existsSync(wxTabsJson)) {
    pass('WeChat native wxcomponents/glass-tabs is present')
  } else {
    warn('src/wxcomponents/glass-tabs not found (optional: copy from node_modules/liquid-glass-uni/wxcomponents/glass-tabs for WebGL2 GlassTabs on WeChat).')
  }
} else {
  if (/from\s+['"]liquid-glass-uni['"]/.test(combined)) {
    fail('Found imports from "liquid-glass-uni" in a pure Vue 3 Web project. Switch to "liquid-glass-uni/web"!')
  } else if (/from\s+['"]liquid-glass-uni\/web['"]/.test(combined)) {
    pass('Using pure Vue 3 Web entrypoint ("liquid-glass-uni/web")')
  }

  if (combined.includes('liquid-glass-uni/web/style.css') || combined.includes('liquid-glass-uni/style.css')) {
    pass('Web stylesheet import detected')
  } else {
    fail('Missing CSS import: add `import "liquid-glass-uni/web/style.css"` in main.ts')
  }
}

let failures = 0
for (const r of results) {
  if (r.level === 'FAIL') failures++
  console.log(`[${r.level}] ${r.msg}`)
}
console.log('')
process.exit(failures > 0 ? 1 : 0)

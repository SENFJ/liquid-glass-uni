import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
  statSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { stripUniDirectives, transformUniSfcForWeb } from './uni-web-transform.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(__dirname, '..')
const srcDir = resolve(pkgRoot, 'src')
const stageDir = resolve(pkgRoot, '.web-typecheck')
const emitDts = process.argv.includes('--emit-dts')
const dtsOutDir = resolve(pkgRoot, 'dist/web/types')

const EXCLUDED_MP_ONLY = new Set([
  'GlassControlNative.vue',
  'GlassMaterialNative.vue',
  'GlassSlideNative.vue',
])

function extractGlassComponentNames(indexSource) {
  const names = []
  const re = /^export\s+\{\s*default\s+as\s+(Glass[A-Za-z0-9_]+)\s*\}\s+from\s+['"][^'"]+\.vue['"]/gm
  let match
  while ((match = re.exec(indexSource)) !== null) {
    names.push(match[1])
  }
  return Array.from(new Set(names)).sort()
}

function generateGlobalDts(componentNames) {
  const entries = componentNames
    .map((name) => `    ${name}: typeof LiquidGlass.${name}`)
    .join('\n')
  return `// Auto-generated Volar global component declarations for liquid-glass-uni.
// Add "liquid-glass-uni/global" to tsconfig.json "compilerOptions.types" (or use \`/// <reference types="liquid-glass-uni/global" />\`)
// to enable IDE autocomplete & template typechecking for easycom / unplugin-vue-components.
import type * as LiquidGlass from './index'

declare module 'vue' {
  export interface GlobalComponents {
${entries}
  }
}

export {}
`
}

function copyTransformed(from, to) {
  mkdirSync(to, { recursive: true })
  for (const name of readdirSync(from)) {
    const srcPath = join(from, name)
    const dstPath = join(to, name)
    if (statSync(srcPath).isDirectory()) {
      copyTransformed(srcPath, dstPath)
      continue
    }
    if (EXCLUDED_MP_ONLY.has(name)) continue
    const raw = readFileSync(srcPath, 'utf8')
    if (name.endsWith('.vue')) {
      writeFileSync(dstPath, transformUniSfcForWeb(raw), 'utf8')
    } else if (
      name.endsWith('.ts') ||
      name.endsWith('.js') ||
      name.endsWith('.css') ||
      name.endsWith('.wxss')
    ) {
      writeFileSync(dstPath, stripUniDirectives(raw, ['H5']), 'utf8')
    } else {
      writeFileSync(dstPath, raw, 'utf8')
    }
  }
}

try {
  if (existsSync(stageDir)) rmSync(stageDir, { recursive: true, force: true })
  copyTransformed(srcDir, join(stageDir, 'src'))

  const tsconfigPath = join(stageDir, 'tsconfig.json')
  writeFileSync(
    tsconfigPath,
    JSON.stringify(
      {
        extends: resolve(pkgRoot, '../../tsconfig.base.json'),
        compilerOptions: {
          types: ['@dcloudio/types'],
          noImplicitAny: false,
          noEmit: !emitDts,
          declaration: emitDts,
          emitDeclarationOnly: emitDts,
          outDir: emitDts ? dtsOutDir : undefined,
        },
        include: ['src/**/*.ts', 'src/**/*.vue'],
      },
      null,
      2,
    ),
    'utf8',
  )

  const vueTscBin = resolve(pkgRoot, 'node_modules/.bin/vue-tsc')
  execFileSync(vueTscBin, ['-p', tsconfigPath], { stdio: 'inherit', cwd: pkgRoot })

  if (emitDts) {
    // Strip side-effect CSS imports from emitted .d.ts so strict TS consumers without vite/client never hit TS2307
    const emittedIndexDts = resolve(dtsOutDir, 'index.d.ts')
    if (existsSync(emittedIndexDts)) {
      const cleaned = readFileSync(emittedIndexDts, 'utf8').replace(
        /^import\s+['"][^'"]+\.css['"];?\r?\n/gm,
        '',
      )
      writeFileSync(emittedIndexDts, cleaned, 'utf8')
    }

    writeFileSync(resolve(pkgRoot, 'dist/web/index.d.ts'), `export * from './types/index'\n`, 'utf8')
    writeFileSync(
      resolve(pkgRoot, 'dist/web/resolver.d.ts'),
      `export * from './types/resolver'\n`,
      'utf8',
    )

    const indexSrc = readFileSync(resolve(srcDir, 'index.ts'), 'utf8')
    const componentNames = extractGlassComponentNames(indexSrc)
    writeFileSync(resolve(pkgRoot, 'dist/web/global.d.ts'), generateGlobalDts(componentNames), 'utf8')

    console.log(
      `[liquid-glass-uni] Emitted clean Web .d.ts + Volar global.d.ts (${componentNames.length} Glass* components) -> dist/web/`,
    )
  } else {
    console.log('[liquid-glass-uni] Web TypeScript check passed with 0 errors.')
  }
} finally {
  if (existsSync(stageDir)) rmSync(stageDir, { recursive: true, force: true })
}

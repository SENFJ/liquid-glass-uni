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
    } else if (name.endsWith('.ts') || name.endsWith('.js') || name.endsWith('.css') || name.endsWith('.wxss')) {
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
    writeFileSync(resolve(pkgRoot, 'dist/web/index.d.ts'), `export * from './types/index'\n`, 'utf8')
    console.log('[liquid-glass-uni] Emitted clean Web .d.ts declarations -> dist/web/types/')
  } else {
    console.log('[liquid-glass-uni] Web TypeScript check passed with 0 errors.')
  }
} finally {
  if (existsSync(stageDir)) rmSync(stageDir, { recursive: true, force: true })
}

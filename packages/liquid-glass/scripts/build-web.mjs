import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { uniToWebVitePlugin } from './uni-web-transform.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(__dirname, '..')
const srcDir = resolve(pkgRoot, 'src')
const outDir = resolve(pkgRoot, 'dist/web')

if (existsSync(outDir)) {
  rmSync(outDir, { recursive: true, force: true })
}
mkdirSync(outDir, { recursive: true })

await build({
  root: pkgRoot,
  configFile: false,
  logLevel: 'info',
  plugins: [uniToWebVitePlugin(srcDir), vue()],
  build: {
    outDir,
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: true,
    lib: {
      entry: resolve(srcDir, 'index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css'
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})

// Re-export exact TypeScript types from the shared source entrypoint
writeFileSync(
  resolve(outDir, 'index.d.ts'),
  `export * from '../../src/index'\n`,
  'utf8',
)

console.log('[liquid-glass-uni] Built pure Vue 3 Web bundle -> dist/web/')

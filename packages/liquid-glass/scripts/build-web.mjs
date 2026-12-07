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
const enableSourcemap = process.env.LIQUID_GLASS_SOURCEMAP === 'true'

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
    sourcemap: enableSourcemap,
    lib: {
      entry: {
        index: resolve(srcDir, 'index.ts'),
        resolver: resolve(srcDir, 'resolver.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        format: 'es',
        preserveModules: true,
        preserveModulesRoot: srcDir,
        entryFileNames: '[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css'
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})

writeFileSync(resolve(outDir, 'index.d.ts'), `export * from './types/index'\n`, 'utf8')
writeFileSync(resolve(outDir, 'resolver.d.ts'), `export * from './types/resolver'\n`, 'utf8')

console.log(
  `[liquid-glass-uni] Built tree-shakeable pure Vue 3 Web modules -> dist/web/ (sourcemap: ${enableSourcemap ? 'on' : 'off'})`,
)

#!/usr/bin/env node
/**
 * liquid-glass-uni CLI
 * Commands:
 *   liquid-glass-uni init [--dir <path>] [--no-wx-tabs] [--dry-run]
 *   liquid-glass-uni doctor [--dir <path>]
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(__dirname, '..')
const pkgMeta = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'))

const args = process.argv.slice(2)
const cmd = args.find((a) => !a.startsWith('-')) || 'help'
const dryRun = args.includes('--dry-run')
const skipWxTabs = args.includes('--no-wx-tabs')
const dirFlagIndex = args.indexOf('--dir')
const targetDir = resolve(
  dirFlagIndex >= 0 && args[dirFlagIndex + 1]
    ? args[dirFlagIndex + 1]
    : args.find((a, i) => i > 0 && !a.startsWith('-') && i !== dirFlagIndex + 1) || process.cwd(),
)

function printHelp() {
  console.log(`
liquid-glass-uni v${pkgMeta.version}

Usage:
  npx liquid-glass-uni init [--dir <path>] [--no-wx-tabs] [--dry-run]
      Auto-configure a uni-app (Vue 3) or pure Vue 3 Web project.

  npx liquid-glass-uni doctor [--dir <path>]
      Audit project setup for uni-app / WeChat Mini Program / Vue 3 Web compatibility.

  npx liquid-glass-uni --version | --help
`)
}

if (args.includes('-v') || args.includes('--version')) {
  console.log(pkgMeta.version)
  process.exit(0)
}

if (cmd === 'help' || args.includes('-h') || args.includes('--help')) {
  printHelp()
  process.exit(0)
}

function detectProject(dir) {
  const pkgPath = join(dir, 'package.json')
  if (!existsSync(pkgPath)) {
    console.error(`[FAIL] 未找到 package.json：${dir}`)
    process.exit(1)
  }
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const isUniApp = Boolean(
    deps['@dcloudio/uni-app'] ||
      deps['@dcloudio/vite-plugin-uni'] ||
      existsSync(join(dir, 'src/manifest.json')) ||
      existsSync(join(dir, 'manifest.json')),
  )
  return { pkg, deps, isUniApp }
}

function runDoctor(dir) {
  const { deps, isUniApp } = detectProject(dir)
  const results = []
  const pass = (msg) => results.push({ level: 'PASS', msg })
  const warn = (msg) => results.push({ level: 'WARN', msg })
  const fail = (msg) => results.push({ level: 'FAIL', msg })

  console.log(`\nLiquid Glass Uni — 项目配置诊断 (${dir})`)
  console.log(`检测模式：${isUniApp ? 'uni-app (Vue 3)' : '纯 Vue 3 Web'}\n`)

  if (deps['liquid-glass-uni']) pass(`已安装 liquid-glass-uni (${deps['liquid-glass-uni']})`)
  else fail('未安装 liquid-glass-uni，请先执行：pnpm add liquid-glass-uni')

  const vueRange = deps.vue
  if (!vueRange) {
    warn('package.json 未显式声明 vue（请确保宿主环境 Vue >= 3.3）')
  } else {
    const m = /(\d+)\.(\d+)/.exec(vueRange)
    if (m && (Number(m[1]) < 3 || (Number(m[1]) === 3 && Number(m[2]) < 3))) {
      fail(`检测到 Vue ${vueRange}，liquid-glass-uni 需要 Vue >= 3.3（使用 defineOptions）`)
    } else {
      pass(`Vue 版本兼容 (${vueRange})`)
    }
  }

  const viteConfig = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs']
    .map((f) => join(dir, f))
    .find((p) => existsSync(p))

  if (isUniApp) {
    if (!viteConfig) {
      warn('未找到 vite.config.{ts,js,mjs}，如使用 Vite CLI 请配置 optimizeDeps.exclude: ["liquid-glass-uni"]')
    } else {
      const content = readFileSync(viteConfig, 'utf8')
      if (content.includes('liquid-glass-uni') && content.includes('exclude')) {
        pass('vite.config 已配置 optimizeDeps.exclude 排除预构建')
      } else {
        fail('vite.config 缺少 optimizeDeps.exclude: ["liquid-glass-uni"]，可运行 npx liquid-glass-uni init 自动补齐')
      }
    }
  }

  const srcDir = existsSync(join(dir, 'src')) ? join(dir, 'src') : dir
  let combined = ''
  function walk(cur, depth = 0) {
    if (depth > 5) return
    for (const name of readdirSync(cur)) {
      if (
        name === 'node_modules' ||
        name === 'dist' ||
        name === 'cache' ||
        (name.startsWith('.') && name !== '.vitepress')
      ) {
        continue
      }
      const full = join(cur, name)
      const st = statSync(full)
      if (st.isDirectory()) walk(full, depth + 1)
      else if (/\.(vue|ts|js|tsx|jsx)$/.test(name)) combined += '\n' + readFileSync(full, 'utf8')
    }
  }
  walk(srcDir)

  if (isUniApp) {
    if (/from\s+['"]liquid-glass-uni\/web['"]/.test(combined)) {
      warn('uni-app 项目中检测到从 "liquid-glass-uni/web" 导入，跨端请统一从 "liquid-glass-uni" 导入')
    } else {
      pass('已使用 uni-app 多端入口 ("liquid-glass-uni")')
    }
    if (combined.includes('useGlassBackdrop')) pass('已检测到微信小程序背景折射注册 useGlassBackdrop()')
    else warn('未检测到 useGlassBackdrop()（微信小程序需在页面调用并标记 .lg-paint）')

    if (combined.includes('useGlassAndroidBack')) pass('已检测到 Android 返回键浮层接管 useGlassAndroidBack()')
    else warn('未检测到 useGlassAndroidBack()（App 端含弹窗/浮层页面建议调用）')

    if (combined.includes('GlassStyles')) pass('已挂载 <GlassStyles />')
    else warn('未检测到 <GlassStyles />，请在页面中挂载一次')

    if (existsSync(join(dir, 'src/wxcomponents/glass-tabs/index.json'))) {
      pass('已配置微信小程序原生 wxcomponents/glass-tabs')
    } else {
      warn('未发现 src/wxcomponents/glass-tabs（运行 npx liquid-glass-uni init 可一键拷贝）')
    }
  } else {
    if (/from\s+['"]liquid-glass-uni['"]/.test(combined)) {
      fail('纯 Vue 3 Web 项目不可从 "liquid-glass-uni" 导入，请改为 "liquid-glass-uni/web"')
    } else if (/from\s+['"]liquid-glass-uni\/web['"]/.test(combined)) {
      pass('已使用纯 Vue 3 Web 入口 ("liquid-glass-uni/web")')
    }
    if (combined.includes('liquid-glass-uni/web/style.css') || combined.includes('liquid-glass-uni/style.css')) {
      pass('已引入 Web 样式表 (liquid-glass-uni/web/style.css)')
    } else {
      fail('缺少样式引入：请在 main.ts 添加 import "liquid-glass-uni/web/style.css"')
    }
  }

  let failures = 0
  for (const r of results) {
    if (r.level === 'FAIL') failures++
    console.log(`[${r.level}] ${r.msg}`)
  }
  console.log('')
  process.exit(failures > 0 ? 1 : 0)
}

function runInit(dir) {
  const { isUniApp } = detectProject(dir)
  console.log(`\nLiquid Glass Uni — 一键初始化 (${dir})`)
  console.log(`目标模式：${isUniApp ? 'uni-app (Vue 3)' : '纯 Vue 3 Web'}${dryRun ? ' [DRY RUN]' : ''}\n`)

  if (isUniApp) {
    // 1. Patch vite.config.{ts,js,mjs}
    const viteConfig = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs']
      .map((f) => join(dir, f))
      .find((p) => existsSync(p))

    if (viteConfig) {
      const content = readFileSync(viteConfig, 'utf8')
      if (content.includes('liquid-glass-uni') && content.includes('exclude')) {
        console.log(`[SKIP] ${viteConfig} 已包含 optimizeDeps.exclude 配置`)
      } else if (/defineConfig\s*\(\s*\{/.test(content)) {
        const patched = content.replace(
          /defineConfig\s*\(\s*\{/,
          `defineConfig({\n  optimizeDeps: {\n    exclude: ['liquid-glass-uni'],\n  },\n  ssr: {\n    noExternal: ['liquid-glass-uni'],\n  },`,
        )
        if (dryRun) {
          console.log(`[DRY] 将向 ${viteConfig} 注入 optimizeDeps.exclude 与 ssr.noExternal`)
        } else {
          writeFileSync(viteConfig, patched, 'utf8')
          console.log(`[DONE] 已更新 ${viteConfig}（添加 optimizeDeps.exclude 与 ssr.noExternal）`)
        }
      } else {
        console.log(
          `[INFO] 未能自动解析 ${viteConfig}，请手动添加：\n  optimizeDeps: { exclude: ['liquid-glass-uni'] },\n  ssr: { noExternal: ['liquid-glass-uni'] },`,
        )
      }
    } else {
      console.log('[WARN] 未找到 vite.config.ts，如使用 Vite CLI 请手动添加 optimizeDeps.exclude: ["liquid-glass-uni"]')
    }

    // 2. Copy wxcomponents/glass-tabs
    if (!skipWxTabs) {
      const srcWxTabs = join(pkgRoot, 'wxcomponents/glass-tabs')
      const dstWxTabs = join(dir, 'src/wxcomponents/glass-tabs')
      if (existsSync(srcWxTabs)) {
        if (dryRun) {
          console.log(`[DRY] 将复制 wxcomponents/glass-tabs -> ${dstWxTabs}`)
        } else {
          mkdirSync(dirname(dstWxTabs), { recursive: true })
          cpSync(srcWxTabs, dstWxTabs, { recursive: true })
          console.log(`[DONE] 已复制微信小程序原生玻璃标签组件 -> ${dstWxTabs}`)
        }
      }
    }

    console.log(`
下一步建议：
  1. 在需要使用 <glass-tabs> 的页面（src/pages.json 对应 page.style）加入：
     "usingComponents": { "glass-tabs": "/wxcomponents/glass-tabs/index" }
  2. 在页面中挂载 <GlassStyles />、<GlassSweepHost />、<GlassToaster />，并调用：
     useGlassAndroidBack()
     useGlassBackdrop()
  3. 运行 npx liquid-glass-uni doctor 验证配置。
`)
  } else {
    // Pure Vue 3 Web mode: check src/main.{ts,js}
    const mainFile = ['src/main.ts', 'src/main.js']
      .map((f) => join(dir, f))
      .find((p) => existsSync(p))

    if (mainFile) {
      const content = readFileSync(mainFile, 'utf8')
      if (content.includes('liquid-glass-uni/web/style.css') || content.includes('liquid-glass-uni/style.css')) {
        console.log(`[SKIP] ${mainFile} 已引入 liquid-glass-uni 样式表`)
      } else {
        const patched = `import 'liquid-glass-uni/web/style.css'\n${content}`
        if (dryRun) {
          console.log(`[DRY] 将在 ${mainFile} 顶部插入 import 'liquid-glass-uni/web/style.css'`)
        } else {
          writeFileSync(mainFile, patched, 'utf8')
          console.log(`[DONE] 已在 ${mainFile} 顶部引入 liquid-glass-uni/web/style.css`)
        }
      }
    } else {
      console.log("[INFO] 请在入口文件手动添加：import 'liquid-glass-uni/web/style.css'")
    }

    console.log(`
下一步建议：
  1. 组件与 API 请统一从 'liquid-glass-uni/web' 导入。
  2. 在根组件挂载 <GlassStyles /> 与 <GlassToaster />。
  3. 运行 npx liquid-glass-uni doctor 验证配置。
`)
  }
}

if (cmd === 'doctor') runDoctor(targetDir)
else if (cmd === 'init') runInit(targetDir)
else {
  console.error(`未知命令：${cmd}`)
  printHelp()
  process.exit(1)
}

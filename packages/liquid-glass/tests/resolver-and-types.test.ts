import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LIQUID_GLASS_COMPONENTS, LIQUID_GLASS_COMPONENT_ALIASES, LiquidGlassResolver } from '../src/resolver'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(__dirname, '..')
const srcIndexPath = resolve(pkgRoot, 'src/index.ts')
const distWebDir = resolve(pkgRoot, 'dist/web')

function walkFiles(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }
  return out
}

describe('LiquidGlassResolver & Volar global.d.ts', () => {
  it('stays 100% in sync with all Vue component exports in src/index.ts', () => {
    const src = readFileSync(srcIndexPath, 'utf8')
    const exportedVueComponents = [
      ...src.matchAll(/^export\s+\{\s*default\s+as\s+([A-Za-z0-9_]+)\s*\}\s+from\s+['"][^'"]+\.vue['"]/gm),
    ].map((m) => m[1])

    const glassExports = Array.from(
      new Set(exportedVueComponents.filter((n) => n.startsWith('Glass'))),
    ).sort()
    const aliasExports = Array.from(
      new Set(exportedVueComponents.filter((n) => !n.startsWith('Glass'))),
    ).sort()

    expect([...LIQUID_GLASS_COMPONENTS].sort()).toEqual(glassExports)
    expect([...LIQUID_GLASS_COMPONENT_ALIASES].sort()).toEqual(aliasExports)
  })

  it('resolves Web components with optional stylesheet sideEffects by default', () => {
    const resolver = LiquidGlassResolver()
    expect(resolver.type).toBe('component')

    expect(resolver.resolve('GlassButton')).toEqual({
      name: 'GlassButton',
      from: 'liquid-glass-uni/web',
      sideEffects: 'liquid-glass-uni/web/style.css',
    })
    expect(resolver.resolve('GlassMenuCheckboxItem')).toEqual({
      name: 'GlassMenuCheckboxItem',
      from: 'liquid-glass-uni/web',
      sideEffects: 'liquid-glass-uni/web/style.css',
    })

    // Non-prefixed aliases are opt-in to avoid colliding with other libraries
    expect(resolver.resolve('Switch')).toBeUndefined()
    expect(resolver.resolve('GlassNotARealComponent')).toBeUndefined()
    expect(resolver.resolve('ElButton')).toBeUndefined()
  })

  it('supports target="uni", importStyle=false, aliases=true, and exclude', () => {
    const webNoStyle = LiquidGlassResolver({ importStyle: false, aliases: true, exclude: ['GlassToast'] })
    expect(webNoStyle.resolve('GlassButton')).toEqual({
      name: 'GlassButton',
      from: 'liquid-glass-uni/web',
    })
    expect(webNoStyle.resolve('Switch')).toEqual({
      name: 'Switch',
      from: 'liquid-glass-uni/web',
    })
    expect(webNoStyle.resolve('GlassToast')).toBeUndefined()

    const uniResolver = LiquidGlassResolver({ target: 'uni' })
    expect(uniResolver.resolve('GlassTabs')).toEqual({
      name: 'GlassTabs',
      from: 'liquid-glass-uni',
    })
  })

  it('emits clean Volar global.d.ts, resolver artifacts, and zero .map bloat in dist/web', () => {
    if (!existsSync(distWebDir)) return

    const globalDtsPath = resolve(distWebDir, 'global.d.ts')
    expect(existsSync(globalDtsPath)).toBe(true)
    const globalDts = readFileSync(globalDtsPath, 'utf8')
    expect(globalDts).toContain("declare module 'vue'")
    expect(globalDts).toContain('export interface GlobalComponents')
    for (const name of LIQUID_GLASS_COMPONENTS) {
      expect(globalDts).toContain(`${name}: typeof LiquidGlass.${name}`)
    }

    expect(existsSync(resolve(distWebDir, 'resolver.js'))).toBe(true)
    expect(existsSync(resolve(distWebDir, 'resolver.d.ts'))).toBe(true)

    const emittedIndexDts = readFileSync(resolve(distWebDir, 'types/index.d.ts'), 'utf8')
    expect(emittedIndexDts).not.toMatch(/import\s+['"][^'"]+\.css['"]/)

    const mapFiles = walkFiles(distWebDir).filter((f) => f.endsWith('.map'))
    expect(mapFiles).toEqual([])
  })
})

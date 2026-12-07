import { describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { GlassPopover } from '../src/index'

const __dirname = dirname(fileURLToPath(import.meta.url))
const cliPath = resolve(__dirname, '../bin/liquid-glass-uni.mjs')
const repoRoot = resolve(__dirname, '../../..')

describe('CLI & Popover DX enhancements', () => {
  it('runs doctor successfully on uni-app playground and pure Web docs', () => {
    const outPlayground = execFileSync('node', [cliPath, 'doctor', '--dir', resolve(repoRoot, 'playground')], {
      encoding: 'utf8',
    })
    expect(outPlayground).toContain('uni-app (Vue 3)')
    expect(outPlayground).toContain('[PASS]')

    const outDocs = execFileSync('node', [cliPath, 'doctor', '--dir', resolve(repoRoot, 'docs')], {
      encoding: 'utf8',
    })
    expect(outDocs).toContain('纯 Vue 3 Web')
    expect(outDocs).toContain('[PASS]')
  })

  it('supports dry-run init without modifying files', () => {
    const out = execFileSync('node', [cliPath, 'init', '--dry-run', '--dir', resolve(repoRoot, 'playground')], {
      encoding: 'utf8',
    })
    expect(out).toContain('[DRY RUN]')
    expect(out).toContain('wxcomponents/glass-tabs')
  })

  it('renders GlassPopover shortcut title & description props', async () => {
    const App = defineComponent({
      setup() {
        return () =>
          h(GlassPopover, {
            label: '帮助',
            title: '快捷标题',
            description: '快捷描述内容',
            defaultOpen: true,
          })
      },
    })
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()
    expect(el.textContent).toContain('帮助')
    expect(el.textContent).toContain('快捷标题')
    expect(el.textContent).toContain('快捷描述内容')
    app.unmount()
    el.remove()
  })
})

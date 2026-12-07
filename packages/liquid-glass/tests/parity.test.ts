import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import {
  GlassButton,
  GlassDialog,
  GlassInput,
  GlassLens,
  GlassMenu,
  GlassMenuCheckboxItem,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassSearch,
  GlassToaster,
  Icon,
  PALETTES,
  SPRINGS,
  SWEEP,
  SWEEP_CSS,
  TEMPO_CSS,
  WaveRenderer,
  createGlassToaster,
  lightGlass,
  pullPage,
  warmSweep,
} from '../src/index'

describe('upstream parity components, props, and exports', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('supports GlassButton xl size, icon, custom radius, and GlassSwap label transitions', async () => {
    const label = ref('保存更改')
    const App = defineComponent({
      setup() {
        return () =>
          h(GlassButton, {
            label: label.value,
            size: 'xl',
            icon: 'arrow-right',
            radius: 12,
          })
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const btn = el.querySelector('.lg-button') as HTMLButtonElement
    expect(btn.classList.contains('lg-button--xl')).toBe(true)
    expect(btn.style.borderRadius).toBe('12px')
    expect(el.querySelector('.lg-icon')).toBeTruthy()
    expect(el.querySelector('.lg-swap')).toBeTruthy()

    label.value = '已保存 ✓'
    await nextTick()
    expect(el.querySelector('.lg-swap__run--new')).toBeTruthy()
    expect(btn.getAttribute('aria-label')).toBe('已保存 ✓')

    app.unmount()

    // Round icon button & light-tinted white button auto-contrast
    const el2 = document.createElement('div')
    document.body.appendChild(el2)
    const app2 = createApp(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(GlassButton, { material: 'tinted', color: '#ffffff', label: '分享' }),
              h(GlassButton, { round: true, 'aria-label': '添加' }, () => '+'),
            ])
        },
      }),
    )
    app2.mount(el2)
    await nextTick()
    expect(el2.querySelector('.lg-button--light-tint')).toBeTruthy()
    const roundBtn = el2.querySelector('.lg-button--round') as HTMLButtonElement
    expect(roundBtn).toBeTruthy()
    expect(roundBtn.getAttribute('aria-label')).toBe('添加')
    app2.unmount()
  })

  it('supports frosted GlassInput start and end affixes', async () => {
    const App = defineComponent({
      setup() {
        return () =>
          h(GlassInput, {
            label: '站点域名',
            start: 'https://',
            end: '.dev',
            placeholder: 'liquid-glass',
          })
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const affixes = Array.from(el.querySelectorAll('.lg-field__affix')).map((n) => n.textContent)
    expect(affixes).toEqual(['https://', '.dev'])
    app.unmount()
  })

  it('supports GlassDialog alert and destructive variants', async () => {
    const open = ref(true)
    const App = defineComponent({
      setup() {
        return () =>
          h(GlassDialog, {
            modelValue: open.value,
            'onUpdate:modelValue': (v: boolean) => (open.value = v),
            title: '永久删除项目',
            description: '此操作不可撤销',
            alert: true,
            destructive: true,
            confirmLabel: '确认删除',
          })
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const dialog = document.body.querySelector('[role="alertdialog"]')
    expect(dialog).toBeTruthy()
    const confirmBtn = document.body.querySelector('.lg-button--tinted') as HTMLButtonElement | null
    expect(confirmBtn?.textContent).toContain('确认删除')
    expect(confirmBtn?.style.getPropertyValue('--glass-color')).toBe('#dc2626')

    // Alert dialog must ignore scrim outside clicks
    ;(document.body.querySelector('.lg-dialog__scrim') as HTMLElement)?.click()
    await nextTick()
    expect(open.value).toBe(true)

    app.unmount()
  })

  it('supports composable GlassMenu checkboxes, radio groups, and destructive items', async () => {
    const showGrid = ref(true)
    const quality = ref('high')
    const deleted = ref(false)

    const App = defineComponent({
      setup() {
        return () =>
          h(
            GlassMenu,
            { label: '文档菜单', defaultOpen: true },
            {
              default: () => [
                h(GlassMenuGroup, null, () => [
                  h(GlassMenuLabel, { text: '视图' }),
                  h(GlassMenuCheckboxItem, {
                    modelValue: showGrid.value,
                    'onUpdate:modelValue': (v: boolean) => (showGrid.value = v),
                    value: 'grid',
                    label: '显示网格',
                  }),
                ]),
                h(GlassMenuSeparator),
                h(
                  GlassMenuRadioGroup,
                  {
                    modelValue: quality.value,
                    'onUpdate:modelValue': (v: string) => (quality.value = v),
                    label: '质量',
                  },
                  () => [
                    h(GlassMenuRadioItem, { value: 'high', label: '高精' }),
                    h(GlassMenuRadioItem, { value: 'eco', label: '节能' }),
                  ],
                ),
                h(GlassMenuSeparator),
                h(GlassMenuItem, {
                  value: 'del',
                  label: '删除文件',
                  destructive: true,
                  onSelect: () => (deleted.value = true),
                }),
              ],
            },
          )
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const checkbox = el.querySelector('[role="menuitemcheckbox"]') as HTMLButtonElement
    expect(checkbox).toBeTruthy()
    checkbox.click()
    await nextTick()
    expect(showGrid.value).toBe(false)

    const radios = el.querySelectorAll('[role="menuitemradio"]')
    ;(radios[1] as HTMLButtonElement).click()
    await nextTick()
    expect(quality.value).toBe('eco')

    const destructiveRow = el.querySelector('.lg-menu-row--destructive') as HTMLButtonElement
    expect(destructiveRow).toBeTruthy()
    destructiveRow.click()
    await nextTick()
    expect(deleted.value).toBe(true)

    app.unmount()
  })

  it('mounts GlassLens, GlassSearch(arrive/tempo), and GlassToaster expanded bar cleanly', async () => {
    const toaster = createGlassToaster()
    toaster.show('第一条通知')
    toaster.success('第二条通知')

    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h('div', { role: 'radiogroup', 'data-glass-host': '' }, [h(GlassLens, { value: 'yearly' })]),
            h(GlassSearch, {
              label: '命令面板',
              arrive: true,
              tempo: 'quick',
              layers: [{ value: 'all', label: '全部', items: [{ value: 'a', label: '演示' }] }],
            }),
            h(GlassToaster, {
              toaster,
              expanded: true,
              title: '系统通知',
              labels: { less: '收起', clear: '清空' },
            }),
          ])
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const search = el.querySelector('.lg-search')
    expect(search?.classList.contains('lg-search--arrive')).toBe(true)
    expect(search?.classList.contains('lg-search--quick')).toBe(true)

    const bar = el.querySelector('.lg-toaster__bar')
    expect(bar?.textContent).toContain('系统通知')
    expect(bar?.textContent).toContain('收起')
    expect(bar?.textContent).toContain('清空')

    app.unmount()
  })

  it('re-exports upstream physics, palette, icon, and sweep helpers', () => {
    expect(Icon).toBeTruthy()
    expect(SPRINGS).toBeTruthy()
    expect(typeof TEMPO_CSS).toBe('string')
    expect(PALETTES).toBeTruthy()
    expect(SWEEP).toBeTruthy()
    expect(typeof SWEEP_CSS).toBe('string')
    expect(typeof lightGlass).toBe('function')
    expect(typeof warmSweep).toBe('function')
    expect(typeof pullPage).toBe('function')
    expect(typeof WaveRenderer).toBe('function')
  })
})

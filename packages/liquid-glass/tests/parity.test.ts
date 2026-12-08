import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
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
  GlassToast,
  GlassToastAction,
  GlassToastDescription,
  GlassToastTitle,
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
import { surfaceColorOf } from '../src/render/engine'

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
    expect(el.querySelector('.lg-field__shell')?.classList.contains('lg-field--no-shadow')).toBe(false)
    app.unmount()
  })

  it('toggles bottom shadow via shadow prop on GlassInput and GlassSearch', async () => {
    const shadow = ref(true)
    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(GlassInput, { label: '邮箱', shadow: shadow.value }),
            h(GlassSearch, {
              label: '全局搜索',
              shadow: shadow.value,
              layers: [{ value: 'all', label: '全部', items: [{ value: 'a', label: '演示' }] }],
            }),
          ])
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    const shell = el.querySelector('.lg-field__shell')
    const box = el.querySelector('.lg-search__box')
    expect(shell?.classList.contains('lg-field--no-shadow')).toBe(false)
    expect(box?.classList.contains('lg-search__box--no-shadow')).toBe(false)

    shadow.value = false
    await nextTick()
    expect(shell?.classList.contains('lg-field--no-shadow')).toBe(true)
    expect(box?.classList.contains('lg-search__box--no-shadow')).toBe(true)

    shadow.value = true
    await nextTick()
    expect(shell?.classList.contains('lg-field--no-shadow')).toBe(false)
    expect(box?.classList.contains('lg-search__box--no-shadow')).toBe(false)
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
    expect(dialog?.hasAttribute('data-glass-skip')).toBe(true)
    const scrim = document.body.querySelector('.lg-dialog__scrim')
    expect(scrim?.hasAttribute('data-glass-skip')).toBe(true)
    const confirmBtn = document.body.querySelector(
      '.lg-dialog-close--destructive',
    ) as HTMLButtonElement | null
    expect(confirmBtn?.textContent).toContain('确认删除')
    expect(confirmBtn?.hasAttribute('data-glass-pick')).toBe(true)

    // Alert dialog must ignore scrim outside clicks
    ;(scrim as HTMLElement)?.click()
    await nextTick()
    expect(open.value).toBe(true)

    app.unmount()
  })

  it('supports nested GlassButtonGroup toolbars and floating GlassInputError pill', async () => {
    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(
              GlassButtonGroup,
              { label: '工具栏' },
              {
                default: () => [
                  h(
                    GlassButtonGroup,
                    { size: 'sm', material: 'clear' },
                    {
                      default: () =>
                        h(GlassButtonGroupItem, { label: '返回', reveal: '返回', icon: 'arrow-right' }),
                    },
                  ),
                  h(
                    GlassButtonGroup,
                    { size: 'sm', material: 'tinted' },
                    { default: () => h(GlassButtonGroupItem, { label: '保存' }) },
                  ),
                ],
              },
            ),
            h(GlassInput, { label: '邮箱', error: '格式无效', hideErrorAfter: 0 }),
          ])
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    expect(el.querySelectorAll('[role="toolbar"]')).toHaveLength(1)
    expect(el.querySelectorAll('[role="group"]')).toHaveLength(2)
    expect(el.querySelector('.lg-field-error__pill')?.textContent?.trim()).toBe('格式无效')
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe('格式无效')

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

    await nextTick()
    // GlassToaster teleports to <body> on H5/Web so it stacks above page chrome
    const bar = document.body.querySelector('.lg-toaster__bar')
    expect(bar?.textContent).toContain('系统通知')
    expect(bar?.textContent).toContain('收起')
    expect(bar?.textContent).toContain('清空')

    app.unmount()
  })

  it('derives data-front automatically for custom-slot GlassToast without explicit front prop', async () => {
    const toaster = createGlassToaster({ duration: 0 })
    toaster.show('第一条消息', { description: '较早消息', data: { initials: '一' } })
    toaster.show('最新消息', {
      description: '应该显示在前排',
      data: { initials: '新' },
      action: { label: '回复', onAction: () => {} },
    })

    const App = defineComponent({
      setup() {
        return () =>
          h(
            GlassToaster,
            { toaster, side: 'bottom', align: 'center', title: '消息通知' },
            {
              default: ({ item }: { item: any }) =>
                h(
                  GlassToast,
                  { item },
                  {
                    icon: () => h('span', { class: 'custom-avatar' }, item.data?.initials),
                    default: () => [
                      h('div', { class: 'lg-toast__copy' }, [h(GlassToastTitle), h(GlassToastDescription)]),
                      h(GlassToastAction),
                    ],
                  },
                ),
            },
          )
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()
    await nextTick()

    const toasts = Array.from(document.body.querySelectorAll('[data-glass-toast]'))
    expect(toasts).toHaveLength(2)
    expect(toasts[0].hasAttribute('data-front')).toBe(true)
    expect(toasts[0].textContent).toContain('最新消息')
    expect(toasts[0].textContent).toContain('回复')
    expect(toasts[0].querySelector('.custom-avatar')?.textContent).toBe('新')
    expect(toasts[1].hasAttribute('data-front')).toBe(false)

    app.unmount()
  })

  it('keeps only one active corner toaster when toasts arrive in another corner', async () => {
    const topRight = createGlassToaster({ duration: 0 })
    const bottomCenter = createGlassToaster({ duration: 0 })

    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(GlassToaster, { toaster: topRight, side: 'top', align: 'end' }),
            h(GlassToaster, { toaster: bottomCenter, side: 'bottom', align: 'center' }),
          ])
      },
    })

    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(App)
    app.mount(el)
    await nextTick()

    topRight.show('右上角通知')
    expect(topRight.items.value).toHaveLength(1)

    bottomCenter.show('底部居中消息')
    expect(bottomCenter.items.value).toHaveLength(1)
    expect(topRight.items.value).toHaveLength(0)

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

  it('alpha-composites translucent dark-mode ancestor cards in surfaceColorOf', () => {
    const backdrop = document.createElement('div')
    backdrop.style.backgroundColor = 'rgb(20, 21, 23)'
    const card = document.createElement('div')
    card.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'
    const child = document.createElement('div')
    child.style.backgroundColor = 'rgba(0, 0, 0, 0)'
    card.appendChild(child)
    backdrop.appendChild(card)
    document.body.appendChild(backdrop)

    expect(surfaceColorOf(child)).toBe('rgb(34, 35, 37)')
  })
})

import { describe, expect, it, afterEach } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import {
  GlassButton,
  GlassSwitch,
  GlassCheckbox,
  GlassInput,
  GlassDialog,
  GlassRangeSlider,
  GlassSelect,
  GlassTabs,
  GlassAccordion,
  GlassCard,
  GlassBadge,
  GlassStyles,
  GlassSweepHost,
  setGlassLocale,
} from '../src/index'

describe('pure Vue 3 Web component integration (no uni global)', () => {
  afterEach(() => {
    setGlassLocale('zh-CN')
    document.body.innerHTML = ''
  })

  it('mounts and interacts with core components without uni runtime', async () => {
    expect((globalThis as any).uni).toBeUndefined()

    const checked = ref(false)
    const agreed = ref(false)
    const text = ref('')
    const tab = ref('a')
    const clicks = ref(0)

    const Demo = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(GlassStyles),
            h(GlassSweepHost),
            h(GlassCard, null, () => [
              h(GlassBadge, { label: 'NEW' }),
              h(GlassButton, { label: '提交', onClick: () => clicks.value++ }),
              h(GlassSwitch, {
                modelValue: checked.value,
                'onUpdate:modelValue': (v: boolean) => (checked.value = v),
              }),
              h(GlassCheckbox, {
                modelValue: agreed.value,
                'onUpdate:modelValue': (v: boolean) => (agreed.value = v),
              }),
              h(GlassInput, {
                modelValue: text.value,
                placeholder: '输入内容',
                'onUpdate:modelValue': (v: string) => (text.value = v),
              }),
              h(GlassRangeSlider, { defaultValue: 40 }),
              h(GlassSelect, {
                options: [
                  { value: '1', label: '选项一' },
                  { value: '2', label: '选项二' },
                ],
              }),
              h(GlassTabs, {
                label: '导航',
                modelValue: tab.value,
                'onUpdate:modelValue': (v: string | null) => (tab.value = v ?? 'a'),
                options: [
                  { value: 'a', label: '首页' },
                  { value: 'b', label: '发现' },
                ],
              }),
              h(GlassAccordion, {
                items: [{ value: 'q1', label: '问题一', content: '答案一' }],
              }),
              h(GlassDialog, { title: '提示', description: '确认操作', triggerLabel: '打开弹窗' }),
            ]),
          ])
      },
    })

    const container = document.createElement('div')
    document.body.appendChild(container)
    const app = createApp(Demo)
    app.mount(container)
    await nextTick()

    // Button click
    const btn = container.querySelector('.lg-button') as HTMLButtonElement
    expect(btn).toBeTruthy()
    expect(btn.type).toBe('button')
    btn.click()
    expect(clicks.value).toBe(1)

    // Input typing using standard DOM event (target.value)
    const input = container.querySelector('.lg-field__input') as HTMLInputElement
    expect(input).toBeTruthy()
    input.value = 'Liquid Glass'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    expect(text.value).toBe('Liquid Glass')

    // Checkbox toggle
    const cb = container.querySelector('.lg-check') as HTMLButtonElement
    cb.click()
    await nextTick()
    expect(agreed.value).toBe(true)

    // Locale switch updates default labels reactively
    setGlassLocale('en-US')
    await nextTick()
    expect(container.querySelector('.lg-choice__copy')?.textContent).toContain('Switch')

    app.unmount()
  })
})

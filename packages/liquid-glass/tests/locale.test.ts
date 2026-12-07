import { describe, expect, it, afterEach } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { createApp } from 'vue'
import {
  zhCN,
  enUS,
  setGlassLocale,
  getGlassLocale,
  provideGlassLocale,
  useGlassLocale,
} from '../src/logic/locale'

describe('locale', () => {
  afterEach(() => {
    setGlassLocale('zh-CN')
  })

  it('defaults to zh-CN', () => {
    expect(getGlassLocale().dialogConfirm).toBe(zhCN.dialogConfirm)
    expect(getGlassLocale().slideLabel).toBe('滑动以确认')
  })

  it('switches globally to en-US and supports partial custom overrides', () => {
    setGlassLocale('en-US')
    expect(getGlassLocale().dialogConfirm).toBe(enUS.dialogConfirm)
    expect(getGlassLocale().searchPlaceholder).toBe('Search')

    setGlassLocale({ dialogConfirm: 'Apply' })
    expect(getGlassLocale().dialogConfirm).toBe('Apply')
    expect(getGlassLocale().dialogCancel).toBe('Cancel')
  })

  it('supports scoped subtree overrides via provideGlassLocale', async () => {
    const Child = defineComponent({
      setup() {
        const t = useGlassLocale()
        return () => h('span', { class: 'msg' }, t.value.dialogConfirm)
      },
    })
    const Parent = defineComponent({
      setup() {
        provideGlassLocale('en-US')
        return () => h(Child)
      },
    })
    const root = document.createElement('div')
    const app = createApp(Parent)
    app.mount(root)
    await nextTick()
    expect(root.querySelector('.msg')?.textContent).toBe('Confirm')
    expect(getGlassLocale().dialogConfirm).toBe('确定')
    app.unmount()
  })
})

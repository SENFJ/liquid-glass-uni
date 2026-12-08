import { defineAsyncComponent, defineComponent, h, onMounted, provide, ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData, type Theme } from 'vitepress'
import { GlassStyles, GlassToaster, sweepPage } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import '@shikijs/magic-move/style.css'
import './custom.css'

import DemoStage from './components/DemoStage.vue'
import DocTopBar from './components/DocTopBar.vue'
import UseWhen from './components/UseWhen.vue'

const asyncDemos = {
  HomeLanding: () => import('./components/HomeLanding.vue'),
  HomeShowcase: () => import('./components/HomeShowcase.vue'),
  ButtonDemo: () => import('./demos/ButtonDemo.vue'),
  ButtonPropsDemo: () => import('./demos/ButtonPropsDemo.vue'),
  ButtonScrimDemo: () => import('./demos/ButtonScrimDemo.vue'),
  ButtonCornersDemo: () => import('./demos/ButtonCornersDemo.vue'),
  ButtonPullDemo: () => import('./demos/ButtonPullDemo.vue'),
  ActionButtonDemo: () => import('./demos/ActionButtonDemo.vue'),
  ActionButtonSweepDemo: () => import('./demos/ActionButtonSweepDemo.vue'),
  TabsDemo: () => import('./demos/TabsDemo.vue'),
  TabsIconsDemo: () => import('./demos/TabsIconsDemo.vue'),
  TabsMobileDemo: () => import('./demos/TabsMobileDemo.vue'),
  BadgeDemo: () => import('./demos/BadgeDemo.vue'),
  BadgeScenesDemo: () => import('./demos/BadgeScenesDemo.vue'),
  SlideToConfirmDemo: () => import('./demos/SlideToConfirmDemo.vue'),
  CardDemo: () => import('./demos/CardDemo.vue'),
  CardWidgetsDemo: () => import('./demos/CardWidgetsDemo.vue'),
  ButtonGroupDemo: () => import('./demos/ButtonGroupDemo.vue'),
  ButtonGroupVariantsDemo: () => import('./demos/ButtonGroupVariantsDemo.vue'),
  ButtonGroupVerticalDemo: () => import('./demos/ButtonGroupVerticalDemo.vue'),
  SwitchDemo: () => import('./demos/SwitchDemo.vue'),
  CheckboxDemo: () => import('./demos/CheckboxDemo.vue'),
  SliderDemo: () => import('./demos/SliderDemo.vue'),
  InputDemo: () => import('./demos/InputDemo.vue'),
  InputSubscribeDemo: () => import('./demos/InputSubscribeDemo.vue'),
  SearchDemo: () => import('./demos/SearchDemo.vue'),
  SelectDemo: () => import('./demos/SelectDemo.vue'),
  DialogDemo: () => import('./demos/DialogDemo.vue'),
  DialogVariantsDemo: () => import('./demos/DialogVariantsDemo.vue'),
  PopoverDemo: () => import('./demos/PopoverDemo.vue'),
  DropdownMenuDemo: () => import('./demos/DropdownMenuDemo.vue'),
  MenuBasicDemo: () => import('./demos/MenuBasicDemo.vue'),
  MenuDemo: () => import('./demos/MenuDemo.vue'),
  LensDemo: () => import('./demos/LensDemo.vue'),
  AccordionDemo: () => import('./demos/AccordionDemo.vue'),
  ToastDemo: () => import('./demos/ToastDemo.vue'),
  ToastTypesDemo: () => import('./demos/ToastTypesDemo.vue'),
  ToastCustomDemo: () => import('./demos/ToastCustomDemo.vue'),
  SweepDemo: () => import('./demos/SweepDemo.vue'),
} as const

const GlobalGlassHost = defineComponent({
  name: 'GlobalGlassHost',
  setup() {
    const mounted = ref(false)
    onMounted(() => {
      mounted.value = true
    })
    return () =>
      mounted.value
        ? h('div', { class: 'lg-global-hosts' }, [
            h(GlassStyles),
            h(GlassToaster, { side: 'top', align: 'end' }),
          ])
        : null
  },
})

const LiquidGlassLayout = defineComponent({
  name: 'LiquidGlassLayout',
  setup() {
    const { isDark } = useData()

    // Drive VitePress light/dark switching with Liquid Glass's own WebGL2 optical wave sweep
    provide('toggle-appearance', (event?: MouseEvent) => {
      const next = !isDark.value
      const at =
        event && typeof event.clientX === 'number' && typeof event.clientY === 'number'
          ? { x: event.clientX, y: event.clientY }
          : undefined
      const played =
        typeof window !== 'undefined' &&
        sweepPage({
          at,
          from: 'top',
          change: () => {
            isDark.value = next
          },
        })
      if (!played) {
        isDark.value = next
      }
    })

    return () =>
      h(DefaultTheme.Layout, null, {
        'doc-before': () => h(DocTopBar),
        'layout-bottom': () => h(GlobalGlassHost),
      })
  },
})

export default {
  extends: DefaultTheme,
  Layout: LiquidGlassLayout,
  enhanceApp({ app }) {
    app.component('DemoStage', DemoStage)
    app.component('UseWhen', UseWhen)
    for (const [name, loader] of Object.entries(asyncDemos)) {
      app.component(name, defineAsyncComponent(loader))
    }
  },
} satisfies Theme

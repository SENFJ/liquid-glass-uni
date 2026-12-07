import { defineAsyncComponent, defineComponent, h, onMounted, ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { GlassStyles, GlassToaster } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import '@shikijs/magic-move/style.css'
import './custom.css'

import DemoStage from './components/DemoStage.vue'

const asyncDemos = {
  HomeShowcase: () => import('./components/HomeShowcase.vue'),
  ButtonDemo: () => import('./demos/ButtonDemo.vue'),
  ButtonPropsDemo: () => import('./demos/ButtonPropsDemo.vue'),
  ButtonScrimDemo: () => import('./demos/ButtonScrimDemo.vue'),
  ButtonCornersDemo: () => import('./demos/ButtonCornersDemo.vue'),
  ButtonPullDemo: () => import('./demos/ButtonPullDemo.vue'),
  ActionButtonDemo: () => import('./demos/ActionButtonDemo.vue'),
  TabsDemo: () => import('./demos/TabsDemo.vue'),
  TabsIconsDemo: () => import('./demos/TabsIconsDemo.vue'),
  TabsMobileDemo: () => import('./demos/TabsMobileDemo.vue'),
  BadgeDemo: () => import('./demos/BadgeDemo.vue'),
  SlideToConfirmDemo: () => import('./demos/SlideToConfirmDemo.vue'),
  CardDemo: () => import('./demos/CardDemo.vue'),
  CardWidgetsDemo: () => import('./demos/CardWidgetsDemo.vue'),
  ButtonGroupDemo: () => import('./demos/ButtonGroupDemo.vue'),
  SwitchDemo: () => import('./demos/SwitchDemo.vue'),
  CheckboxDemo: () => import('./demos/CheckboxDemo.vue'),
  SliderDemo: () => import('./demos/SliderDemo.vue'),
  InputDemo: () => import('./demos/InputDemo.vue'),
  SearchDemo: () => import('./demos/SearchDemo.vue'),
  SelectDemo: () => import('./demos/SelectDemo.vue'),
  DialogDemo: () => import('./demos/DialogDemo.vue'),
  PopoverDemo: () => import('./demos/PopoverDemo.vue'),
  DropdownMenuDemo: () => import('./demos/DropdownMenuDemo.vue'),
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

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-bottom': () => h(GlobalGlassHost),
    })
  },
  enhanceApp({ app }) {
    app.component('DemoStage', DemoStage)
    for (const [name, loader] of Object.entries(asyncDemos)) {
      app.component(name, defineAsyncComponent(loader))
    }
  },
} satisfies Theme

import { defineComponent, h, onMounted, ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { GlassStyles, GlassToaster } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import './custom.css'

import DemoStage from './components/DemoStage.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import ButtonDemo from './demos/ButtonDemo.vue'
import ActionButtonDemo from './demos/ActionButtonDemo.vue'
import TabsDemo from './demos/TabsDemo.vue'
import BadgeDemo from './demos/BadgeDemo.vue'
import SlideToConfirmDemo from './demos/SlideToConfirmDemo.vue'
import CardDemo from './demos/CardDemo.vue'
import ButtonGroupDemo from './demos/ButtonGroupDemo.vue'
import ControlsDemo from './demos/ControlsDemo.vue'
import InputsDemo from './demos/InputsDemo.vue'
import OverlaysDemo from './demos/OverlaysDemo.vue'
import AccordionDemo from './demos/AccordionDemo.vue'
import ToastSweepDemo from './demos/ToastSweepDemo.vue'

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
    app.component('HomeShowcase', HomeShowcase)
    app.component('ButtonDemo', ButtonDemo)
    app.component('ActionButtonDemo', ActionButtonDemo)
    app.component('TabsDemo', TabsDemo)
    app.component('BadgeDemo', BadgeDemo)
    app.component('SlideToConfirmDemo', SlideToConfirmDemo)
    app.component('CardDemo', CardDemo)
    app.component('ButtonGroupDemo', ButtonGroupDemo)
    app.component('ControlsDemo', ControlsDemo)
    app.component('InputsDemo', InputsDemo)
    app.component('OverlaysDemo', OverlaysDemo)
    app.component('AccordionDemo', AccordionDemo)
    app.component('ToastSweepDemo', ToastSweepDemo)
  },
} satisfies Theme

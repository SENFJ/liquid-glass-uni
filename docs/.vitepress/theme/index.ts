import { defineComponent, h, onMounted, ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { GlassStyles, GlassToaster } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import '@shikijs/magic-move/style.css'
import './custom.css'

import DemoStage from './components/DemoStage.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import ButtonDemo from './demos/ButtonDemo.vue'
import ButtonPropsDemo from './demos/ButtonPropsDemo.vue'
import ButtonScrimDemo from './demos/ButtonScrimDemo.vue'
import ButtonCornersDemo from './demos/ButtonCornersDemo.vue'
import ButtonPullDemo from './demos/ButtonPullDemo.vue'
import ActionButtonDemo from './demos/ActionButtonDemo.vue'
import TabsDemo from './demos/TabsDemo.vue'
import TabsIconsDemo from './demos/TabsIconsDemo.vue'
import TabsMobileDemo from './demos/TabsMobileDemo.vue'
import BadgeDemo from './demos/BadgeDemo.vue'
import SlideToConfirmDemo from './demos/SlideToConfirmDemo.vue'
import CardDemo from './demos/CardDemo.vue'
import CardWidgetsDemo from './demos/CardWidgetsDemo.vue'
import ButtonGroupDemo from './demos/ButtonGroupDemo.vue'
import SwitchDemo from './demos/SwitchDemo.vue'
import CheckboxDemo from './demos/CheckboxDemo.vue'
import SliderDemo from './demos/SliderDemo.vue'
import InputDemo from './demos/InputDemo.vue'
import SearchDemo from './demos/SearchDemo.vue'
import SelectDemo from './demos/SelectDemo.vue'
import DialogDemo from './demos/DialogDemo.vue'
import PopoverDemo from './demos/PopoverDemo.vue'
import DropdownMenuDemo from './demos/DropdownMenuDemo.vue'
import MenuDemo from './demos/MenuDemo.vue'
import LensDemo from './demos/LensDemo.vue'
import AccordionDemo from './demos/AccordionDemo.vue'
import ToastDemo from './demos/ToastDemo.vue'
import SweepDemo from './demos/SweepDemo.vue'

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
    app.component('ButtonPropsDemo', ButtonPropsDemo)
    app.component('ButtonScrimDemo', ButtonScrimDemo)
    app.component('ButtonCornersDemo', ButtonCornersDemo)
    app.component('ButtonPullDemo', ButtonPullDemo)
    app.component('ActionButtonDemo', ActionButtonDemo)
    app.component('TabsDemo', TabsDemo)
    app.component('TabsIconsDemo', TabsIconsDemo)
    app.component('TabsMobileDemo', TabsMobileDemo)
    app.component('BadgeDemo', BadgeDemo)
    app.component('SlideToConfirmDemo', SlideToConfirmDemo)
    app.component('CardDemo', CardDemo)
    app.component('CardWidgetsDemo', CardWidgetsDemo)
    app.component('ButtonGroupDemo', ButtonGroupDemo)
    app.component('SwitchDemo', SwitchDemo)
    app.component('CheckboxDemo', CheckboxDemo)
    app.component('SliderDemo', SliderDemo)
    app.component('InputDemo', InputDemo)
    app.component('SearchDemo', SearchDemo)
    app.component('SelectDemo', SelectDemo)
    app.component('DialogDemo', DialogDemo)
    app.component('PopoverDemo', PopoverDemo)
    app.component('DropdownMenuDemo', DropdownMenuDemo)
    app.component('MenuDemo', MenuDemo)
    app.component('LensDemo', LensDemo)
    app.component('AccordionDemo', AccordionDemo)
    app.component('ToastDemo', ToastDemo)
    app.component('SweepDemo', SweepDemo)
  },
} satisfies Theme

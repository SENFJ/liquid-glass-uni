import { createSSRApp } from 'vue'
import { createLiquidGlass } from 'liquid-glass-uni'
import App from './App.vue'

export function createApp() {
  const app = createSSRApp(App)
  app.use(createLiquidGlass({ locale: 'zh-CN' }))
  return { app }
}

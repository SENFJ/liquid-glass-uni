import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  base: process.env.PLAYGROUND_BASE || './',
  plugins: [uni()],
  optimizeDeps: {
    exclude: ['liquid-glass-uni'],
  },
  ssr: {
    noExternal: ['liquid-glass-uni'],
  },
})

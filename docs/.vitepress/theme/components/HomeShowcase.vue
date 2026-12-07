<template>
  <div class="home-showcase">
    <DemoStage default-wallpaper="aurora" :min-height="360" show-tempo>
      <template #default="{ dark }">
        <div class="showcase-grid">
          <GlassCard :tint="dark ? 0.56 : 0.78" :blur="6" class="showcase-card">
            <div class="showcase-card__inner">
              <div class="showcase-head">
                <GlassBadge label="WEBGL2" color="#2563eb" />
                <GlassTabs
                  v-model="tab"
                  :options="tabs"
                  label="示例切换"
                  size="sm"
                  :dark="dark"
                />
              </div>

              <div v-if="tab === 'interact'" class="showcase-stack">
                <div class="lg-demo-row">
                  <GlassButton label="透明玻璃按钮" @click="toast.show('按压膨胀 + 边缘实时折射')" />
                  <GlassButton
                    label="着色玻璃"
                    material="tinted"
                    color="#2563eb"
                    @click="toast.success('已触发着色玻璃点击')"
                  />
                  <GlassActionButton
                    label="水滴融合"
                    :action="simulateWork"
                    :reset-after="1600"
                    @success="toast.success('异步动作执行完成')"
                  />
                </div>
                <GlassSlideToConfirm
                  label="拖动液态滑块以确认"
                  :action="simulateWork"
                  :reset-after="1800"
                  @confirm="toast.success('滑动确认成功')"
                />
              </div>

              <div v-else-if="tab === 'controls'" class="showcase-stack">
                <GlassRangeSlider v-model="refraction" label="光学折射强度" :min="0" :max="100" />
                <div class="showcase-inline">
                  <GlassSwitch v-model="enabled" label="共享 WebGL2 管线" description="静止时自动休眠" />
                  <GlassCheckbox v-model="checked" label="开启弹性物理" />
                </div>
              </div>

              <div v-else class="showcase-stack">
                <GlassInput
                  v-model="query"
                  label="输入校验示例"
                  placeholder="输入内容体验液态清除水滴…"
                />
                <div class="lg-demo-row">
                  <GlassDropdownMenu
                    label="多端目标"
                    :items="targets"
                    @select="(item) => toast.show(`已选平台：${item.label}`)"
                  />
                  <GlassDialog
                    title="跨端一致的光学体验"
                    description="一套组件源码同时覆盖 uni-app（H5 / iOS / Android / 微信小程序）与纯 Vue 3 Web。"
                    trigger-label="打开弹窗"
                    @confirm="toast.success('已确认')"
                  />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </template>
    </DemoStage>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassCard,
  GlassCheckbox,
  GlassDialog,
  GlassDropdownMenu,
  GlassInput,
  GlassRangeSlider,
  GlassSlideToConfirm,
  GlassSwitch,
  GlassTabs,
  toast,
  type GlassMenuEntry,
} from 'liquid-glass-uni/web'
import DemoStage from './DemoStage.vue'

const tab = ref<string | null>('interact')
const tabs = [
  { value: 'interact', label: '核心动效' },
  { value: 'controls', label: '物理控件' },
  { value: 'overlays', label: '表单与浮层' },
]

const refraction = ref(72)
const enabled = ref(true)
const checked = ref(true)
const query = ref('liquid-glass-uni')

const targets: GlassMenuEntry[] = [
  { value: 'h5', label: 'H5 浏览器', shortcut: 'WebGL2' },
  { value: 'wx', label: '微信小程序', shortcut: 'Offscreen' },
  { value: 'app', label: 'iOS / Android App', shortcut: 'renderjs' },
  { value: 'vue', label: '纯 Vue 3 Web', shortcut: 'ESM' },
]

const simulateWork = () => new Promise((resolve) => setTimeout(resolve, 900))
</script>

<style scoped>
.home-showcase {
  max-width: 960px;
  margin: 0 auto 32px;
  padding: 0 24px;
}
.showcase-grid {
  width: 100%;
  max-width: 580px;
}
.showcase-card__inner {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.showcase-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.showcase-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.showcase-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
</style>

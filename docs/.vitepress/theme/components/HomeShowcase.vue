<template>
  <div class="home-showcase">
    <DemoStage default-wallpaper="ventura" :min-height="340" show-tempo>
      <template #default="{ dark }">
        <div class="showcase-grid">
          <GlassCard :tint="dark ? 0.54 : 0.72" :blur="6" class="showcase-card">
            <div class="showcase-card__inner">
              <div class="showcase-head">
                <GlassBadge label="WebGL2" color="#0071e3" />
                <GlassTabs
                  v-model="tab"
                  :options="tabs"
                  :label="isEn ? 'Interactive preview' : '示例切换'"
                  size="sm"
                  :dark="dark"
                />
              </div>

              <div v-if="tab === 'interact'" class="showcase-stack">
                <div class="lg-demo-row">
                  <GlassButton
                    :label="isEn ? 'Clear Glass' : '透明玻璃按钮'"
                    :tint="0.35"
                    @click="toast.show(isEn ? 'Press swell + live edge refraction' : '按压膨胀 + 边缘实时折射')"
                  />
                  <GlassButton
                    :label="isEn ? 'Tinted Glass' : '着色玻璃'"
                    material="tinted"
                    color="#0071e3"
                    @click="toast.success(isEn ? 'Triggered tinted glass press' : '已触发着色玻璃点击')"
                  />
                  <GlassActionButton
                    :label="isEn ? 'Merge Action' : '水滴融合'"
                    :action="simulateWork"
                    :reset-after="1600"
                    @success="toast.success(isEn ? 'Async action completed' : '异步动作执行完成')"
                  />
                </div>
                <GlassSlideToConfirm
                  :label="isEn ? 'Slide glass thumb to confirm' : '拖动液态滑块以确认'"
                  :action="simulateWork"
                  :reset-after="1800"
                  @confirm="toast.success(isEn ? 'Confirmed' : '滑动确认成功')"
                />
              </div>

              <div v-else-if="tab === 'controls'" class="showcase-stack">
                <GlassRangeSlider
                  v-model="refraction"
                  :label="isEn ? 'Refraction intensity' : '光学折射强度'"
                  :min="0"
                  :max="100"
                />
                <div class="showcase-inline">
                  <GlassSwitch
                    v-model="enabled"
                    :label="isEn ? 'Shared WebGL2 pipeline' : '共享 WebGL2 管线'"
                    :description="isEn ? 'Zero idle GPU cost' : '静止时自动休眠'"
                  />
                  <GlassCheckbox
                    v-model="checked"
                    :label="isEn ? 'Spring physics' : '开启弹性物理'"
                  />
                </div>
              </div>

              <div v-else class="showcase-stack">
                <GlassInput
                  v-model="query"
                  :label="isEn ? 'Frosted input' : '输入校验示例'"
                  :placeholder="isEn ? 'Type to split the clear droplet…' : '输入内容体验液态清除水滴…'"
                />
                <div class="lg-demo-row">
                  <GlassDropdownMenu
                    :label="isEn ? 'Target platforms' : '多端目标'"
                    :items="targets"
                    @select="(item) => toast.show(`${isEn ? 'Selected' : '已选平台'}：${item.label}`)"
                  />
                  <GlassDialog
                    :title="isEn ? 'Unified optical glass' : '跨端一致的光学体验'"
                    :description="
                      isEn
                        ? 'One Vue 3 codebase covering uni-app (H5 / App / WeChat Mini Program) and standalone Vue 3 Web.'
                        : '一套组件源码同时覆盖 uni-app（H5 / iOS / Android / 微信小程序）与纯 Vue 3 Web。'
                    "
                    :trigger-label="isEn ? 'Open dialog' : '打开弹窗'"
                    @confirm="toast.success(isEn ? 'Confirmed' : '已确认')"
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
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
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

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const tab = ref<string | null>('interact')
const tabs = computed(() => [
  { value: 'interact', label: isEn.value ? 'Interactions' : '核心动效' },
  { value: 'controls', label: isEn.value ? 'Controls' : '物理控件' },
  { value: 'overlays', label: isEn.value ? 'Overlays' : '表单与浮层' },
])

const refraction = ref(72)
const enabled = ref(true)
const checked = ref(true)
const query = ref('liquid-glass-uni')

const targets = computed<GlassMenuEntry[]>(() => [
  { value: 'h5', label: isEn.value ? 'H5 Browser' : 'H5 浏览器', shortcut: 'WebGL2' },
  { value: 'wx', label: isEn.value ? 'WeChat Mini Program' : '微信小程序', shortcut: 'Offscreen' },
  { value: 'app', label: 'iOS / Android App', shortcut: 'renderjs' },
  { value: 'vue', label: isEn.value ? 'Pure Vue 3 Web' : '纯 Vue 3 Web', shortcut: 'ESM' },
])

const simulateWork = () => new Promise((resolve) => setTimeout(resolve, 900))
</script>

<style scoped>
.home-showcase {
  width: 100%;
  margin: 0 auto;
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

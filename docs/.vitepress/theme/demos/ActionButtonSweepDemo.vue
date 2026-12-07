<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="268"
    filename="glass-action-button-sweep.vue"
    :code="snippet"
  >
    <div class="abs-wrap">
      <div class="abs-banner" :class="{ 'abs-banner--alt': switched }">
        <span class="abs-banner__k">{{ isEn ? 'ACTIVE ENVIRONMENT' : '当前发布环境' }}</span>
        <strong class="abs-banner__v">
          {{
            switched
              ? isEn
                ? 'Production · Tokyo Edge'
                : '生产环境 · 东京边缘节点'
              : isEn
                ? 'Staging · Preview Ring'
                : '预发布环境 · 灰度验证'
          }}
        </strong>
      </div>

      <GlassActionButton
        :label="switched ? (isEn ? 'Switch to Staging' : '切回预发布') : isEn ? 'Promote with Sweep' : '水波切换至生产'"
        :pending-label="isEn ? 'Switching…' : '切换中…'"
        :success-label="isEn ? 'Switched' : '已切换'"
        material="tinted"
        size="lg"
        :style="{ '--glass-color': '#0071e3' }"
        :action="switchEnv"
        :sweep="{ change: toggleView, from: 'bottom' }"
        :reset-after="1500"
      />
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassActionButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const switched = ref(false)

const switchEnv = () => new Promise((resolve) => setTimeout(resolve, 420))
const toggleView = () => {
  switched.value = !switched.value
}

const snippet = `<GlassActionButton
  label="水波切换至生产"
  material="tinted"
  size="lg"
  :action="promoteBuild"
  :sweep="{ change: () => (env = 'prod'), from: 'bottom' }"
  :reset-after="1500"
/>`
</script>

<style scoped>
.abs-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 12px 0;
}

.abs-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 22px;
  border-radius: 16px;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface);
  transition: border-color 0.25s ease;
}

.abs-banner--alt {
  border-color: rgba(0, 113, 227, 0.28);
}

.abs-banner__k {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.abs-banner__v {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
</style>

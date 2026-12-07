<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="420"
    filename="glass-button-props.vue"
    :code="snippet"
  >
    <div class="btn-props-wrap">
      <!-- material -->
      <div class="btn-props-row">
        <code class="btn-props-key">material</code>
        <div class="btn-props-group">
          <GlassButton size="lg" :label="isEn ? 'Clear' : '透明'" />
          <GlassButton size="lg" material="tinted" color="#2563eb" :label="isEn ? 'Save' : '保存'" />
          <GlassButton size="lg" material="tinted" color="#e11d48" :label="isEn ? 'Delete' : '删除'" />
          <GlassButton size="lg" material="tinted" color="#ffffff" :label="isEn ? 'Share' : '分享'" />
        </div>
      </div>

      <!-- tint 0 -> 1 over flat orange disc -->
      <div class="btn-props-row">
        <code class="btn-props-key">tint</code>
        <div class="btn-props-group">
          <span v-for="step in tintSteps" :key="step" class="btn-tint-spot">
            <span class="btn-tint-disc" aria-hidden="true" />
            <GlassButton size="lg" :tint="step" :label="String(step)" class="btn-tint-btn" />
          </span>
        </div>
      </div>

      <!-- size -->
      <div class="btn-props-row">
        <code class="btn-props-key">size</code>
        <div class="btn-props-group">
          <GlassButton size="sm" material="tinted" color="#059669" label="sm" />
          <GlassButton size="md" material="tinted" color="#059669" label="md" />
          <GlassButton size="lg" material="tinted" color="#059669" label="lg" />
          <GlassButton size="xl" material="tinted" color="#059669" label="xl" />
        </div>
      </div>

      <!-- icon -->
      <div class="btn-props-row">
        <code class="btn-props-key">icon</code>
        <div class="btn-props-group">
          <GlassButton size="lg" :label="isEn ? 'Back' : '返回'">
            <template #start>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </template>
          </GlassButton>
          <GlassButton size="lg" material="tinted" color="#7c3aed" :label="isEn ? 'Next' : '下一步'">
            <template #end>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </template>
          </GlassButton>
          <GlassButton
            size="lg"
            material="tinted"
            color="#f59e0b"
            round
            :aria-label="isEn ? 'Add' : '添加'"
            class="btn-amber-ink"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </GlassButton>
        </div>
      </div>

      <!-- pull -->
      <div class="btn-props-row">
        <code class="btn-props-key">pull</code>
        <div class="btn-props-group">
          <GlassButton size="lg" material="tinted" color="#171717" :label="isEn ? 'Hold and drag' : '按住拖动'" />
          <GlassButton size="lg" :pull="false" :label="isEn ? 'Stays put' : '固定不动'" />
        </div>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const tintSteps = [0, 0.25, 0.5, 0.75, 1]

const snippet = `<!-- 材质与着色 -->
<GlassButton size="lg" label="透明" />
<GlassButton size="lg" material="tinted" color="#2563eb" label="保存" />
<GlassButton size="lg" material="tinted" color="#e11d48" label="删除" />
<GlassButton size="lg" material="tinted" color="#ffffff" label="分享" />

<!-- 透明度阶梯 tint: 0 -> 1 -->
<GlassButton v-for="t in [0, 0.25, 0.5, 0.75, 1]" :key="t" size="lg" :tint="t" :label="String(t)" />

<!-- 四档尺寸与圆形图标按钮 -->
<GlassButton size="sm" material="tinted" color="#059669" label="sm" />
<GlassButton size="xl" material="tinted" color="#059669" label="xl" />
<GlassButton size="lg" material="tinted" color="#f59e0b" round aria-label="添加"><PlusIcon /></GlassButton>`
</script>

<style scoped>
.btn-props-wrap {
  width: 100%;
  max-width: 580px;
  display: flex;
  flex-direction: column;
  gap: 34px;
  padding: 12px 0;
}

.btn-props-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
}

.btn-props-key {
  width: 72px;
  flex-shrink: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: transparent !important;
  padding: 0 !important;
}

.btn-props-group {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.btn-tint-spot {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-tint-disc {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  width: 64px;
  height: 64px;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  background: #ff6b35;
  pointer-events: none;
}

.btn-tint-btn {
  width: 78px;
  padding: 0 !important;
}

.btn-amber-ink {
  color: #0a0a0a !important;
}
</style>

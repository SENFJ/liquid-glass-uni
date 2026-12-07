<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="268"
    filename="glass-button-group-variants.vue"
    :code="snippet"
  >
    <div class="bgv-wrap">
      <!-- 1. Split 分离组合工具栏 -->
      <div class="bgv-col">
        <span class="bgv-caption">{{ isEn ? 'Split toolbar' : '多组协作（Split）' }}</span>
        <div class="bgv-split">
          <GlassButtonGroup v-model="align" :items="alignItems" size="md" :label="isEn ? 'Alignment' : '对齐'" />
          <GlassButtonGroup v-model="zoom" :items="zoomItems" size="md" :label="isEn ? 'Zoom' : '缩放'" />
        </div>
      </div>

      <!-- 2. Vertical 纵向按钮组 -->
      <div class="bgv-col">
        <span class="bgv-caption">{{ isEn ? 'Vertical stack' : '纵向排布（Vertical）' }}</span>
        <GlassButtonGroup
          v-model="tool"
          orientation="vertical"
          :items="toolItems"
          size="md"
          :label="isEn ? 'Canvas tools' : '画布工具'"
        />
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButtonGroup } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const align = ref('left')
const zoom = ref('fit')
const tool = ref('sun')

const alignItems = computed(() => [
  { value: 'left', label: isEn.value ? 'Left' : '左对齐' },
  { value: 'center', label: isEn.value ? 'Center' : '居中' },
  { value: 'right', label: isEn.value ? 'Right' : '右对齐' },
])

const zoomItems = computed(() => [
  { value: 'fit', label: '100%' },
  { value: 'wide', label: isEn.value ? 'Fit' : '自适应' },
])

const toolItems = computed(() => [
  { value: 'sun', label: isEn.value ? 'Daylight' : '日光', icon: 'sun' as const },
  { value: 'moon', label: isEn.value ? 'Night' : '暗夜', icon: 'moon' as const },
  { value: 'settings', label: isEn.value ? 'Tune' : '参数', icon: 'settings' as const },
])

const snippet = `<!-- Split 多组协作 -->
<GlassButtonGroup v-model="align" :items="alignItems" />
<GlassButtonGroup v-model="zoom" :items="zoomItems" />

<!-- Vertical 纵向工具栏 -->
<GlassButtonGroup v-model="tool" orientation="vertical" :items="toolItems" />`
</script>

<style scoped>
.bgv-wrap {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-around;
  gap: 28px 32px;
  padding: 10px 0;
}

.bgv-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.bgv-caption {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.bgv-split {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
</style>

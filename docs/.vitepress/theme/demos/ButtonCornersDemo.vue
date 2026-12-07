<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="280"
    filename="glass-button-corners.vue"
    :code="snippet"
  >
    <div class="corners-stage">
      <div class="corners-lines" aria-hidden="true">
        <span v-for="n in 33" :key="n" class="corners-line" />
      </div>

      <GlassButton
        size="xl"
        :tint="0.3"
        :radius="16"
        :label="isEn ? 'New project' : '新建项目'"
      >
        <template #start>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </template>
      </GlassButton>
      <GlassButton
        size="xl"
        material="tinted"
        color="#171717"
        :radius="16"
        :label="isEn ? 'Open' : '打开'"
      />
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

const snippet = `<GlassButton size="xl" :tint="0.3" :radius="16" label="新建项目">
  <template #start><PlusIcon /></template>
</GlassButton>
<GlassButton size="xl" material="tinted" color="#171717" :radius="16" label="打开" />`
</script>

<style scoped>
.corners-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 272px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
  overflow: hidden;
}

.corners-lines {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.corners-line {
  display: block;
  height: 1px;
  background: rgba(0, 0, 0, 0.1);
}

:global(.lg-theme-dark) .corners-line,
:global(.dark) .corners-line {
  background: rgba(255, 255, 255, 0.12);
}
</style>

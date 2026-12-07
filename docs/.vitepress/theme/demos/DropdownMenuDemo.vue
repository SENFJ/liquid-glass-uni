<template>
  <DemoStage default-wallpaper="aurora" show-tempo :code="snippet">
    <div class="lg-demo-row">
      <GlassDropdownMenu
        label="更多操作"
        :items="menuItems"
        :align="align"
        :from="from"
        :over="overMode === 'none' ? undefined : overMode"
        @select="(item) => toast.show(`执行操作：${item.label}`)"
      />
    </div>
    <p class="lg-demo-note">切换展开动画模式对比「stretch 拉伸」与「morph 形态变形」</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>展开方式</label>
        <select v-model="overMode">
          <option value="none">stretch (默认拉伸)</option>
          <option value="center">morph (居中变形)</option>
          <option value="edge">morph (边缘变形)</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>对齐</label>
        <select v-model="align">
          <option value="start">start</option>
          <option value="center">center</option>
          <option value="end">end</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>origin</label>
        <select v-model="from">
          <option value="top">top</option>
          <option value="bottom">bottom</option>
        </select>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassDropdownMenu, toast, type GlassMenuEntry } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const align = ref<'start' | 'center' | 'end'>('start')
const from = ref<'top' | 'bottom'>('top')
const overMode = ref<'none' | 'center' | 'edge'>('none')

const menuItems: GlassMenuEntry[] = [
  { value: 'new', label: '新建页面', icon: 'plus', shortcut: '⌘N' },
  { value: 'notify', label: '推送通知', icon: 'bell', shortcut: '⌘T' },
  { value: 'sep', separator: true },
  { value: 'settings', label: '偏好设置', icon: 'settings', shortcut: '⌘,' },
]

const snippet = computed(
  () => `<GlassDropdownMenu
  label="更多操作"
  :items="menuItems"
  align="${align.value}"
  from="${from.value}"${overMode.value !== 'none' ? `\n  over="${overMode.value}"` : ''}
/>`,
)
</script>

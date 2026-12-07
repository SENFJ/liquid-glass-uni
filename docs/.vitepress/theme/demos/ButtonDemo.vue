<template>
  <DemoStage default-wallpaper="ocean" show-tempo :code="snippet">
    <div class="lg-demo-row">
      <GlassButton
        :label="saved ? '已保存 ✓' : '保存更改'"
        :material="material"
        :size="size"
        :tint="tint"
        :color="color"
        :radius="square ? 12 : undefined"
        :icon="saved ? 'check' : 'arrow-right'"
        :pull="pull"
        @click="toggleSave"
      />
      <GlassButton label="实时调参按钮" :material="material" :size="size" :tint="tint" :color="color" @click="count++" />
      <GlassButton label="方形圆角" :radius="12" icon="sparkle" icon-position="start" @click="count++" />
      <GlassButton label="已禁用" disabled />
    </div>
    <p class="lg-demo-note">点击「保存更改」体验 GlassSwap 逐字模糊切换 · 点击次数：{{ count }}</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>材质</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>尺寸</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
          <option value="xl">xl</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="square" type="checkbox" /> 方形圆角 (12px)</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="pull" type="checkbox" /> 拖拽牵引 pull</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const count = ref(0)
const saved = ref(false)
const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('lg')
const tint = ref(0.6)
const color = ref('#2563eb')
const square = ref(false)
const pull = ref(true)

function toggleSave() {
  saved.value = !saved.value
  count.value++
}

const snippet = computed(
  () => `<GlassButton
  :label="saved ? '已保存 ✓' : '保存更改'"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"
  color="${color.value}"${square.value ? '\n  :radius="12"' : ''}
  icon="arrow-right"
  :pull="${pull.value}"
  @click="toggleSave"
/>`,
)
</script>

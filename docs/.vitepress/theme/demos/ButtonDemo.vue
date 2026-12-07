<template>
  <DemoStage default-wallpaper="ocean" :code="snippet">
    <div class="lg-demo-row">
      <GlassButton
        label="实时调参按钮"
        :material="material"
        :size="size"
        :tint="tint"
        :color="color"
        :pull="pull"
        @click="count++"
      />
      <GlassButton label="透明玻璃" @click="count++" />
      <GlassButton label="着色玻璃" material="tinted" color="#7c3aed" @click="count++" />
      <GlassButton label="已禁用" disabled />
    </div>
    <p class="lg-demo-note">点击次数：{{ count }}（拖动下方参数实时观察光学材质变化）</p>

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
const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg'>('lg')
const tint = ref(0.6)
const color = ref('#2563eb')
const pull = ref(true)

const snippet = computed(
  () => `<GlassButton
  label="实时调参按钮"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"
  color="${color.value}"
  :pull="${pull.value}"
  @click="onTap"
/>`,
)
</script>

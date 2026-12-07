<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-row">
      <GlassCheckbox
        v-model="checked"
        label="我已阅读并同意协议"
        description="按压时呈现玻璃微膨胀与弹性对勾"
        :shape="shape"
        :size="size"
        :color="color"
        :disabled="disabled"
      />
    </div>
    <p class="lg-demo-note">勾选状态：{{ checked }}</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>形状</label>
        <select v-model="shape">
          <option value="rounded">rounded</option>
          <option value="circle">circle</option>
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
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="disabled" type="checkbox" /> 禁用</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassCheckbox } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const checked = ref(true)
const shape = ref<'rounded' | 'circle'>('rounded')
const size = ref<'sm' | 'md' | 'lg'>('md')
const color = ref('#3478f6')
const disabled = ref(false)

const snippet = computed(
  () => `<GlassCheckbox
  v-model="checked"
  label="我已阅读并同意协议"
  shape="${shape.value}"
  size="${size.value}"
  color="${color.value}"
  :disabled="${disabled.value}"
/>`,
)
</script>

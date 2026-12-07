<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-col">
      <GlassInput
        v-model="email"
        label="开发者站点（磨砂玻璃 + 前后缀）"
        placeholder="liquid-glass"
        start="https://"
        end=".dev"
        :size="size"
        :material="material"
        :clearable="clearable"
        :password="password"
        :check="(v) => (v && v.includes(' ') ? '域名不能包含空格' : undefined)"
        @confirm="(v) => toast.success(`已提交：https://${v}.dev`)"
      />
    </div>
    <p class="lg-demo-note">输入文字后右侧自动分裂出清除水滴；失焦或回车触发校验抖动</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>尺寸</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>材质</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="clearable" type="checkbox" /> 可清除</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="password" type="checkbox" /> 密码模式</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassInput, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const email = ref('')
const size = ref<'sm' | 'md' | 'lg'>('md')
const material = ref<'clear' | 'tinted'>('clear')
const clearable = ref(true)
const password = ref(false)

const snippet = computed(
  () => `<GlassInput
  v-model="domain"
  label="开发者站点"
  start="https://"
  end=".dev"
  size="${size.value}"
  material="${material.value}"
  :clearable="${clearable.value}"
  :password="${password.value}"
/>`,
)
</script>

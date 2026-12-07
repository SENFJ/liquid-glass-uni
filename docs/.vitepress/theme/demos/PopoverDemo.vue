<template>
  <DemoStage default-wallpaper="aurora" show-tempo :code="snippet">
    <div class="lg-demo-row">
      <GlassPopover
        label="快捷 Props 气泡"
        title="一行搞定气泡"
        description="支持 title 与 description 快捷 Props，无需手动拼装子组件。"
        :side="side"
        :align="align"
        :show-close="showClose"
      />
      <GlassPopover label="插槽定制气泡" :side="side" :align="align">
        <GlassPopoverTitle text="完全自由组合" />
        <GlassPopoverDescription text="通过默认插槽可任意嵌入表单、按钮或自定义内容。" />
        <div style="margin-top: 10px; display: flex; justify-content: flex-end;">
          <GlassPopoverClose size="sm" variant="solid" label="我知道了" />
        </div>
      </GlassPopover>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>弹出方向</label>
        <select v-model="side">
          <option value="bottom">bottom</option>
          <option value="top">top</option>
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
        <label><input v-model="showClose" type="checkbox" /> 显示关闭按钮</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const side = ref<'top' | 'bottom'>('bottom')
const align = ref<'start' | 'center' | 'end'>('center')
const showClose = ref(true)

const snippet = computed(
  () => `<GlassPopover
  label="快捷 Props 气泡"
  title="一行搞定气泡"
  description="支持 title 与 description 快捷 Props。"
  side="${side.value}"
  align="${align.value}"
  :show-close="${showClose.value}"
/>`,
)
</script>

<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-row">
      <GlassDialog
        title="确认启用液态玻璃主题？"
        description="所有组件将共享同一个 WebGL2 渲染管线；当设备不支持 WebGL2 时自动降级为 CSS 玻璃态。"
        trigger-label="打开 GlassDialog"
        :variant="variant"
        :destructive="destructive"
        :tint="tint"
        :blur="blur"
        :dim="dim"
        @confirm="toast.success(destructive ? '已执行删除确认' : '已确认操作')"
        @cancel="toast.show('已取消')"
      />
    </div>
    <p class="lg-demo-note">modal 模式点击遮罩可关闭；alert 模式强制通过按钮确认</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>模式</label>
        <select v-model="variant">
          <option value="modal">modal</option>
          <option value="alert">alert</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.4" max="0.96" step="0.04" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>blur</label>
        <input v-model.number="blur" type="range" min="2" max="24" step="2" />
        <span class="lg-ctrl-val">{{ blur }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>遮罩暗度 dim</label>
        <input v-model.number="dim" type="range" min="0" max="0.6" step="0.05" />
        <span class="lg-ctrl-val">{{ dim.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="destructive" type="checkbox" /> 危险确认按钮 (destructive)</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassDialog, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const variant = ref<'modal' | 'alert'>('modal')
const destructive = ref(false)
const tint = ref(0.84)
const blur = ref(12)
const dim = ref(0.22)

const snippet = computed(
  () => `<GlassDialog
  title="确认启用液态玻璃主题？"
  description="所有组件共享单个 WebGL2 渲染管线。"
  trigger-label="打开 GlassDialog"
  variant="${variant.value}"${destructive.value ? '\n  destructive' : ''}
  :tint="${tint.value}"
  :blur="${blur.value}"
  :dim="${dim.value}"
/>`,
)
</script>

<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="268"
    filename="glass-switch-control.vue"
    :code="snippet"
  >
    <div class="sw-clean">
      <GlassSwitch
        v-model="on"
        :label="isEn ? 'Notifications' : '消息通知'"
        :description="isEn ? 'Banners and sounds' : '横幅提醒与提示音'"
        :size="size"
        :color="color"
        :label-side="labelSide"
        :disabled="disabled"
      />
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in sizes"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Label side' : '文字位置' }}</label>
        <div class="lg-segmented" role="group">
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': labelSide === 'right' }"
            @click="labelSide = 'right'"
          >
            right
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': labelSide === 'left' }"
            @click="labelSide = 'left'"
          >
            left
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '色调' }}</label>
        <input v-model="color" type="color" />
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="disabled" type="checkbox" />
          {{ isEn ? 'Disabled' : '禁用' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSwitch } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const sizes = ['sm', 'md', 'lg'] as const
const on = ref(true)
const size = ref<(typeof sizes)[number]>('lg')
const labelSide = ref<'left' | 'right'>('right')
const color = ref('#0071e3')
const disabled = ref(false)

const snippet = computed(
  () => `<GlassSwitch
  v-model="on"
  label="${isEn.value ? 'Notifications' : '消息通知'}"
  description="${isEn.value ? 'Banners and sounds' : '横幅提醒与提示音'}"
  size="${size.value}"
  label-side="${labelSide.value}"
  color="${color.value}"${disabled.value ? '\n  disabled' : ''}
/>`,
)
</script>

<style scoped>
.sw-clean {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
}
</style>

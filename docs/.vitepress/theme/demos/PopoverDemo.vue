<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="310"
    show-tempo
    filename="glass-popover-unfold.vue"
    :code="snippet"
  >
    <div class="pop-stage">
      <div class="pop-grid" aria-hidden="true" />

      <div class="pop-cards">
        <div class="pop-slot-card">
          <span class="pop-tag">01 · {{ isEn ? 'Shortcut Props' : '快捷 Props 模式' }}</span>
          <p class="pop-desc">
            {{
              isEn
                ? 'Pass title & description directly to unfold a frosted surface out of the trigger pill.'
                : '直接传入 title 与 description，点击按钮从胶囊本体展开液态气泡。'
            }}
          </p>
          <GlassPopover
            :label="isEn ? 'Shortcut Popover' : '快捷 Props 气泡'"
            :title="isEn ? 'One-line Popover' : '一行搞定气泡'"
            :description="
              isEn
                ? 'Supports title & description shortcut props without composing sub-parts manually.'
                : '支持 title 与 description 快捷 Props，无需手动拼装子组件。'
            "
            :side="side"
            :align="align"
            :show-close="showClose"
          />
        </div>

        <div class="pop-slot-card">
          <span class="pop-tag">02 · {{ isEn ? 'Custom Slot' : '插槽自由组合' }}</span>
          <p class="pop-desc">
            {{
              isEn
                ? 'Compose GlassPopoverTitle, Description, inputs, or custom GlassPopoverClose buttons.'
                : '自由组合标题、正文、操作按钮或任意表单控件，收起时平滑折回。'
            }}
          </p>
          <GlassPopover :label="isEn ? 'Custom Slot Popover' : '插槽定制气泡'" :side="side" :align="align">
            <GlassPopoverTitle :text="isEn ? 'Composable Surface' : '完全自由组合'" />
            <GlassPopoverDescription
              :text="
                isEn
                  ? 'Embed forms, tips, or action bars inside the unfolding glass surface.'
                  : '通过默认插槽可任意嵌入表单、按钮或自定义内容。'
              "
            />
            <div style="margin-top: 12px; display: flex; justify-content: flex-end">
              <GlassPopoverClose size="sm" variant="solid" :label="isEn ? 'Got it' : '我知道了'" />
            </div>
          </GlassPopover>
        </div>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Side' : '弹出方向' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in (['bottom', 'top'] as const)"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': side === s }"
            @click="side = s"
          >
            {{ s }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Align' : '对齐' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="a in (['start', 'center', 'end'] as const)"
            :key="a"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': align === a }"
            @click="align = a"
          >
            {{ a }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="showClose" type="checkbox" />
          {{ isEn ? 'Show close' : '关闭按钮' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const side = ref<'top' | 'bottom'>('bottom')
const align = ref<'start' | 'center' | 'end'>('center')
const showClose = ref(true)

const snippet = computed(
  () => `<GlassPopover
  label="${isEn.value ? 'Shortcut Popover' : '快捷 Props 气泡'}"
  title="${isEn.value ? 'One-line Popover' : '一行搞定气泡'}"
  description="${isEn.value ? 'Supports title & description shortcut props.' : '支持 title 与 description 快捷 Props。'}"
  side="${side.value}"
  align="${align.value}"
  :show-close="${showClose.value}"
/>`,
)
</script>

<style scoped>
.pop-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 580px;
}

.pop-grid {
  position: absolute;
  inset: -16px;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(rgba(15, 23, 42, 0.12) 1px, transparent 1px);
  background-size: 18px 18px;
  mask-image: radial-gradient(ellipse at center, #000 35%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 80%);
}

.pop-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
}

.pop-slot-card {
  padding: 18px 18px 20px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.pop-tag {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #2563eb;
  letter-spacing: 0.03em;
}

.pop-desc {
  margin: 0 0 4px;
  font-size: 12px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark .pop-grid),
:global(.dark .pop-grid) {
  background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px);
}

:global(.lg-theme-dark .pop-slot-card),
:global(.dark .pop-slot-card) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .pop-desc),
:global(.dark .pop-desc) {
  color: rgba(248, 250, 252, 0.65);
}
</style>

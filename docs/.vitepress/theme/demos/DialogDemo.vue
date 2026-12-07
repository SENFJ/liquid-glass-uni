<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="288"
    filename="glass-dialog-confirm.vue"
    :code="snippet"
  >
    <div class="dlg-stage">
      <div class="dlg-grid" aria-hidden="true" />
      <div class="dlg-glow" aria-hidden="true" />

      <div class="dlg-center">
        <GlassDialog
          :title="dialogTitle"
          :description="dialogDesc"
          :trigger-label="isEn ? 'Open GlassDialog' : '打开 GlassDialog'"
          :variant="variant"
          :destructive="destructive"
          :tint="tint"
          :blur="blur"
          :dim="dim"
          @confirm="
            toast.success(
              destructive
                ? isEn
                  ? 'Workspace deleted'
                  : '已执行删除确认'
                : isEn
                  ? 'Changes applied'
                  : '已确认操作',
            )
          "
          @cancel="toast.show(isEn ? 'Cancelled' : '已取消')"
        >
          <template #icon>
            <GlassDialogIcon :name="destructive ? 'bell' : 'sparkle'" />
          </template>
        </GlassDialog>

        <span class="dlg-hint">
          {{
            variant === 'alert'
              ? isEn
                ? 'alert · backdrop locked, requires explicit choice'
                : 'alert · 锁定遮罩点击，需显式确认或取消'
              : isEn
                ? 'modal · press Esc or click backdrop to dismiss'
                : 'modal · 支持点击遮罩或按 Esc 关闭并恢复焦点'
          }}
        </span>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Mode' : '模式' }}</label>
        <div class="lg-segmented" role="group">
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': variant === 'modal' }"
            @click="variant = 'modal'"
          >
            modal
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': variant === 'alert' }"
            @click="variant = 'alert'"
          >
            alert
          </button>
        </div>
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
        <label>{{ isEn ? 'Dim' : '遮罩暗度' }}</label>
        <input v-model.number="dim" type="range" min="0" max="0.6" step="0.05" />
        <span class="lg-ctrl-val">{{ dim.toFixed(2) }}</span>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="destructive" type="checkbox" />
          {{ isEn ? 'Destructive' : '危险按钮' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassDialog, GlassDialogIcon, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const variant = ref<'modal' | 'alert'>('modal')
const destructive = ref(false)
const tint = ref(0.6)
const blur = ref(10.25)
const dim = ref(0.3)

const dialogTitle = computed(() =>
  destructive.value
    ? isEn.value
      ? 'Delete workspace?'
      : '确认永久删除该工作区？'
    : isEn.value
      ? 'Enable Liquid Glass theme?'
      : '确认启用液态玻璃主题？',
)

const dialogDesc = computed(() =>
  destructive.value
    ? isEn.value
      ? 'This permanently removes cached shaders and local tokens. You cannot undo this action.'
      : '此操作将清除所有本地着色器配置与主题变量，删除后不可恢复。'
    : isEn.value
      ? 'All glass surfaces share a single WebGL2 context and automatically fall back to CSS when unsupported.'
      : '所有组件共享单个 WebGL2 渲染管线；当设备不支持时自动降级为 CSS 玻璃态。',
)

const snippet = computed(
  () => `<GlassDialog
  title="${dialogTitle.value}"
  description="${isEn.value ? 'All surfaces share a single WebGL2 context.' : '所有组件共享单个 WebGL2 渲染管线。'}"
  trigger-label="${isEn.value ? 'Open GlassDialog' : '打开 GlassDialog'}"
  variant="${variant.value}"${destructive.value ? '\n  destructive' : ''}
  :tint="${tint.value}"
  :blur="${blur.value}"
  :dim="${dim.value}"
/>`,
)
</script>

<style scoped>
.dlg-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 268px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.dlg-glow {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: radial-gradient(
    ellipse 52% 62% at 50% 50%,
    rgba(186, 230, 253, 0.28) 0%,
    rgba(224, 242, 254, 0.08) 58%,
    transparent 82%
  );
}

.dlg-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.048) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.048) 1px, transparent 1px);
  background-size: 28px 28px;
  background-position: center;
  mask-image: radial-gradient(ellipse 60% 68% at center, #000 28%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse 60% 68% at center, #000 28%, transparent 80%);
}

.dlg-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.dlg-hint {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

:global(.lg-theme-dark .dlg-glow),
:global(.dark .dlg-glow) {
  background: radial-gradient(
    ellipse 52% 62% at 50% 50%,
    rgba(56, 189, 248, 0.16) 0%,
    transparent 76%
  );
}

:global(.lg-theme-dark .dlg-grid),
:global(.dark .dlg-grid) {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.065) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.065) 1px, transparent 1px);
}
</style>

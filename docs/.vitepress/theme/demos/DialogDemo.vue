<template>
  <DemoStage default-wallpaper="studio" :min-height="330" filename="glass-dialog-confirm.vue" :code="snippet">
    <div class="dlg-stage">
      <!-- 背后丰富的卡片色块布局：弹出磨砂对话框时可直观体验 blur / tint / dim 折射穿透效果 -->
      <div class="dlg-backdrop-mock" aria-hidden="true">
        <div class="dlg-tile dlg-tile--blue">
          <span>WebGL2</span>
          <strong>60 fps</strong>
        </div>
        <div class="dlg-tile dlg-tile--violet">
          <span>{{ isEn ? 'Surfaces' : '共享表面' }}</span>
          <strong>1 ctx</strong>
        </div>
        <div class="dlg-tile dlg-tile--teal">
          <span>{{ isEn ? 'Blur' : '磨砂半径' }}</span>
          <strong>{{ blur }}px</strong>
        </div>
      </div>

      <div class="dlg-action-card">
        <div class="dlg-copy">
          <strong>
            {{
              destructive
                ? isEn
                  ? 'Danger Zone · Delete Workspace'
                  : '危险操作区 · 销毁工作区'
                : isEn
                  ? 'Glass Rendering Preferences'
                  : '液态玻璃渲染配置'
            }}
          </strong>
          <span>
            {{
              variant === 'alert'
                ? isEn
                  ? 'Alert mode locks backdrop click — requires explicit button confirmation.'
                  : 'alert 模式锁定遮罩点击，必须通过确认或取消按钮退出。'
                : isEn
                  ? 'Modal mode dismisses on backdrop tap or Escape key with focus restoration.'
                  : 'modal 模式支持点击遮罩或按 Esc 关闭，并自动恢复触发按钮焦点。'
            }}
          </span>
        </div>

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
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Mode' : '模式' }}</label>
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
        <label>{{ isEn ? 'Dim' : '遮罩暗度' }}</label>
        <input v-model.number="dim" type="range" min="0" max="0.6" step="0.05" />
        <span class="lg-ctrl-val">{{ dim.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label
          ><input v-model="destructive" type="checkbox" /> {{ isEn ? 'Destructive' : '危险确认按钮' }}</label
        >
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

const dialogTitle = computed(() => {
  if (destructive.value) {
    return isEn.value ? 'Delete Liquid Glass workspace?' : '确认永久删除该工作区？'
  }
  return isEn.value ? 'Enable Liquid Glass theme?' : '确认启用液态玻璃主题？'
})

const dialogDesc = computed(() => {
  if (destructive.value) {
    return isEn.value
      ? 'This permanently removes cached shaders and local tokens. You cannot undo this action.'
      : '此操作将清除所有本地着色器配置与主题变量，删除后不可恢复。'
  }
  return isEn.value
    ? 'All glass surfaces share a single WebGL2 context and automatically fall back to CSS when unsupported.'
    : '所有组件将共享同一个 WebGL2 渲染管线；当设备不支持 WebGL2 时自动降级为 CSS 玻璃态。'
})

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
  width: 100%;
  max-width: 540px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dlg-backdrop-mock {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.dlg-tile {
  padding: 14px 16px;
  border-radius: 18px;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dlg-tile span {
  font-size: 11px;
  opacity: 0.85;
}

.dlg-tile strong {
  font-family: var(--vp-font-family-mono);
  font-size: 20px;
  line-height: 1.1;
}

.dlg-tile--blue {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
}

.dlg-tile--violet {
  background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
}

.dlg-tile--teal {
  background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%);
}

.dlg-action-card {
  padding: 16px 18px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.dlg-copy {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.dlg-copy strong {
  font-size: 13.5px;
  color: #0f172a;
}

.dlg-copy span {
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark .dlg-action-card),
:global(.dark .dlg-action-card) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .dlg-copy strong),
:global(.dark .dlg-copy strong) {
  color: #f8fafc;
}

:global(.lg-theme-dark .dlg-copy span),
:global(.dark .dlg-copy span) {
  color: rgba(248, 250, 252, 0.64);
}
</style>

<template>
  <DemoStage default-wallpaper="studio" :min-height="310" filename="glass-toast-stack.vue" :code="snippet">
    <div class="tst-deck">
      <div class="tst-section">
        <span class="tst-label">{{ isEn ? 'Semantic kinds' : '语义通知类型' }}</span>
        <div class="tst-row">
          <GlassButton
            :label="isEn ? 'Info' : '普通通知'"
            @click="
              toast.show(isEn ? 'Settings saved locally' : '配置已自动保存到本地', {
                description: isEn ? 'Synced across tabs' : '已实时同步至所有标签页',
              })
            "
          />
          <GlassButton
            :label="isEn ? 'Success' : '成功通知'"
            material="tinted"
            color="#0d9488"
            @click="toast.success(isEn ? 'All platform builds passed' : '多端编译全部通过')"
          />
          <GlassButton
            :label="isEn ? 'Error' : '错误通知'"
            material="tinted"
            color="#e11d48"
            @click="toast.error(isEn ? 'Network timeout — retry' : '网络连接超时，请稍后重试')"
          />
          <GlassButton :label="isEn ? 'Promise flow' : 'Promise 状态流'" @click="runPromise" />
        </div>
      </div>

      <div class="tst-section">
        <span class="tst-label">{{ isEn ? 'Stacking & actions' : '堆叠体验与操作按钮' }}</span>
        <div class="tst-row">
          <GlassButton
            :label="isEn ? 'Fire 3 stacked toasts' : '连发 3 条体验堆叠'"
            material="tinted"
            color="#2563eb"
            @click="fireBurst"
          />
          <GlassButton :label="isEn ? 'With Undo action' : '带撤销按钮通知'" @click="fireWithAction" />
          <GlassButton :label="isEn ? 'Dismiss all' : '清空全部'" size="sm" @click="toast.dismiss()" />
        </div>
      </div>

      <p class="tst-note">
        {{
          isEn
            ? 'Hover the stacked cards in the top-right corner to pause timers and fan them out, or swipe horizontally to dismiss.'
            : '点击上方按钮在右上角弹出玻璃通知；悬停堆叠卡片可自动暂停倒计时并展开队列，支持横向滑动清除。'
        }}
      </p>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

function runPromise() {
  void toast.promise(new Promise((resolve) => setTimeout(resolve, 1100)), {
    pending: isEn.value ? 'Building multi-platform bundles…' : '正在构建多端产物…',
    success: isEn.value ? 'H5 / Mini Program / Web ready' : 'H5 / 小程序 / Web 全部完成',
    error: isEn.value ? 'Build failed' : '构建失败',
  })
}

function fireBurst() {
  toast.show(isEn.value ? '1/3 · Compiling shaders' : '1/3 · 正在编译 GLSL 着色器')
  setTimeout(() => {
    toast.show(isEn.value ? '2/3 · Emitting Volar types' : '2/3 · 已生成 77 个全局组件类型')
  }, 180)
  setTimeout(() => {
    toast.success(isEn.value ? '3/3 · Release ready' : '3/3 · 全部校验通过')
  }, 360)
}

function fireWithAction() {
  toast.show(isEn.value ? 'Archived 4 items' : '已归档 4 个项目', {
    description: isEn.value ? 'You can still restore them now' : '点击右侧按钮可立即撤回',
    action: {
      label: isEn.value ? 'Undo' : '撤销',
      run: () => toast.success(isEn.value ? 'Restored 4 items' : '已撤回归档操作'),
    },
  })
}

const snippet = computed(
  () => `import { toast } from 'liquid-glass-uni/web'

toast.show('${isEn.value ? 'Settings saved locally' : '配置已自动保存到本地'}', {
  description: '${isEn.value ? 'Synced across tabs' : '已实时同步至所有标签页'}',
  action: { label: '${isEn.value ? 'Undo' : '撤销'}', run: () => restore() },
})

toast.promise(buildTask(), {
  pending: '${isEn.value ? 'Building…' : '正在构建…'}',
  success: '${isEn.value ? 'All targets ready' : '多端构建全部完成'}',
  error: '${isEn.value ? 'Build failed' : '构建失败'}',
})`,
)
</script>

<style scoped>
.tst-deck {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tst-section {
  padding: 16px 18px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tst-label {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.04em;
}

.tst-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.tst-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark) .tst-section,
:global(.dark) .tst-section {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark) .tst-label,
:global(.dark) .tst-label,
:global(.lg-theme-dark) .tst-note,
:global(.dark) .tst-note {
  color: rgba(248, 250, 252, 0.64);
}
</style>

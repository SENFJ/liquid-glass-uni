<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="310"
    filename="glass-toast-types.vue"
    :code="snippet"
  >
    <div class="tt-stage">
      <div class="tt-grid" aria-hidden="true">
        <span v-for="i in 91" :key="i" class="tt-cell" :style="{ opacity: cellOpacity(i - 1) }" />
      </div>

      <div class="tt-center">
        <div class="tt-buttons">
          <GlassButton
            :label="isEn ? 'Success' : '成功'"
            @click="localToast.success(isEn ? 'Changes saved' : '更改已保存')"
          />
          <GlassButton
            :label="isEn ? 'Info' : '提示'"
            @click="
              localToast.info(isEn ? 'A new version is ready' : '发现可用新版本', {
                description: isEn ? 'Reload the page to use it.' : '刷新页面即可启用最新渲染管线。',
              })
            "
          />
          <GlassButton
            :label="isEn ? 'Warning' : '警告'"
            @click="localToast.warning(isEn ? 'Storage is almost full' : '本地缓存空间即将耗尽')"
          />
          <GlassButton
            :label="isEn ? 'Error' : '错误'"
            @click="
              localToast.error(isEn ? 'Changes not saved' : '保存失败', {
                description: isEn
                  ? 'You are offline. Reconnect, then try again.'
                  : '当前网络离线，重新连接后再试。',
              })
            "
          />
          <GlassButton :label="isEn ? 'Promise' : 'Promise 状态流'" @click="send" />
        </div>

        <p class="tt-note">
          {{
            isEn
              ? 'Stacked at bottom-right. Promise loads in place — succeeds first time, fails second with an inline Retry pill.'
              : '停靠于屏幕右下角。点击「Promise 状态流」会在同一张玻璃卡片内原地变形：首次成功，第二次失败并附带「重试」胶囊按钮。'
          }}
        </p>
      </div>

      <GlassToaster :toaster="localToast" side="bottom" align="end" :title="isEn ? 'Status' : '状态反馈'" />
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, GlassToaster, createGlassToaster } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const COLS = 13
const ROWS = 7
function cellOpacity(idx: number) {
  const col = idx % COLS
  const row = Math.floor(idx / COLS)
  const dist = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - dist) / 0.45))
}

const localToast = createGlassToaster()
let uploads = 0
const upload = () =>
  new Promise<void>((resolve, reject) =>
    setTimeout(++uploads % 2 ? resolve : () => reject(new Error('Network error')), 1600),
  )

function send() {
  void localToast
    .promise(upload, {
      loading: isEn.value ? 'Uploading photos…' : '正在上传照片…',
      success: {
        title: isEn.value ? 'Photos uploaded' : '照片上传成功',
        description: isEn.value ? '12 photos added to Summer trip' : '已将 12 张照片加入「夏日旅行」相册',
      },
      error: {
        title: isEn.value ? 'Upload failed' : '上传失败',
        description: isEn.value ? 'Check your connection and try again.' : '请检查网络连接后重试。',
        action: { label: isEn.value ? 'Retry' : '重试', onAction: send },
      },
    })
    .catch(() => {
      /* handled by toast error state */
    })
}

onBeforeUnmount(() => {
  localToast.dismiss()
})

const snippet = computed(
  () => `toast.success('${isEn.value ? 'Changes saved' : '更改已保存'}')
toast.info('${isEn.value ? 'A new version is ready' : '发现可用新版本'}', {
  description: '${isEn.value ? 'Reload the page to use it.' : '刷新页面即可启用最新渲染管线。'}',
})
toast.warning('${isEn.value ? 'Storage is almost full' : '本地缓存空间即将耗尽'}')
toast.error('${isEn.value ? 'Changes not saved' : '保存失败'}')

toast.promise(upload, {
  loading: '${isEn.value ? 'Uploading photos…' : '正在上传照片…'}',
  success: { title: '${isEn.value ? 'Photos uploaded' : '照片上传成功'}', description: '${isEn.value ? '12 photos added' : '已加入夏日相册'}' },
  error: {
    title: '${isEn.value ? 'Upload failed' : '上传失败'}',
    action: { label: '${isEn.value ? 'Retry' : '重试'}', onAction: send },
  },
})`,
)
</script>

<style scoped>
.tt-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 296px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tt-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: -1;
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.tt-cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.tt-cell::before,
.tt-cell::after {
  content: '';
  position: absolute;
  background: rgba(15, 23, 42, 0.1);
}

.tt-cell::before {
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
}

.tt-cell::after {
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
}

.tt-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
}

.tt-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 420px;
  gap: 12px;
}

.tt-note {
  margin: 0;
  max-width: 440px;
  text-align: center;
  font-size: 12px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark) .tt-cell::before,
:global(.dark) .tt-cell::before,
:global(.lg-theme-dark) .tt-cell::after,
:global(.dark) .tt-cell::after {
  background: rgba(255, 255, 255, 0.11);
}

:global(.lg-theme-dark) .tt-note,
:global(.dark) .tt-note {
  color: rgba(248, 250, 252, 0.64);
}
</style>

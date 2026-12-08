<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="416"
    show-tempo
    filename="glass-menu-basic.vue"
    :code="snippet"
  >
    <div class="mn-basic">
      <div class="mn-basic-grid" aria-hidden="true">
        <span
          v-for="(opacity, i) in gridCells"
          :key="i"
          class="mn-basic-grid__cell"
          :style="{ opacity }"
        />
      </div>

      <GlassMenu
        round
        icon="ellipsis"
        align="center"
        :width="216"
        :label="isEn ? 'More' : '更多操作'"
      >
        <GlassMenuItem
          value="save"
          icon="heart"
          :label="isEn ? 'Save to library' : '收藏到资料库'"
          @select="toast.show(isEn ? 'Saved to library' : '已收藏到资料库')"
        />
        <GlassMenuItem
          value="share"
          icon="share"
          :label="isEn ? 'Share' : '分享'"
          @select="toast.show(isEn ? 'Share sheet opened' : '已打开分享面板')"
        />
        <GlassMenuItem
          value="download"
          icon="download"
          :label="isEn ? 'Download' : '下载'"
          @select="toast.show(isEn ? 'Downloading…' : '正在开始下载…')"
        />
        <GlassMenuSub>
          <GlassMenuSubTrigger icon="folder" :label="isEn ? 'Move to' : '移动到'" />
          <GlassMenuSubContent :label="isEn ? 'Move to' : '移动到'">
            <GlassMenuItem
              value="fav"
              :label="isEn ? 'Favourites' : '收藏夹'"
              @select="toast.show(isEn ? 'Moved to Favourites' : '已移入收藏夹')"
            />
            <GlassMenuItem
              value="archive"
              :label="isEn ? 'Archive' : '归档'"
              @select="toast.show(isEn ? 'Moved to Archive' : '已移入归档')"
            />
            <GlassMenuItem
              value="new"
              :label="isEn ? 'New folder…' : '新建文件夹…'"
              @select="toast.show(isEn ? 'Create a new folder' : '正在新建文件夹…')"
            />
          </GlassMenuSubContent>
        </GlassMenuSub>
        <GlassMenuSeparator />
        <GlassMenuItem
          value="delete"
          icon="trash"
          :label="isEn ? 'Delete' : '删除'"
          destructive
          @select="toast.error(isEn ? 'Item deleted' : '已删除该项目')"
        />
      </GlassMenu>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import {
  GlassMenu,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  toast,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const COLS = 13
const ROWS = 9
const gridCells = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Number(Math.min(1, Math.max(0, (1 - distance) / 0.45)).toFixed(3))
})

const snippet = computed(
  () => `<GlassMenu round icon="ellipsis" align="center" :width="216" label="${isEn.value ? 'More' : '更多操作'}">
  <GlassMenuItem value="save" icon="heart" label="${isEn.value ? 'Save to library' : '收藏到资料库'}" />
  <GlassMenuItem value="share" icon="share" label="${isEn.value ? 'Share' : '分享'}" />
  <GlassMenuItem value="download" icon="download" label="${isEn.value ? 'Download' : '下载'}" />
  <GlassMenuSub>
    <GlassMenuSubTrigger icon="folder" label="${isEn.value ? 'Move to' : '移动到'}" />
    <GlassMenuSubContent label="${isEn.value ? 'Move to' : '移动到'}">
      <GlassMenuItem value="fav" label="${isEn.value ? 'Favourites' : '收藏夹'}" />
      <GlassMenuItem value="archive" label="${isEn.value ? 'Archive' : '归档'}" />
      <GlassMenuItem value="new" label="${isEn.value ? 'New folder…' : '新建文件夹…'}" />
    </GlassMenuSubContent>
  </GlassMenuSub>
  <GlassMenuSeparator />
  <GlassMenuItem value="delete" icon="trash" label="${isEn.value ? 'Delete' : '删除'}" destructive />
</GlassMenu>`,
)
</script>

<style scoped>
.mn-basic {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 576px;
  min-height: 344px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mn-basic-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  transform: translate(-50%, -50%);
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.mn-basic-grid__cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.mn-basic-grid__cell::before,
.mn-basic-grid__cell::after {
  content: '';
  position: absolute;
  background: rgba(0, 0, 0, 0.1);
}

.mn-basic-grid__cell::before {
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
}

.mn-basic-grid__cell::after {
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
}

:global(.dark .mn-basic-grid__cell::before),
:global(.dark .mn-basic-grid__cell::after),
:global(.lg-theme-dark .mn-basic-grid__cell::before),
:global(.lg-theme-dark .mn-basic-grid__cell::after) {
  background: rgba(255, 255, 255, 0.1);
}
</style>

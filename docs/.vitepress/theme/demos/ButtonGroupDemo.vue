<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="310"
    show-tempo
    filename="glass-button-group-basic.vue"
    :code="snippet"
  >
    <div class="bg-hero">
      <div class="bg-hero-grid" aria-hidden="true">
        <span
          v-for="(opacity, i) in gridCells"
          :key="i"
          class="bg-hero-grid__cell"
          :style="{ opacity }"
        />
      </div>

      <GlassButtonGroup :label="isEn ? 'Message' : '消息操作'">
        <!-- 1. Dark tinted Back pill: square icon at rest, expands on hover/focus -->
        <GlassButtonGroup color="#171717" :size="size" :label="isEn ? 'Navigation' : '返回'">
          <GlassButtonGroupItem
            icon="arrow-left"
            :reveal="isEn ? 'Back' : '返回'"
            @click="notify(isEn ? 'Back to inbox' : '返回收件箱')"
          />
        </GlassButtonGroup>

        <!-- 2. White tinted Archive + Report pill: labels open on >= 440px, hover-reveal on narrow screens -->
        <GlassButtonGroup :size="size" :label="isEn ? 'Message actions' : '主要操作'">
          <GlassButtonGroupItem
            icon="archive"
            :reveal="isEn ? 'Archive' : '归档'"
            class="bg-hero-open"
            @click="notify(isEn ? 'Message archived' : '已归档消息')"
          />
          <GlassButtonGroupItem
            icon="flag"
            :reveal="isEn ? 'Report' : '举报'"
            class="bg-hero-open"
            @click="notify(isEn ? 'Reported message' : '已举报该消息')"
          />
        </GlassButtonGroup>

        <!-- 3. Clear glass Snooze pill: bends the grid/wallpaper behind it -->
        <GlassButtonGroup material="clear" :size="size" :label="isEn ? 'Schedule' : '稍后处理'">
          <GlassButtonGroupItem
            icon="clock"
            :reveal="isEn ? 'Snooze' : '稍后'"
            @click="notify(isEn ? 'Snoozed until tomorrow' : '已推迟至明天提醒')"
          />
        </GlassButtonGroup>

        <!-- 4. White tinted More (...) pill wrapped in GlassMenu: its glass grows directly into the menu -->
        <GlassMenu
          align="end"
          :label="isEn ? 'More' : '更多操作'"
          :items="moreItems"
          @select="onMoreSelect"
        >
          <template #anchor>
            <GlassButtonGroup :size="size" :label="isEn ? 'More' : '更多'">
              <GlassButtonGroupItem
                icon="ellipsis"
                :label="isEn ? 'More' : '更多'"
                icon-only
                popup-trigger
              />
            </GlassButtonGroup>
          </template>
        </GlassMenu>
      </GlassButtonGroup>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in (['sm', 'md', 'lg'] as const)"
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
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassMenu,
  toast,
  type GlassMenuEntry,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const size = ref<'sm' | 'md' | 'lg'>('md')

const COLS = 13
const ROWS = 7
const gridCells = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Number(Math.min(1, Math.max(0, (1 - distance) / 0.45)).toFixed(3))
})

const moreItems = computed<GlassMenuEntry[]>(() =>
  isEn.value
    ? [
        { value: 'read', label: 'Mark as read', icon: 'mail-open' },
        { value: 'tag', label: 'Add label', icon: 'tag' },
        { value: 'mute', label: 'Mute thread', icon: 'bell-off' },
        { value: 'sep', type: 'separator' },
        { value: 'delete', label: 'Delete', icon: 'trash', destructive: true },
      ]
    : [
        { value: 'read', label: '标为已读', icon: 'mail-open' },
        { value: 'tag', label: '添加标签', icon: 'tag' },
        { value: 'mute', label: '静音会话', icon: 'bell-off' },
        { value: 'sep', type: 'separator' },
        { value: 'delete', label: '删除', icon: 'trash', destructive: true },
      ],
)

function notify(msg: string) {
  toast.show(msg)
}

function onMoreSelect(item: GlassMenuEntry) {
  if (item.destructive) {
    toast.error(isEn.value ? 'Deleted message' : '已删除该消息')
  } else {
    toast.show(`${item.label}`)
  }
}

const snippet = computed(() => {
  const sizeAttr = size.value === 'md' ? '' : ` size="${size.value}"`
  return `<GlassButtonGroup label="${isEn.value ? 'Message' : '消息操作'}">
  <GlassButtonGroup color="#171717"${sizeAttr}>
    <GlassButtonGroupItem icon="arrow-left" reveal="${isEn.value ? 'Back' : '返回'}" />
  </GlassButtonGroup>
  <GlassButtonGroup${sizeAttr}>
    <GlassButtonGroupItem icon="archive" reveal="${isEn.value ? 'Archive' : '归档'}" class="bg-hero-open" />
    <GlassButtonGroupItem icon="flag" reveal="${isEn.value ? 'Report' : '举报'}" class="bg-hero-open" />
  </GlassButtonGroup>
  <GlassButtonGroup material="clear"${sizeAttr}>
    <GlassButtonGroupItem icon="clock" reveal="${isEn.value ? 'Snooze' : '稍后'}" />
  </GlassButtonGroup>
  <GlassMenu align="end" label="${isEn.value ? 'More' : '更多'}" :items="moreItems">
    <template #anchor>
      <GlassButtonGroup${sizeAttr}>
        <GlassButtonGroupItem icon="ellipsis" label="${isEn.value ? 'More' : '更多'}" icon-only popup-trigger />
      </GlassButtonGroup>
    </template>
  </GlassMenu>
</GlassButtonGroup>`
})
</script>

<style scoped>
.bg-hero {
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 576px;
  min-height: 248px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bg-hero-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  transform: translate(-50%, -50%);
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.bg-hero-grid__cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.bg-hero-grid__cell::before,
.bg-hero-grid__cell::after {
  content: '';
  position: absolute;
  background: rgba(0, 0, 0, 0.1);
}

.bg-hero-grid__cell::before {
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
}

.bg-hero-grid__cell::after {
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
}

:global(.dark .bg-hero-grid__cell::before),
:global(.dark .bg-hero-grid__cell::after),
:global(.lg-theme-dark .bg-hero-grid__cell::before),
:global(.lg-theme-dark .bg-hero-grid__cell::after) {
  background: rgba(255, 255, 255, 0.1);
}

/* Keep Archive & Report labels open when there is room (>= 440px), collapse to hover-reveal icons on phones */
@container (min-width: 440px) {
  .bg-hero-open {
    --glass-open: 1;
  }
}
</style>

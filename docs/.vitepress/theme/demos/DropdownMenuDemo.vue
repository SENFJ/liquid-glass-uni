<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="310"
    show-tempo
    filename="glass-dropdown-morph.vue"
    :code="snippet"
  >
    <div class="dd-studio">
      <!-- 模拟文档顶部工具栏：菜单从按钮直接膨出（stretch vs morph） -->
      <div class="dd-bar">
        <div class="dd-doc">
          <span class="dd-doc__dot" />
          <div class="dd-doc__copy">
            <strong>liquid-glass-spec.md</strong>
            <span>{{ isEn ? 'Synced · WebGL2 Shader Spec' : '已自动同步 · 光学折射规范' }}</span>
          </div>
        </div>

        <GlassDropdownMenu
          :label="isEn ? 'Actions' : '更多操作'"
          :items="menuItems"
          :align="align"
          :from="from"
          :over="overMode === 'none' ? undefined : overMode"
          @select="onSelect"
        />
      </div>

      <div class="dd-log">
        <span class="dd-log__k">{{ isEn ? 'Last command' : '最近执行命令' }}</span>
        <strong class="dd-log__v">
          {{
            lastAction ||
            (isEn ? 'Click Actions to test stretch vs morph' : '点击右上角「更多操作」体验菜单生长')
          }}
        </strong>
      </div>

      <p class="dd-note">
        {{
          isEn
            ? 'Switch between stretch (default) and morph (over="center" / "edge") below to compare how the glass body unfolds.'
            : '切换下方展开方式对比「stretch 颈部拉伸」与「morph 形态变形」两种物理展开模式。'
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Mode' : '展开' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="m in ([
              { v: 'none', zh: 'stretch', en: 'stretch' },
              { v: 'center', zh: '居中变形', en: 'center' },
              { v: 'edge', zh: '边缘变形', en: 'edge' },
            ] as const)"
            :key="m.v"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': overMode === m.v }"
            @click="overMode = m.v"
          >
            {{ isEn ? m.en : m.zh }}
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
        <label>from</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="f in (['top', 'bottom'] as const)"
            :key="f"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': from === f }"
            @click="from = f"
          >
            {{ f }}
          </button>
        </div>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassDropdownMenu, toast, type GlassMenuEntry } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const align = ref<'start' | 'center' | 'end'>('end')
const from = ref<'top' | 'bottom'>('top')
const overMode = ref<'none' | 'center' | 'edge'>('none')
const lastAction = ref('')

const menuItems = computed<GlassMenuEntry[]>(() =>
  isEn.value
    ? [
        { value: 'new', label: 'New page', icon: 'plus', shortcut: '⌘N' },
        { value: 'notify', label: 'Send alert', icon: 'bell', shortcut: '⌘T' },
        { value: 'sep', separator: true },
        { value: 'settings', label: 'Preferences', icon: 'settings', shortcut: '⌘,' },
      ]
    : [
        { value: 'new', label: '新建页面', icon: 'plus', shortcut: '⌘N' },
        { value: 'notify', label: '推送通知', icon: 'bell', shortcut: '⌘T' },
        { value: 'sep', separator: true },
        { value: 'settings', label: '偏好设置', icon: 'settings', shortcut: '⌘,' },
      ],
)

function onSelect(item: GlassMenuEntry) {
  if (!item.label) return
  lastAction.value = `${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}`
  toast.show(isEn.value ? `Executed: ${item.label}` : `执行操作：${item.label}`)
}

const snippet = computed(
  () => `<GlassDropdownMenu
  label="${isEn.value ? 'Actions' : '更多操作'}"
  :items="menuItems"
  align="${align.value}"
  from="${from.value}"${overMode.value !== 'none' ? `\n  over="${overMode.value}"` : ''}
/>`,
)
</script>

<style scoped>
.dd-studio {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dd-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px 12px 16px;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.8);
}

.dd-doc {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dd-doc__dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.dd-doc__copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dd-doc__copy strong {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: #0f172a;
}

.dd-doc__copy span {
  font-size: 11px;
  color: #64748b;
}

.dd-log {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.04);
  font-size: 12px;
}

.dd-log__k {
  color: #64748b;
}

.dd-log__v {
  font-weight: 600;
  color: #1e293b;
}

.dd-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark .dd-bar),
:global(.dark .dd-bar) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .dd-log),
:global(.dark .dd-log) {
  background: rgba(255, 255, 255, 0.05);
}

:global(.lg-theme-dark .dd-doc__copy strong),
:global(.dark .dd-doc__copy strong),
:global(.lg-theme-dark .dd-log__v),
:global(.dark .dd-log__v) {
  color: #f8fafc;
}

:global(.lg-theme-dark .dd-doc__copy span),
:global(.dark .dd-doc__copy span),
:global(.lg-theme-dark .dd-log__k),
:global(.dark .dd-log__k),
:global(.lg-theme-dark .dd-note),
:global(.dark .dd-note) {
  color: rgba(248, 250, 252, 0.64);
}
</style>

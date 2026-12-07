<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="330"
    show-tempo
    filename="glass-menu-nested.vue"
    :code="snippet"
  >
    <div class="mn-studio">
      <!-- 实时联动的设计画布：在菜单里勾选“网格线 / 智能参考线”会实时改变画布图层！ -->
      <div class="mn-viewport" :class="{ 'mn-viewport--grid': showGrid }">
        <div v-if="showGuides" class="mn-guide mn-guide--h" aria-hidden="true" />
        <div v-if="showGuides" class="mn-guide mn-guide--v" aria-hidden="true" />

        <div class="mn-toolbar">
          <span class="mn-pill">
            {{ quality === 'high' ? 'WebGL2 · HQ' : 'Eco · 30fps' }}
          </span>
          <div class="mn-triggers">
            <!-- 组合式完整菜单（保留 E2E 选择器：文档菜单 / 智能参考线 / 删除文件） -->
            <GlassMenu :label="isEn ? 'Document Menu' : '文档菜单'" :align="align" :width="248">
              <GlassMenuGroup>
                <GlassMenuLabel :text="isEn ? 'Viewport' : '视图显示'" />
                <GlassMenuCheckboxItem
                  v-model="showGrid"
                  value="grid"
                  :label="isEn ? 'Show grid' : '显示网格线'"
                />
                <GlassMenuCheckboxItem
                  v-model="showGuides"
                  value="guides"
                  :label="isEn ? 'Smart guides' : '智能参考线'"
                />
              </GlassMenuGroup>
              <GlassMenuSeparator />
              <GlassMenuRadioGroup v-model="quality" :label="isEn ? 'Render Quality' : '渲染质量'">
                <GlassMenuLabel :text="isEn ? 'Optical quality' : '光学质量'" />
                <GlassMenuRadioItem value="high" :label="isEn ? 'High WebGL2' : '高精 WebGL2'" />
                <GlassMenuRadioItem value="eco" :label="isEn ? 'Eco Mode' : '节能模式'" />
              </GlassMenuRadioGroup>
              <GlassMenuSeparator />
              <GlassMenuSub>
                <GlassMenuSubTrigger :label="isEn ? 'Move to folder' : '移动到文件夹'" />
                <GlassMenuSubContent :label="isEn ? 'Move to folder' : '移动到文件夹'">
                  <GlassMenuItem
                    value="fav"
                    :label="isEn ? 'Favorites' : '收藏夹'"
                    icon="sparkle"
                    @select="toast.show(isEn ? 'Moved to Favorites' : '已移入收藏夹')"
                  />
                  <GlassMenuItem
                    value="archive"
                    :label="isEn ? 'Archive' : '归档'"
                    icon="settings"
                    @select="toast.show(isEn ? 'Moved to Archive' : '已移入归档')"
                  />
                </GlassMenuSubContent>
              </GlassMenuSub>
              <GlassMenuSeparator />
              <GlassMenuItem
                value="delete"
                :label="isEn ? 'Delete file' : '删除文件'"
                icon="close"
                shortcut="⌘⌫"
                destructive
                @select="toast.error(isEn ? 'Destructive delete triggered' : '已触发危险删除操作')"
              />
            </GlassMenu>

            <!-- 快捷数组菜单（支持嵌套 children） -->
            <GlassMenu
              :label="isEn ? 'Quick Array Menu' : '快捷数组菜单'"
              :align="align"
              :items="quickItems"
              @select="(item) => toast.show(isEn ? `Selected: ${item.label}` : `选中：${item.label}`)"
            />
          </div>
        </div>

        <div class="mn-status">
          {{
            isEn
              ? `Grid: ${showGrid ? 'On' : 'Off'} · Guides: ${showGuides ? 'On' : 'Off'} · Quality: ${quality}`
              : `网格：${showGrid ? '开' : '关'} · 参考线：${showGuides ? '开' : '关'} · 质量：${quality}`
          }}
        </div>
      </div>
    </div>

    <template #controls>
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
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassMenu,
  GlassMenuCheckboxItem,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  toast,
  type GlassMenuEntry,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const align = ref<'start' | 'center' | 'end'>('center')
const showGrid = ref(true)
const showGuides = ref(false)
const quality = ref('high')

const quickItems = computed<GlassMenuEntry[]>(() =>
  isEn.value
    ? [
        { value: 'lbl', type: 'label', label: 'Quick Actions' },
        { value: 'share', label: 'Share link', icon: 'sparkle', shortcut: '⌘S' },
        {
          value: 'export',
          label: 'Export format',
          icon: 'settings',
          children: [
            { value: 'png', label: 'Export PNG (2×)' },
            { value: 'svg', label: 'Export SVG Vector' },
          ],
        },
        { value: 'sep', separator: true },
        { value: 'remove', label: 'Clear canvas', icon: 'close', destructive: true },
      ]
    : [
        { value: 'lbl', type: 'label', label: '快速操作' },
        { value: 'share', label: '分享链接', icon: 'sparkle', shortcut: '⌘S' },
        {
          value: 'export',
          label: '导出格式',
          icon: 'settings',
          children: [
            { value: 'png', label: '导出 PNG (2×)' },
            { value: 'svg', label: '导出 SVG 矢量' },
          ],
        },
        { value: 'sep', separator: true },
        { value: 'remove', label: '清空画布', icon: 'close', destructive: true },
      ],
)

const snippet = computed(
  () => `<GlassMenu label="${isEn.value ? 'Document Menu' : '文档菜单'}" align="${align.value}" :width="248">
  <GlassMenuGroup>
    <GlassMenuLabel text="${isEn.value ? 'Viewport' : '视图显示'}" />
    <GlassMenuCheckboxItem v-model="showGrid" value="grid" label="${isEn.value ? 'Show grid' : '显示网格线'}" />
    <GlassMenuCheckboxItem v-model="showGuides" value="guides" label="${isEn.value ? 'Smart guides' : '智能参考线'}" />
  </GlassMenuGroup>
  <GlassMenuSeparator />
  <GlassMenuRadioGroup v-model="quality" label="${isEn.value ? 'Render Quality' : '渲染质量'}">
    <GlassMenuRadioItem value="high" label="${isEn.value ? 'High WebGL2' : '高精 WebGL2'}" />
    <GlassMenuRadioItem value="eco" label="${isEn.value ? 'Eco Mode' : '节能模式'}" />
  </GlassMenuRadioGroup>
  <GlassMenuSeparator />
  <GlassMenuSub>
    <GlassMenuSubTrigger label="${isEn.value ? 'Move to folder' : '移动到文件夹'}" />
    <GlassMenuSubContent label="${isEn.value ? 'Move to folder' : '移动到文件夹'}">
      <GlassMenuItem value="fav" label="${isEn.value ? 'Favorites' : '收藏夹'}" icon="sparkle" />
    </GlassMenuSubContent>
  </GlassMenuSub>
  <GlassMenuSeparator />
  <GlassMenuItem value="delete" label="${isEn.value ? 'Delete file' : '删除文件'}" shortcut="⌘⌫" destructive />
</GlassMenu>`,
)
</script>

<style scoped>
.mn-studio {
  width: 100%;
  max-width: 560px;
}

.mn-viewport {
  position: relative;
  isolation: isolate;
  padding: 20px;
  min-height: 220px;
  border-radius: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 28px;
}

.mn-viewport--grid {
  background-image:
    linear-gradient(to right, rgba(37, 99, 235, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(37, 99, 235, 0.06) 1px, transparent 1px);
  background-size: 24px 24px;
}

.mn-guide {
  position: absolute;
  pointer-events: none;
  z-index: 0;
  background: rgba(244, 63, 94, 0.45);
}

.mn-guide--h {
  left: 16px;
  right: 16px;
  top: 50%;
  height: 1px;
}

.mn-guide--v {
  top: 16px;
  bottom: 16px;
  left: 50%;
  width: 1px;
}

.mn-toolbar {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mn-pill {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.11);
  color: #2563eb;
}

.mn-triggers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mn-status {
  position: relative;
  z-index: 1;
  align-self: center;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.055);
  font-size: 12px;
  color: #475569;
}

:global(.lg-theme-dark .mn-viewport),
:global(.dark .mn-viewport) {
  background-color: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .mn-status),
:global(.dark .mn-status) {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(248, 250, 252, 0.78);
}
</style>

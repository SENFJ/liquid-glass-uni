<template>
  <div v-if="showBar" class="lg-doc-topbar">
    <span class="lg-doc-topbar__cat">{{ categoryLabel }}</span>

    <div class="lg-doc-topbar__actions">
      <button
        type="button"
        class="lg-doc-chip"
        :class="{ 'lg-doc-chip--ok': copied }"
        @click="copyPageText"
      >
        <svg
          v-if="!copied"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <svg
          v-else
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.3"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{{ copied ? (isEn ? 'Copied' : '已复制') : isEn ? 'Copy page' : '复制本页' }}</span>
      </button>

      <a :href="withBase('/llms.txt')" target="_blank" rel="noreferrer" class="lg-doc-chip">
        <span>llms.txt</span>
      </a>

      <a :href="sourceUrl" target="_blank" rel="noreferrer" class="lg-doc-chip">
        <span>{{ isEn ? 'Source ↗' : '源码 ↗' }}</span>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { page, lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const copied = ref(false)

const relPath = computed(() => page.value.relativePath || '')

const showBar = computed(() => {
  const p = relPath.value
  return !!p && p !== 'index.md' && p !== 'en/index.md'
})

const categoryLabel = computed(() => {
  const p = relPath.value
  if (p.includes('components/')) return isEn.value ? 'Components' : '组件文档'
  if (p.includes('platforms/')) return isEn.value ? 'Platforms' : '多端适配'
  if (p.includes('changelog')) return isEn.value ? 'Release Notes' : '更新日志'
  return isEn.value ? 'Guide' : '使用指南'
})

const COMPONENT_SOURCE: Record<string, string> = {
  'button.md': 'packages/liquid-glass/src/components/GlassButton.vue',
  'action-button.md': 'packages/liquid-glass/src/components/GlassActionButton.vue',
  'tabs.md': 'packages/liquid-glass/src/components/GlassTabs.vue',
  'lens.md': 'packages/liquid-glass/src/components/GlassLens.vue',
  'badge.md': 'packages/liquid-glass/src/components/GlassBadge.vue',
  'slide-to-confirm.md': 'packages/liquid-glass/src/components/GlassSlideToConfirm.vue',
  'card.md': 'packages/liquid-glass/src/components/GlassCard.vue',
  'button-group.md': 'packages/liquid-glass/src/components/GlassButtonGroup.vue',
  'switch.md': 'packages/liquid-glass/src/components/GlassSwitch.vue',
  'checkbox.md': 'packages/liquid-glass/src/components/GlassCheckbox.vue',
  'slider.md': 'packages/liquid-glass/src/components/GlassRangeSlider.vue',
  'input.md': 'packages/liquid-glass/src/components/GlassInput.vue',
  'search.md': 'packages/liquid-glass/src/components/GlassSearch.vue',
  'select.md': 'packages/liquid-glass/src/components/GlassSelect.vue',
  'dialog.md': 'packages/liquid-glass/src/components/GlassDialog.vue',
  'popover.md': 'packages/liquid-glass/src/components/GlassPopover.vue',
  'dropdown-menu.md': 'packages/liquid-glass/src/components/GlassDropdownMenu.vue',
  'menu.md': 'packages/liquid-glass/src/components/GlassMenu.vue',
  'accordion.md': 'packages/liquid-glass/src/components/GlassAccordion.vue',
  'toast.md': 'packages/liquid-glass/src/components/GlassToaster.vue',
  'sweep.md': 'packages/liquid-glass/src/render/glass-sweep.ts',
}

const sourceUrl = computed(() => {
  const p = relPath.value
  const file = p.split('/').pop() || ''
  if (p.includes('components/') && COMPONENT_SOURCE[file]) {
    return `https://github.com/SENFJ/liquid-glass-uni/blob/main/${COMPONENT_SOURCE[file]}`
  }
  return `https://github.com/SENFJ/liquid-glass-uni/blob/main/docs/${p}`
})

async function copyPageText() {
  if (typeof document === 'undefined' || typeof navigator === 'undefined') return
  try {
    const docEl = document.querySelector('.vp-doc')
    const raw = docEl ? (docEl as HTMLElement).innerText.trim() : document.title
    const header = `# ${page.value.title || document.title}\nSource: ${sourceUrl.value}\n\n`
    await navigator.clipboard.writeText(header + raw)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    /* ignore clipboard permission error */
  }
}
</script>

<style scoped>
.lg-doc-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 14px;
}

.lg-doc-topbar__cat {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-3);
}

.lg-doc-topbar__actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.lg-doc-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 500;
  text-decoration: none !important;
  cursor: pointer;
  transition: all 0.15s ease;
}

.lg-doc-chip:hover {
  border-color: rgba(0, 113, 227, 0.28);
  color: var(--vp-c-brand-1);
}

.lg-doc-chip--ok {
  color: #10b981 !important;
  border-color: rgba(16, 185, 129, 0.32);
  background: rgba(16, 185, 129, 0.08);
}
</style>

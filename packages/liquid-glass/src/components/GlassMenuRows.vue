<template>
  <view class="lg-menu-rows">
    <view v-for="(item, i) in items" :key="item.value">
      <GlassMenuSeparator v-if="item.type === 'separator' || item.separator" />
      <GlassMenuLabel v-else-if="item.type === 'label'" :text="item.label || ''" />
      <GlassMenuSub v-else-if="item.children?.length" :disabled="item.disabled">
        <GlassMenuSubTrigger :label="item.label || ''" :disabled="item.disabled">
          <view class="lg-menu-branch-caption">
            <GlassIcon v-if="item.icon" :name="item.icon" :size="16" />
            <view>
              {{ item.label }}
              <text v-if="item.description" class="lg-menu-detail">{{ item.description }}</text>
            </view>
          </view>
        </GlassMenuSubTrigger>
        <GlassMenuSubContent :label="item.label">
          <ChildRows :items="item.children" :checks="checks" @choose="forward" />
        </GlassMenuSubContent>
      </GlassMenuSub>
      <GlassMenuItem
        v-else
        managed
        :value="item.value"
        :label="item.label"
        :description="item.description"
        :role="roleFor(item)"
        :checked="marked(item)"
        :disabled="item.disabled"
        :destructive="item.destructive"
        :icon="item.icon"
        :shortcut="item.shortcut"
        :index="i"
        @select="emit('choose', item, items)"
      />
    </view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import ChildRows from './GlassMenuRows.vue'
import GlassMenuSub from './GlassMenuSub.vue'
import GlassMenuSubContent from './GlassMenuSubContent.vue'
import GlassMenuSubTrigger from './GlassMenuSubTrigger.vue'
import GlassIcon from './GlassIcon.vue'
import GlassMenuItem from './GlassMenuItem.vue'
import GlassMenuSeparator from './GlassMenuSeparator.vue'
import GlassMenuLabel from './GlassMenuLabel.vue'
import type { GlassMenuEntry } from '../logic/items'
const p = defineProps<{
  items: GlassMenuEntry[]
  selected?: string
  selectable?: boolean
  checks?: Record<string, boolean>
}>()
const emit = defineEmits<{ choose: [GlassMenuEntry, GlassMenuEntry[]] }>()
function forward(item: GlassMenuEntry, items: GlassMenuEntry[]) {
  emit('choose', item, items)
}
function marked(item: GlassMenuEntry) {
  return p.selectable ? p.selected === item.value : (p.checks?.[item.value] ?? !!item.checked)
}
function roleFor(item: GlassMenuEntry) {
  if (p.selectable) return 'option'
  if (item.type === 'radio') return 'menuitemradio'
  if (item.type === 'checkbox') return 'menuitemcheckbox'
  return 'menuitem'
}
</script>
<style>@import '../static/menu.css';</style>
<style>
.lg-menu-branch-caption {
  display: flex;
  align-items: center;
  gap: 9px;
}
</style>

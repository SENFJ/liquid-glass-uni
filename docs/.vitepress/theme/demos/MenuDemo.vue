<template>
  <DemoStage default-wallpaper="aurora" :min-height="260" show-tempo :code="snippet">
    <div class="lg-demo-row">
      <!-- 组合式完整菜单（含嵌套子菜单、复选、单选组、危险操作） -->
      <GlassMenu label="文档菜单" :align="align" :width="248">
        <GlassMenuGroup>
          <GlassMenuLabel text="视图显示" />
          <GlassMenuCheckboxItem v-model="showGrid" value="grid" label="显示网格线" />
          <GlassMenuCheckboxItem v-model="showGuides" value="guides" label="智能参考线" />
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuRadioGroup v-model="quality" label="渲染质量">
          <GlassMenuLabel text="光学质量" />
          <GlassMenuRadioItem value="high" label="高精 WebGL2" />
          <GlassMenuRadioItem value="eco" label="节能模式" />
        </GlassMenuRadioGroup>
        <GlassMenuSeparator />
        <GlassMenuSub>
          <GlassMenuSubTrigger label="移动到文件夹" />
          <GlassMenuSubContent label="移动到文件夹">
            <GlassMenuItem value="fav" label="收藏夹" icon="sparkle" @select="toast.show('已移入收藏夹')" />
            <GlassMenuItem value="archive" label="归档" icon="settings" @select="toast.show('已移入归档')" />
          </GlassMenuSubContent>
        </GlassMenuSub>
        <GlassMenuSeparator />
        <GlassMenuItem
          value="delete"
          label="删除文件"
          icon="close"
          shortcut="⌘⌫"
          destructive
          @select="toast.error('已触发危险删除操作')"
        />
      </GlassMenu>

      <!-- 快捷数组菜单（支持嵌套 children） -->
      <GlassMenu
        label="快捷数组菜单"
        :align="align"
        :items="quickItems"
        @select="(item) => toast.show(`选中：${item.label}`)"
      />
    </div>
    <p class="lg-demo-note">
      网格：{{ showGrid ? '开' : '关' }} · 参考线：{{ showGuides ? '开' : '关' }} · 质量：{{ quality }}
    </p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>对齐</label>
        <select v-model="align">
          <option value="start">start</option>
          <option value="center">center</option>
          <option value="end">end</option>
        </select>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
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

const align = ref<'start' | 'center' | 'end'>('center')
const showGrid = ref(true)
const showGuides = ref(false)
const quality = ref('high')

const quickItems: GlassMenuEntry[] = [
  { value: 'lbl', type: 'label', label: '快速操作' },
  { value: 'share', label: '分享链接', icon: 'sparkle', shortcut: '⌘S' },
  {
    value: 'export',
    label: '导出格式',
    icon: 'settings',
    children: [
      { value: 'png', label: 'PNG 图片' },
      { value: 'svg', label: 'SVG 矢量' },
    ],
  },
  { value: 'sep', separator: true },
  { value: 'del', label: '永久删除', icon: 'close', destructive: true },
]

const snippet = computed(
  () => `<GlassMenu label="文档菜单" align="${align.value}">
  <GlassMenuGroup>
    <GlassMenuLabel text="视图显示" />
    <GlassMenuCheckboxItem v-model="showGrid" value="grid" label="显示网格线" />
  </GlassMenuGroup>
  <GlassMenuSeparator />
  <GlassMenuRadioGroup v-model="quality" label="渲染质量">
    <GlassMenuRadioItem value="high" label="高精 WebGL2" />
    <GlassMenuRadioItem value="eco" label="节能模式" />
  </GlassMenuRadioGroup>
  <GlassMenuSeparator />
  <GlassMenuSub>
    <GlassMenuSubTrigger label="移动到文件夹" />
    <GlassMenuSubContent label="移动到文件夹">
      <GlassMenuItem value="fav" label="收藏夹" />
    </GlassMenuSubContent>
  </GlassMenuSub>
  <GlassMenuSeparator />
  <GlassMenuItem value="delete" label="删除文件" destructive />
</GlassMenu>`,
)
</script>

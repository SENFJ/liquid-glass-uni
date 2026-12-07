<template>
  <DemoStage default-wallpaper="aurora" :min-height="240" show-tempo>
    <div class="lg-demo-row">
      <GlassDialog
        title="确认启用液态玻璃主题？"
        description="所有组件将共享同一个 WebGL2 渲染管线；当设备不支持 WebGL2 时会自动降级为精致的 CSS 玻璃态。"
        trigger-label="GlassDialog 弹窗"
        @confirm="toast.success('已确认弹窗操作')"
        @cancel="toast.show('已取消')"
      />
      <GlassPopover label="GlassPopover 气泡">
        <GlassPopoverTitle text="光学浮层变形" />
        <GlassPopoverDescription text="浮层从触发器以液态拉伸或形态变形展开，关闭时优雅回缩。" />
        <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
          <GlassPopoverClose size="sm" />
        </div>
      </GlassPopover>
      <GlassDropdownMenu
        label="GlassDropdownMenu"
        :items="menuItems"
        @select="(item) => toast.show(`点击菜单项：${item.label}`)"
      />
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import {
  GlassDialog,
  GlassDropdownMenu,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
  toast,
  type GlassMenuEntry,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const menuItems: GlassMenuEntry[] = [
  { value: 'new', label: '新建页面', icon: 'plus', shortcut: '⌘N' },
  { value: 'notify', label: '测试通知', icon: 'bell', shortcut: '⌘T' },
  { value: 'sep', separator: true },
  { value: 'settings', label: '偏好设置', icon: 'settings', shortcut: '⌘,' },
]
</script>

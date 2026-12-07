<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="236"
    filename="glass-dialog-variants.vue"
    :code="snippet"
  >
    <div class="dv-row">
      <!-- 1. Alert 强制确认弹窗 -->
      <GlassDialog
        variant="alert"
        destructive
        :title="isEn ? 'Reset local tokens?' : '重置本地主题配置？'"
        :description="
          isEn
            ? 'Backdrop tap is disabled in alert mode. Confirm or cancel explicitly.'
            : 'alert 模式下禁止点击遮罩关闭，必须明确选择确认或取消。'
        "
        :trigger-label="isEn ? 'Alert (destructive)' : '强制确认 Alert'"
        :confirm-label="isEn ? 'Reset' : '确认重置'"
        @confirm="toast.success(isEn ? 'Tokens reset' : '已重置配置')"
      >
        <template #icon>
          <GlassDialogIcon name="bell" />
        </template>
      </GlassDialog>

      <!-- 2. 自定义表单插槽弹窗 -->
      <GlassDialog
        v-model:open="formOpen"
        :title="isEn ? 'Rename project' : '重命名项目'"
        :description="isEn ? 'Enter a new display title for your workspace.' : '输入新的工作区名称后保存生效。'"
        :trigger-label="isEn ? 'Form dialog' : '表单插槽弹窗'"
        @confirm="saveName"
      >
        <div class="dv-form">
          <GlassInput
            v-model="projectName"
            size="md"
            :clearable="false"
            :placeholder="isEn ? 'Project name' : '输入项目名称'"
          />
        </div>
      </GlassDialog>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassDialog, GlassDialogIcon, GlassInput, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const formOpen = ref(false)
const projectName = ref('liquid-glass-uni')

function saveName() {
  toast.success(isEn.value ? `Renamed to ${projectName.value}` : `已重命名为：${projectName.value}`)
}

const snippet = `<!-- 强制确认 Alert（禁用遮罩点击 + 危险红主按钮） -->
<GlassDialog
  variant="alert"
  destructive
  title="重置本地主题配置？"
  description="alert 模式下禁止点击遮罩关闭。"
  trigger-label="强制确认 Alert"
  confirm-label="确认重置"
/>

<!-- 自定义表单插槽弹窗 -->
<GlassDialog title="重命名项目" trigger-label="表单插槽弹窗" @confirm="save">
  <GlassInput v-model="name" size="md" :clearable="false" />
</GlassDialog>`
</script>

<style scoped>
.dv-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.dv-form {
  width: 100%;
  margin-top: 8px;
}
</style>

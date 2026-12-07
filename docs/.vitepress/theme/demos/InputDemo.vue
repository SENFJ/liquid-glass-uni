<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="330"
    filename="glass-input-workspace.vue"
    :code="snippet"
  >
    <div class="inp-studio">
      <!-- 实时域名地址栏预览 -->
      <div class="inp-preview">
        <span class="inp-preview__dot" :class="{ 'inp-preview__dot--err': hasSpace }" />
        <code class="inp-preview__url">https://{{ domain || 'liquid-glass' }}.dev</code>
        <button type="button" class="inp-sample-btn" @click="fillInvalid">
          {{ isEn ? 'Test invalid' : '填入非法示例' }}
        </button>
      </div>

      <div class="inp-box">
        <GlassInput
          v-model="domain"
          :label="isEn ? 'Workspace subdomain' : '工作区专属域名'"
          placeholder="liquid-glass"
          start="https://"
          end=".dev"
          :size="size"
          :material="material"
          :clearable="clearable"
          :password="password"
          :check="validateDomain"
          @confirm="(v) => toast.success(isEn ? `Bound https://${v}.dev` : `已绑定域名：https://${v}.dev`)"
        />
      </div>

      <p class="inp-note">
        {{
          isEn
            ? 'Type any text to bud out the glass clear droplet on the right; enter a space and press Enter to trigger shake validation.'
            : '输入文字时右侧自动析出液态清除水滴；包含空格失焦或回车可触发弹性抖动校验。'
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="clearable" type="checkbox" /> {{ isEn ? 'Clearable' : '可清除' }}</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="password" type="checkbox" /> {{ isEn ? 'Password' : '密码模式' }}</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassInput, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const domain = ref('')
const size = ref<'sm' | 'md' | 'lg'>('lg')
const material = ref<'clear' | 'tinted'>('clear')
const clearable = ref(true)
const password = ref(false)

const hasSpace = computed(() => domain.value.includes(' '))

function validateDomain(v: string) {
  if (v && v.includes(' ')) {
    return isEn.value ? 'Subdomain cannot contain spaces' : '域名中不能包含空格'
  }
  return undefined
}

function fillInvalid() {
  domain.value = 'bad domain'
  toast.show(
    isEn.value ? 'Focus the input and press Enter to test shake' : '聚焦输入框并按回车即可查看抖动校验',
  )
}

const snippet = computed(
  () => `<GlassInput
  v-model="domain"
  label="${isEn.value ? 'Workspace subdomain' : '工作区专属域名'}"
  placeholder="liquid-glass"
  start="https://"
  end=".dev"
  size="${size.value}"
  material="${material.value}"
  :clearable="${clearable.value}"${password.value ? '\n  password' : ''}
  :check="(v) => (v.includes(' ') ? '${isEn.value ? 'No spaces allowed' : '域名不能包含空格'}' : undefined)"
/>`,
)
</script>

<style scoped>
.inp-studio {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.inp-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px 9px 14px;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.76);
}

.inp-preview__dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #10b981;
  flex-shrink: 0;
}

.inp-preview__dot--err {
  background: #ef4444;
}

.inp-preview__url {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: #1e293b;
  background: transparent;
  padding: 0;
}

.inp-sample-btn {
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #ffffff;
  color: #475569;
  border-radius: 8px;
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.inp-sample-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.inp-box {
  width: 100%;
}

.inp-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark) .inp-preview,
:global(.dark) .inp-preview {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark) .inp-preview__url,
:global(.dark) .inp-preview__url {
  color: #e2e8f0;
}

:global(.lg-theme-dark) .inp-sample-btn,
:global(.dark) .inp-sample-btn {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
  color: #cbd5e1;
}

:global(.lg-theme-dark) .inp-note,
:global(.dark) .inp-note {
  color: rgba(248, 250, 252, 0.64);
}
</style>

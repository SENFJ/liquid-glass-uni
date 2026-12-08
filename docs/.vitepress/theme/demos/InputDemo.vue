<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="292"
    filename="glass-input-workspace.vue"
    :code="snippet"
  >
    <div class="inp-stage">
      <div class="inp-grid" aria-hidden="true" />

      <div class="inp-studio">
        <div class="inp-meta">
          <span class="inp-url">
            <span class="inp-dot" :class="{ 'inp-dot--err': hasSpace }" />
            <code>https://{{ domain || 'liquid-glass' }}.dev</code>
          </span>
          <button type="button" class="inp-trigger" @click="fillInvalid">
            {{ isEn ? 'Test invalid' : '触发抖动校验' }}
          </button>
        </div>

        <GlassInput
          ref="inputRef"
          v-model="domain"
          :label="isEn ? 'Workspace subdomain' : '工作区专属域名'"
          placeholder="liquid-glass"
          start="https://"
          end=".dev"
          :size="size"
          :material="material"
          :clearable="clearable"
          :password="password"
          :shadow="shadow"
          :check="validateDomain"
          @confirm="(v) => toast.success(isEn ? `Bound https://${v}.dev` : `已绑定域名：https://${v}.dev`)"
        />
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in sizes"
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

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <div class="lg-segmented" role="group">
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'clear' }"
            @click="material = 'clear'"
          >
            clear
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'tinted' }"
            @click="material = 'tinted'"
          >
            tinted
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="clearable" type="checkbox" />
          {{ isEn ? 'Clearable' : '清除水滴' }}
        </label>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="password" type="checkbox" />
          {{ isEn ? 'Password' : '密码模式' }}
        </label>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="shadow" type="checkbox" />
          {{ isEn ? 'Shadow' : '底部阴影' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassInput, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const sizes = ['sm', 'md', 'lg'] as const
const inputRef = ref<{ validate: () => boolean } | null>(null)
const domain = ref('')
const size = ref<(typeof sizes)[number]>('lg')
const material = ref<'clear' | 'tinted'>('clear')
const clearable = ref(true)
const password = ref(false)
const shadow = ref(true)

const hasSpace = computed(() => domain.value.includes(' '))

function validateDomain(v: string) {
  if (v && v.includes(' ')) {
    return isEn.value ? 'Subdomain cannot contain spaces' : '域名中不能包含空格'
  }
  return undefined
}

async function fillInvalid() {
  domain.value = 'bad domain'
  await nextTick()
  inputRef.value?.validate()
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
  :clearable="${clearable.value}"${password.value ? '\n  password' : ''}${shadow.value ? '' : '\n  :shadow="false"'}
  :check="(v) => (v.includes(' ') ? '${isEn.value ? 'No spaces allowed' : '域名中不能包含空格'}' : undefined)"
/>`,
)
</script>

<style scoped>
.inp-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 272px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.inp-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px);
  background-size: 28px 28px;
  background-position: center;
  mask-image: radial-gradient(ellipse 62% 72% at center, #000 30%, transparent 82%);
  -webkit-mask-image: radial-gradient(ellipse 62% 72% at center, #000 30%, transparent 82%);
}

.inp-studio {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.inp-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.inp-url {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.inp-url code {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  background: transparent !important;
  padding: 0 !important;
}

.inp-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #10b981;
  flex-shrink: 0;
}

.inp-dot--err {
  background: #e11d48;
}

.inp-trigger {
  border: 1px solid var(--lg-stage-control-border);
  background: var(--lg-stage-control-bg);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  height: 24px;
  padding: 0 9px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.inp-trigger:hover {
  border-color: rgba(0, 113, 227, 0.35);
  color: var(--vp-c-brand-1);
}

:global(.lg-theme-dark .inp-grid),
:global(.dark .inp-grid) {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
}
</style>

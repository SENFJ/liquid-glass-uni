<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="268"
    filename="glass-input-subscribe.vue"
    :code="snippet"
  >
    <div class="sub-stage">
      <div class="sub-grid" aria-hidden="true" />

      <form class="sub-form" @submit.prevent="submit">
        <div class="sub-field">
          <GlassInput
            ref="emailRef"
            v-model="email"
            type="email"
            size="lg"
            :clearable="false"
            :shadow="shadow"
            :label="isEn ? 'Email' : '订阅邮箱'"
            placeholder="you@example.com"
            :check="validateEmail"
            @update:model-value="subscribed = false"
          >
            <template #start>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="4" width="20" height="16" rx="2.5" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </template>
          </GlassInput>
        </div>

        <GlassButton
          form-type="submit"
          size="lg"
          material="tinted"
          color="#0071e3"
          :label="subscribed ? (isEn ? 'Subscribed' : '已订阅') : isEn ? 'Subscribe' : '立即订阅'"
          @click="submit"
        />
      </form>
    </div>

    <template #controls>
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
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, GlassInput, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const emailRef = ref<{ validate: () => boolean } | null>(null)
const email = ref('')
const subscribed = ref(false)
const shadow = ref(true)

function validateEmail(v: string) {
  if (!v.trim()) return isEn.value ? 'Enter an email address' : '请输入邮箱地址'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) {
    return isEn.value ? 'Enter a valid email address' : '请输入有效的邮箱格式'
  }
  return undefined
}

function submit() {
  if (!emailRef.value?.validate()) return
  subscribed.value = true
  toast.success(isEn.value ? `Subscribed ${email.value}` : `已订阅更新：${email.value}`)
}

const snippet = computed(
  () => `<div class="subscribe-row">
  <GlassInput
    v-model="email"
    type="email"
    size="lg"
    :clearable="false"${shadow.value ? '' : '\n    :shadow="false"'}
    label="${isEn.value ? 'Email' : '订阅邮箱'}"
    placeholder="you@example.com"
    :check="validateEmail"
  />
  <GlassButton
    size="lg"
    material="tinted"
    color="#0071e3"
    :label="subscribed ? '${isEn.value ? 'Subscribed' : '已订阅'}' : '${isEn.value ? 'Subscribe' : '立即订阅'}'"
    @click="submit"
  />
</div>`,
)
</script>

<style scoped>
.sub-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 248px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.sub-grid {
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

.sub-form {
  width: 100%;
  max-width: 440px;
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.sub-field {
  flex: 1;
  min-width: 0;
}

:global(.lg-theme-dark .sub-grid),
:global(.dark .sub-grid) {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
}

@media (max-width: 520px) {
  .sub-form {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

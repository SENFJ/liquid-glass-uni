<template>
  <!-- #ifdef MP-WEIXIN -->
  <view class="lg-accordion__control" :class="{ 'lg-accordion__control--disc': !$slots.default && !label }">
    <!-- #endif -->
    <GlassButton class="lg-accordion__close-btn" :label="labelText" :disabled="disabled" @click="run">
      <slot>
        <!-- #ifdef MP-WEIXIN -->
        <GlassIcon v-if="!label" name="close" :size="20" />
        <text v-else>{{ label }}</text>
        <!-- #endif -->
        <!-- #ifndef MP-WEIXIN -->
        {{ labelText }}
        <!-- #endif -->
      </slot>
    </GlassButton>
    <!-- #ifdef MP-WEIXIN -->
  </view>
  <!-- #endif -->
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import GlassButton from './GlassButton.vue'
import { accordionParts } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'
// #ifdef MP-WEIXIN
import GlassIcon from './GlassIcon.vue'
// #endif
const locale = useGlassLocale()
const p = defineProps<{ label?: string; disabled?: boolean }>()
const labelText = computed(() => p.label ?? locale.value.accordionClose)
const acc = inject(accordionParts, undefined)
function run() {
  acc?.close()
}
</script>
<style>
.lg-accordion__close-btn {
  align-self: flex-start;
  width: fit-content;
}
/* #ifdef MP-WEIXIN */
.lg-accordion__control {
  align-self: flex-start;
}
.lg-accordion__control--disc .lg-button {
  width: var(--lg-control-height);
  min-width: var(--lg-control-height);
  padding: 0;
}
/* #endif */
</style>

<template>
  <GlassLayer :config="{ kind: 'lens', value }" @select="select" />
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import GlassLayer from './GlassLayer.vue'
defineProps<{ value?: string | null }>()
const emit = defineEmits<{ select: [string] }>()
function select(key: string) {
  emit('select', key)
}
</script>

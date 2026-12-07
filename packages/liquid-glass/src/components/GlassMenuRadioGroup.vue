<template>
  <view role="group" :aria-label="label"><slot /></view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { provide } from 'vue'
import { glassId, useValue } from '../logic/model'
import { radioParts } from '../logic/parts'
const p = withDefaults(
  defineProps<{ modelValue?: string; defaultValue?: string; label?: string; name?: string }>(),
  { defaultValue: '' },
)
const emit = defineEmits<{ 'update:modelValue': [string] }>()
provide(radioParts, {
  value: useValue(
    () => p.modelValue,
    p.defaultValue,
    (v) => emit('update:modelValue', v),
  ),
  name: p.name ?? glassId('radio'),
})
</script>

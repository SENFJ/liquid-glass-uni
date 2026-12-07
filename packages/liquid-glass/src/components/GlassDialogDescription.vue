<template>
  <text :id="dialog ? dialog.id + '-detail' : undefined" class="lg-dialog__detail">
    <slot>{{ text }}</slot>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject } from 'vue'
import { dialogParts } from '../logic/parts'
defineProps<{ text?: string }>()
const dialog = inject(dialogParts, undefined)
</script>

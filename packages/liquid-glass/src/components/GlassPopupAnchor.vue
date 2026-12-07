<template><GlassLayer @drawn="emit('drawn', $event)" :config="{ kind: 'anchor', pair, matchWidth, opening, from, tempo, contact }" /></template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import GlassLayer from './GlassLayer.vue'
import type { PopupOpening, PopupFrom } from '../logic/popup'
const emit=defineEmits<{drawn:[boolean]}>()
defineProps<{
  contact?: import('../render/wx-material').Contact
  pair: string
  matchWidth?: boolean
  opening?: PopupOpening
  from?: PopupFrom
  tempo?: 'quick' | 'default'
}>()
</script>

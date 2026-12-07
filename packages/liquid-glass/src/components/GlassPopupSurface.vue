<template>
  <GlassLayer
    :config="{ ...surface, kind: 'surface', pair, matchWidth, opening, from, tempo, wxBounds: bounds }"
    @drawn="emit('drawn', $event)"
    @retracted="onRetracted"
  />
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import GlassLayer from './GlassLayer.vue'
import { inject } from 'vue'
import { popupParts } from '../logic/parts'
import type { PopupOpening, PopupFrom } from '../logic/popup'
import type { Box } from '../logic/platform'
import type { Optic } from '../render/host'
let surface: Partial<Optic> = {}
// #ifdef MP-WEIXIN
import { PANE_OPTICS, SURFACE_CARD } from '../render/popup'
surface = {
  ...SURFACE_CARD,
  optics: PANE_OPTICS,
  radius: 20,
  pull: false,
  swell: false,
}
// #endif
const popup = inject(popupParts, undefined)
function onRetracted(id: number) {
  popup?.finishClosing?.(id)
}
const emit = defineEmits<{ drawn: [boolean] }>()
defineProps<{
  pair: string
  bounds?: Box
  matchWidth?: boolean
  opening?: PopupOpening
  from?: PopupFrom
  tempo?: 'quick' | 'default'
}>()
</script>

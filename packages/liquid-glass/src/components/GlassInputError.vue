<template>
  <view class="lg-field-error">
    <!-- Accessible live error carrier (always present for screen readers even after visual pill dissolves) -->
    <text v-if="resolvedText" :id="id" class="lg-field-error__sr" role="alert">
      {{ resolvedText }}
    </text>

    <!-- Floating Lué Studio blurred spring pills (stacked in one grid cell so replacements cross-animate cleanly) -->
    <view aria-hidden="true" class="lg-field-error__stage">
      <span
        v-for="pill in pills"
        :key="pill.key"
        :ref="(el) => bindPillEl(pill.key, el as HTMLElement | null)"
        class="lg-field__error lg-field-error__pill"
      >
        {{ pill.text }}
      </span>
    </view>
  </view>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

/** Lué Studio contact-form error pill physics (checked frame-by-frame upstream) */
const INPUT_ERROR = {
  from: { y: 20, scale: 0.9, blur: 4 },
  spring: { bounce: 0.2, visualDuration: 0.2 },
  hideAfter: 2000,
  leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0, 0, 0.58, 1)' },
}

function springCurve({ bounce, visualDuration }: { bounce: number; visualDuration: number }) {
  const omega = (2 * Math.PI) / (visualDuration * 1.2)
  const zeta = Math.min(1, Math.max(0.05, 1 - bounce))
  const damped = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const left = (t: number) =>
    Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
  const seconds = Math.log(1000 * Math.hypot(1, (zeta * omega) / damped)) / (zeta * omega)
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, i) =>
    (i === steps ? 1 : 1 - left((seconds * i) / steps)).toFixed(4),
  )
  return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` }
}

const reduced = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

function startNow(anim: Animation) {
  if (typeof document !== 'undefined' && document.timeline?.currentTime != null) {
    anim.startTime = document.timeline.currentTime
  }
  return anim
}

type Pill = { key: number; text: string; leaving: boolean }

const p = withDefaults(
  defineProps<{
    id?: string
    message?: string
    /** Auto-hide delay in ms (default 2000; 0 keeps the pill visible while invalid). */
    hideAfter?: number
    /** Incrementing counter to re-trigger the pill on repeated failed submits of the same error. */
    triggerKey?: number
  }>(),
  { hideAfter: 2000, triggerKey: 0 },
)

const emit = defineEmits<{ 'shown-change': [boolean] }>()

const resolvedText = computed(() => p.message || '')
const pills = ref<Pill[]>([])
let seq = 0
let hideTimer: ReturnType<typeof setTimeout> | undefined
const pillEls = new Map<number, HTMLElement>()
const arrivals = new Map<number, Animation>()
const exits = new Map<number, Animation>()

function bindPillEl(key: number, el: HTMLElement | null) {
  if (!el) {
    pillEls.delete(key)
    return
  }
  const isNew = !pillEls.has(key)
  pillEls.set(key, el)
  if (isNew) playEnter(key, el)
}

function playEnter(key: number, node: HTMLElement) {
  if (typeof node.animate !== 'function') return
  const { from, spring } = INPUT_ERROR
  const curve = springCurve(spring)
  const anim = reduced()
    ? node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
    : startNow(
        node.animate(
          [
            {
              opacity: 0,
              transform: `translateY(${from.y}px) scale(${from.scale})`,
              filter: `blur(${from.blur}px)`,
            },
            { opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' },
          ],
          { duration: curve.ms, easing: curve.easing },
        ),
      )
  arrivals.set(key, anim)
}

function playLeave(key: number) {
  const node = pillEls.get(key)
  if (!node || typeof node.animate !== 'function') {
    pills.value = pills.value.filter((q) => q.key !== key)
    return
  }
  if (exits.has(key)) return
  const coming = arrivals.get(key)
  if (coming && coming.playState !== 'finished') {
    try {
      coming.commitStyles()
    } catch {
      /* ignore commitStyles errors in non-visual runtimes */
    }
  }
  coming?.cancel()
  arrivals.delete(key)

  const { leave } = INPUT_ERROR
  const out = reduced()
    ? node.animate([{ opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' })
    : startNow(
        node.animate(
          [
            {
              opacity: 0,
              transform: `translateY(${leave.y}px) scale(${leave.scale})`,
              filter: `blur(${leave.blur}px)`,
            },
          ],
          { duration: leave.ms, easing: leave.ease, fill: 'forwards' },
        ),
      )
  exits.set(key, out)
  out.onfinish = () => {
    exits.delete(key)
    pills.value = pills.value.filter((q) => q.key !== key)
  }
}

function markLeaving(targetKey?: number) {
  const toLeave: number[] = []
  pills.value = pills.value.map((q) => {
    if (q.leaving) return q
    if (targetKey === undefined || q.key === targetKey) {
      toLeave.push(q.key)
      return { ...q, leaving: true }
    }
    return q
  })
  nextTick(() => {
    for (const k of toLeave) playLeave(k)
  })
}

function replacePill(nextText?: string) {
  clearTimeout(hideTimer)
  const toLeave: number[] = []
  const nextList = pills.value.map((q) => {
    if (!q.leaving) {
      toLeave.push(q.key)
      return { ...q, leaving: true }
    }
    return q
  })
  let addedKey: number | null = null
  if (nextText) {
    addedKey = ++seq
    nextList.push({ key: addedKey, text: nextText, leaving: false })
  }
  pills.value = nextList
  nextTick(() => {
    for (const k of toLeave) playLeave(k)
  })
  if (addedKey !== null && p.hideAfter > 0) {
    const keyToHide = addedKey
    hideTimer = setTimeout(() => markLeaving(keyToHide), p.hideAfter)
  }
}

watch(
  [resolvedText, () => p.triggerKey],
  ([text]) => {
    if (!text) replacePill(undefined)
    else replacePill(text)
  },
  { immediate: true },
)

const shown = computed(() => pills.value.some((q) => !q.leaving))
watch(shown, (v) => emit('shown-change', v))

onBeforeUnmount(() => {
  clearTimeout(hideTimer)
  for (const a of arrivals.values()) a.cancel()
  for (const a of exits.values()) a.cancel()
})
</script>

<style>
.lg-field-error {
  position: relative;
  height: 0;
}

.lg-field-error__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.lg-field-error__stage {
  pointer-events: none;
  position: absolute;
  left: 0;
  right: 0;
  top: 6px;
  z-index: 10;
  display: grid;
  justify-items: center;
}

.lg-field-error__pill {
  grid-area: 1 / 1;
  display: inline-block;
  border-radius: 999px;
  background: rgba(206, 44, 60, 0.12);
  color: #a12d39;
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  padding: 6px 14px;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.dark .lg-field-error__pill,
[data-theme='dark'] .lg-field-error__pill {
  background: rgba(255, 92, 108, 0.16);
  color: #ffa3ac;
}
</style>

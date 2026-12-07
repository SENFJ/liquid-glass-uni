<template>
  <view
    ref="hostEl"
    class="lg-toast"
    :class="['lg-toast--' + normalizedType, { 'lg-wx-painted': painted }]"
    :style="hostStyle"
    data-glass-host=""
    data-glass-toast=""
    :data-type="normalizedType"
    :data-front="isFront ? '' : undefined"
    :data-arriving="arriving ? '' : undefined"
    :data-starting-style="starting ? '' : undefined"
    :data-ending-style="item.leaving ? '' : undefined"
    :data-swipe-direction="item.swipeDirection || undefined"
    :data-swiping="swiping ? '' : undefined"
    :role="normalizedType === 'error' ? 'alert' : 'status'"
    tabindex="0"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
    @mouseenter="activeApi.pause(item.id)"
    @mouseleave="activeApi.resume(item.id)"
    @focusin="activeApi.pause(item.id)"
    @focusout="activeApi.resume(item.id)"
  >
    <!-- Glass layer must be the host's first child -->
    <GlassLayer
      @drawn="painted = $event"
      :config="{
        material: 'clear',
        tint: resolvedTint,
        blur: resolvedBlur,
        optics: resolvedOptics,
        swell: false,
        pull: false,
        slack: TOAST_SLACK,
      }"
    />

    <!-- Soft ambient shadow below the glass -->
    <span class="lg-toast__shadow" aria-hidden="true" />

    <!-- Clipped toast content that fades quietly when piled behind and blurs away on exit -->
    <view class="lg-toast__clip">
      <view ref="innerEl" class="lg-toast__inner">
        <slot name="icon">
          <template v-if="icon !== null">
            <svg
              v-if="normalizedType === 'success'"
              class="lg-toast__type-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" opacity="0.35" />
              <path data-glass-draw="" d="M8 12.5l2.75 2.75L16 9.5" />
            </svg>
            <svg
              v-else-if="normalizedType === 'info'"
              class="lg-toast__type-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" opacity="0.35" />
              <path d="M12 11v5.5M12 7.75v.01" />
            </svg>
            <svg
              v-else-if="normalizedType === 'warning'"
              class="lg-toast__type-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 4.5l8.5 14.5h-17z" opacity="0.35" />
              <path d="M12 10.5v3.75M12 16.9v.01" />
            </svg>
            <svg
              v-else-if="normalizedType === 'error'"
              class="lg-toast__type-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" opacity="0.35" />
              <path d="M9 9l6 6M15 9l-6 6" />
            </svg>
            <svg
              v-else-if="normalizedType === 'loading'"
              class="lg-toast__type-icon"
              data-glass-spin=""
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" opacity="0.2" />
              <path d="M21 12a9 9 0 0 0-9-9" />
            </svg>
          </template>
        </slot>

        <slot :item="item" :close="close" :action="act">
          <view class="lg-toast__copy">
            <GlassToastTitle />
            <GlassToastDescription />
          </view>
          <GlassToastClose v-if="item.cancel" :action="item.cancel.onCancel">
            {{ item.cancel.label }}
          </GlassToastClose>
          <GlassToastAction v-if="item.action" />
        </slot>
      </view>
    </view>

    <!-- Corner hover/focus close button (macOS notification center style) -->
    <button
      type="button"
      class="lg-toast__corner"
      hover-class="none"
      :aria-label="locale.toastClose"
      @click.stop="close"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.75"
        stroke-linecap="round"
        class="lg-toast__corner-svg"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  </view>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, inject, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { toastParts, toastRegionContext } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'
import GlassToastTitle from './GlassToastTitle.vue'
import GlassToastDescription from './GlassToastDescription.vue'
import GlassToastAction from './GlassToastAction.vue'
import GlassToastClose from './GlassToastClose.vue'
import GlassLayer from './GlassLayer.vue'
import { toast as globalToast, type GlassToastItem, type GlassToasterApi } from '../logic/toast'
import type { GlassOptics } from '../render/layer'
// #ifdef H5
import { GATHER, canGather, gatherPage } from '../render/glass-gather'
// #endif

const TOAST_TINT = 0.6
const TOAST_BLUR = 10.25
const TOAST_SLACK = { x: 96, y: 240, fixedWidth: true } as const
const TOAST_OPTICS: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0.08,
  borderWidth: 0.3,
  frostMix: 0.89,
  frostEdge: 1.15,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
  dark: { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 },
}
const ARRIVE = { wait: 0.5, from: 0.8, mass: 1, stiffness: 256, damping: 19.2, haze: 40 }
const LEAVE = { time: 0.15, blur: 10, scale: 1.03 }
const LEAD = 48
const HEAD_OFFSET = 54

function springEasing({ mass, stiffness, damping }: { mass: number; stiffness: number; damping: number }) {
  const omega = Math.sqrt(Math.max(1, stiffness) / Math.max(0.05, mass))
  const zeta = Math.max(0.05, damping / (2 * Math.sqrt(Math.max(1, stiffness) * Math.max(0.05, mass))))
  const time = Math.min(3, Math.max(0.15, Math.log(500) / (Math.min(zeta, 1) * omega)))
  const at = (t: number) => {
    if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta)
      return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t))
    }
    return 1 - Math.exp(-omega * t) * (1 + omega * t)
  }
  const steps = 24
  const points = Array.from({ length: steps + 1 }, (_, i) =>
    i === steps ? 1 : Number(at((time * i) / steps).toFixed(3)),
  )
  return { time, easing: `linear(${points.join(',')})` }
}

const p = withDefaults(
  defineProps<{
    item: GlassToastItem
    api?: GlassToasterApi
    front?: boolean | null
    icon?: null
    tint?: number
    blur?: number
    optics?: GlassOptics
  }>(),
  { front: null },
)

const locale = useGlassLocale()
const regionCtx = inject(toastRegionContext, undefined)
const activeApi = computed(() => p.api ?? regionCtx?.api.value ?? globalToast)
const resolvedTint = computed(() => p.tint ?? regionCtx?.tint.value ?? TOAST_TINT)
const resolvedBlur = computed(() => p.blur ?? regionCtx?.blur.value ?? TOAST_BLUR)
const resolvedOptics = computed(() => p.optics ?? regionCtx?.optics.value ?? TOAST_OPTICS)
const side = computed(() => regionCtx?.side.value ?? 'top')
const isFront = computed(() =>
  p.front !== null && p.front !== undefined ? p.front : regionCtx ? regionCtx.isFront(p.item.id) : true,
)

const normalizedType = computed(() => {
  if (p.item.kind === 'pending') return 'loading'
  return p.item.kind || 'default'
})

const hostEl = ref<any>(null)
const innerEl = ref<any>(null)
const painted = ref(false)
const pending = ref(false)
const starting = ref(true)
const arriving = ref(true)
const swiping = ref(false)
const swipeX = ref(0)
const swipeY = ref(0)

const hostStyle = computed<Record<string, string>>(() => ({
  '--toast-swipe-x': `${swipeX.value}px`,
  '--toast-swipe-y': `${swipeY.value}px`,
}))

let startX = 0
let startY = 0
let startTime = 0
let activePointerId: number | null = null
let swipeAxis: 'x' | 'y' | null = null
let dragWidth = 320
let dragHeight = 64

function domOf(target: any): HTMLElement | null {
  if (!target) return null
  return (target.$el ?? target) as HTMLElement
}

function beginDrag(x: number, y: number) {
  startX = x
  startY = y
  startTime = Date.now()
  swipeAxis = null
  const el = domOf(hostEl.value)
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect()
    dragWidth = Math.max(120, rect.width)
    dragHeight = Math.max(44, rect.height)
  }
  activeApi.value.pause(p.item.id)
}

function moveDrag(x: number, y: number) {
  const dx = x - startX
  const dy = y - startY
  if (!swipeAxis) {
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
    swipeAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    swiping.value = true
  }
  if (swipeAxis === 'x') {
    swipeX.value = dx
    swipeY.value = 0
  } else {
    // Allow dragging towards dismissal edge smoothly, resist opposite direction
    const towardEdge = side.value === 'top' ? dy < 0 : dy > 0
    swipeY.value = towardEdge ? dy : dy * 0.25
    swipeX.value = 0
  }
  regionCtx?.notifyMove()
}

function finishDrag(cancelled: boolean) {
  const wasSwiping = swiping.value
  const dx = swipeX.value
  const dy = swipeY.value
  const dt = Math.max(16, Date.now() - startTime)
  swiping.value = false
  swipeAxis = null

  if (!cancelled && wasSwiping) {
    const vx = Math.abs(dx) / dt
    const vy = Math.abs(dy) / dt
    if (Math.abs(dx) > dragWidth * 0.28 || (Math.abs(dx) > 20 && vx > 0.55)) {
      activeApi.value.dismiss(p.item.id, dx < 0 ? 'left' : 'right')
      return
    }
    const dismissUp = side.value === 'top' && (dy < -dragHeight * 0.45 || (dy < -18 && vy > 0.45))
    const dismissDown = side.value === 'bottom' && (dy > dragHeight * 0.45 || (dy > 18 && vy > 0.45))
    if (dismissUp || dismissDown) {
      activeApi.value.dismiss(p.item.id, dismissUp ? 'up' : 'down')
      return
    }
  }

  swipeX.value = 0
  swipeY.value = 0
  activeApi.value.resume(p.item.id)
  if (wasSwiping) regionCtx?.notifyMove()
}

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  if ((e.target as Element | null)?.closest('button, a, input, textarea, select')) return
  activePointerId = e.pointerId
  beginDrag(e.clientX, e.clientY)
  try {
    ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
  } catch {
    /* ignore capture errors */
  }
}

function onPointerMove(e: PointerEvent) {
  if (activePointerId !== e.pointerId) return
  moveDrag(e.clientX, e.clientY)
}

function onPointerUp(e: PointerEvent) {
  if (activePointerId !== e.pointerId) return
  activePointerId = null
  finishDrag(false)
}

function onPointerCancel(e: PointerEvent) {
  if (activePointerId !== e.pointerId) return
  activePointerId = null
  finishDrag(true)
}

// Fallback touch handlers for mini-program / non-pointer runtimes
function onTouchStart(e: TouchEvent) {
  if (typeof PointerEvent !== 'undefined') return
  const t = e.touches?.[0]
  if (t) beginDrag(t.clientX, t.clientY)
}
function onTouchMove(e: TouchEvent) {
  if (typeof PointerEvent !== 'undefined') return
  const t = e.touches?.[0]
  if (t) moveDrag(t.clientX, t.clientY)
}
function onTouchEnd() {
  if (typeof PointerEvent !== 'undefined') return
  finishDrag(false)
}
function onTouchCancel() {
  if (typeof PointerEvent !== 'undefined') return
  finishDrag(true)
}

// #ifdef H5
let raf1 = 0
let raf2 = 0
let gatherTimer: ReturnType<typeof setTimeout> | null = null
let arriveTimer: ReturnType<typeof setTimeout> | null = null
let ro: ResizeObserver | null = null

function measureHeight() {
  const el = domOf(innerEl.value)
  if (!el) return
  const h = Math.ceil(el.offsetHeight || el.scrollHeight)
  if (h > 0) regionCtx?.reportHeight(p.item.id, h + 2)
}

onMounted(() => {
  const host = domOf(hostEl.value)
  if (!host) return

  measureHeight()
  if (typeof ResizeObserver !== 'undefined') {
    const inner = domOf(innerEl.value)
    if (inner) {
      ro = new ResizeObserver(measureHeight)
      ro.observe(inner)
    }
  }

  const region = regionCtx?.getRegionEl() ?? null
  const shouldGather =
    (regionCtx?.gather.value ?? false) && !!region && isFront.value && !p.item.leaving && canGather()

  const wait = shouldGather ? LEAD + Math.round(GATHER.in * ARRIVE.wait) : 0
  const spring = springEasing(ARRIVE)
  host.style.setProperty('--glass-toast-wait', `${wait}ms`)
  host.style.setProperty('--glass-toast-from', String(ARRIVE.from))
  host.style.setProperty('--glass-toast-time', `${spring.time.toFixed(3)}s`)
  host.style.setProperty('--glass-toast-spring', spring.easing)
  host.style.setProperty('--glass-toast-leave', `${LEAVE.time}s`)
  host.style.setProperty('--glass-toast-leave-blur', `${LEAVE.blur}px`)
  host.style.setProperty('--glass-toast-leave-scale', String(LEAVE.scale))

  if (shouldGather && region) {
    gatherTimer = setTimeout(() => {
      if (!host.isConnected || p.item.leaving) return
      const box = region.getBoundingClientRect()
      const height = Math.max(host.offsetHeight, 56)
      const count = Math.max(1, Number(region.style.getPropertyValue('--toast-count')) || 1)
      const behind = Math.max(0, count - 1)
      const y =
        side.value === 'top'
          ? box.top + height / 2
          : region.hasAttribute('data-listed')
            ? box.top + HEAD_OFFSET + height / 2
            : box.bottom - behind * 10 - height / 2
      gatherPage({ x: box.left + box.width / 2, y }, { skip: (el) => el === region, haze: ARRIVE.haze })
    }, LEAD)
  }

  raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      starting.value = false
      regionCtx?.notifyMove()
    })
  })

  arriveTimer = setTimeout(
    () => {
      arriving.value = false
    },
    wait + spring.time * 1000 + 60,
  )

  const onTransition = () => regionCtx?.notifyMove()
  host.addEventListener('transitionrun', onTransition)
  onBeforeUnmount(() => {
    host.removeEventListener('transitionrun', onTransition)
  })
})

watch(
  () => [p.item.title, p.item.description, p.item.kind, p.item.action?.label],
  () => {
    requestAnimationFrame(measureHeight)
  },
)

onBeforeUnmount(() => {
  if (raf1) cancelAnimationFrame(raf1)
  if (raf2) cancelAnimationFrame(raf2)
  if (gatherTimer) clearTimeout(gatherTimer)
  if (arriveTimer) clearTimeout(arriveTimer)
  ro?.disconnect()
})
// #endif

function close() {
  activeApi.value.dismiss(p.item.id)
}

async function act() {
  const handler = p.item.action?.onAction ?? p.item.action?.run
  if (!handler) {
    close()
    return
  }
  const result = handler()
  if (result && typeof (result as Promise<unknown>).then === 'function') {
    pending.value = true
    activeApi.value.pause(p.item.id)
    try {
      await result
    } finally {
      pending.value = false
      close()
    }
  } else {
    close()
  }
}

provide(toastParts, {
  item: computed(() => p.item),
  close,
  action: act,
  pending,
})
</script>

<style>
.lg-toast {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: 22px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, var(--glass-toast-tint-alpha, 0.6));
  backdrop-filter: blur(var(--glass-toast-blur, 10.25px)) saturate(1.5);
  -webkit-backdrop-filter: blur(var(--glass-toast-blur, 10.25px)) saturate(1.5);
  color: #171717;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-size: 14px;
  outline: none;
  user-select: none;
  touch-action: none;
  transform-origin: center bottom;
  translate: var(--toast-swipe-x, 0px) var(--toast-swipe-y, 0px);
  scale: 1;
  opacity: 1;
  transition:
    translate 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    scale 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.25s ease-out;
}

.dark .lg-toast,
[data-theme='dark'] .lg-toast {
  border-color: rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, var(--glass-toast-tint-alpha, 0.6));
  color: #ffffff;
}

.lg-toast[data-glass-tone] {
  border-color: transparent;
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-toast[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-toast[data-glass-tone='light'] {
  color: #171717;
}

.lg-toast:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

/* Upstream arrival spring timing (synced with page lean + ripple) */
.lg-toast[data-arriving] {
  transition:
    opacity 0.2s ease-out var(--glass-toast-wait, 0ms),
    scale var(--glass-toast-time, 0.6s)
      var(
        --glass-toast-spring,
        linear(
          0,
          0.094,
          0.303,
          0.54,
          0.752,
          0.914,
          1.02,
          1.076,
          1.094,
          1.089,
          1.07,
          1.048,
          1.027,
          1.011,
          1,
          0.993,
          0.991,
          0.991,
          0.993,
          0.995,
          1
        )
      )
      var(--glass-toast-wait, 0ms),
    translate 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.lg-toast[data-starting-style] {
  opacity: 0;
  transition: none !important;
}

.lg-toast[data-starting-style][data-front] {
  scale: var(--glass-toast-from, 0.8);
}

.lg-toast[data-swiping] {
  transition: none !important;
}

/* Upstream exit: stay in place, expand slightly and dissolve */
.lg-toast[data-ending-style] {
  opacity: 0;
  scale: var(--glass-toast-leave-scale, 1.03);
  pointer-events: none;
  transition:
    opacity var(--glass-toast-leave, 0.15s) ease-out,
    scale var(--glass-toast-leave, 0.15s) ease-out,
    translate 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}

.lg-toast[data-ending-style][data-swipe-direction='left'] {
  translate: -110% 0;
}

.lg-toast[data-ending-style][data-swipe-direction='right'] {
  translate: 110% 0;
}

.lg-toast[data-ending-style][data-swipe-direction='up'] {
  translate: 0 -110%;
}

.lg-toast[data-ending-style][data-swipe-direction='down'] {
  translate: 0 110%;
}

.lg-toast__shadow {
  position: absolute;
  inset: 0;
  z-index: -2;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.lg-toast__clip {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  overflow: hidden;
}

.lg-toast__inner {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 54px;
  box-sizing: border-box;
  padding: 12px 12px 12px 16px;
  transition: opacity 0.2s ease;
}

.lg-toast:not([data-front]) .lg-toast__inner {
  opacity: var(--glass-toast-open, 1);
  transition-delay: calc((1 - var(--glass-toast-open, 1)) * 280ms);
}

.lg-toast[data-ending-style] .lg-toast__inner {
  filter: blur(var(--glass-toast-leave-blur, 10px));
  transition: filter var(--glass-toast-leave, 0.15s) linear(0.2, 0.55, 0.8, 0.93, 1);
}

.lg-toast__type-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.lg-toast__copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
  padding: 1px 0;
}

.lg-toast__title {
  display: block;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.lg-toast__desc {
  display: block;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.35;
  opacity: 0.7;
}

/* Soft pill action button in the toast's own tone */
.lg-toast__action,
.lg-toast__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  flex-shrink: 0;
  border: 0;
  border-radius: 999px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: inherit;
  cursor: pointer;
  outline: none;
  user-select: none;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease,
    opacity 0.15s ease;
}

.lg-toast__action {
  padding: 0 14px;
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-toast__action:hover {
  background: color-mix(in srgb, currentColor 16%, transparent);
}

.lg-toast__action:active,
.lg-toast__close:active {
  transform: scale(0.97);
}

.lg-toast__action[data-pending] {
  opacity: 0.6;
}

.lg-toast__close {
  padding: 0 10px;
  margin: 0 -4px;
  background: transparent;
  opacity: 0.7;
}

.lg-toast__close:hover {
  opacity: 1;
}

.lg-toast__action::after,
.lg-toast__close::after,
.lg-toast__corner::after {
  border: 0;
}

/* macOS-style floating corner close button */
.lg-toast__corner {
  position: absolute;
  top: -6px;
  left: -6px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: #ffffff;
  color: #525252;
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.12),
    0 2px 6px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  opacity: 0;
  outline: none;
  transition:
    opacity 0.15s ease,
    transform 0.15s ease,
    color 0.15s ease;
}

.lg-toast__corner-svg {
  width: 10px;
  height: 10px;
  pointer-events: none;
}

.lg-toast:hover .lg-toast__corner,
.lg-toast:focus-visible .lg-toast__corner,
.lg-toast:has(:focus-visible) .lg-toast__corner {
  opacity: 1;
}

.lg-toast__corner:hover {
  color: #171717;
}

.lg-toast__corner:active {
  transform: scale(0.92);
}

.lg-toast:not([data-front]) .lg-toast__corner {
  visibility: var(--glass-toast-behind, visible);
}

.lg-toast[data-ending-style] .lg-toast__corner {
  visibility: hidden !important;
}

.lg-toast[data-glass-tone='dark'] .lg-toast__corner,
.dark .lg-toast:not([data-glass-tone='light']) .lg-toast__corner {
  background: #262626;
  color: #d4d4d4;
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.2),
    0 2px 6px rgba(0, 0, 0, 0.35);
}

.lg-toast[data-glass-tone='dark'] .lg-toast__corner:hover,
.dark .lg-toast:not([data-glass-tone='light']) .lg-toast__corner:hover {
  color: #ffffff;
}

@media (hover: none) {
  .lg-toast__corner {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lg-toast,
  .lg-toast[data-arriving],
  .lg-toast[data-ending-style] {
    transition-property: opacity !important;
    transition-delay: 0s !important;
  }
  .lg-toast[data-ending-style] .lg-toast__inner {
    filter: none !important;
  }
}
</style>

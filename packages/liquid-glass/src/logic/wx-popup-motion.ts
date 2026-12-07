import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch, type ComputedRef } from 'vue'
import type { PopupPartState } from './parts'
import type { Box, Measure } from './platform'
import { GOOEY, MENU, MORPH, QUICK, clamp, smooth, stepSpring } from '../render/engine'

export function usePopupMotion(
  state: ComputedRef<PopupPartState>,
  anchor: Measure,
  surface: Measure,
  retracted: (id: number) => void,
) {
  const shell = ref<Record<string, string>>({ opacity: '0' }),
    content = ref(0),
    bounds = shallowRef<Box>()
  const lead = { x: 0, v: 0 },
    cross = { x: 0, v: 0 }
  let start: Box | undefined,
    end: Box | undefined,
    clock = 0,
    epoch = 0,
    ready = false
  let frame: ReturnType<typeof setTimeout> | undefined
  function tick() {
    frame = undefined
    const p = state.value,
      goal = Number(p.open),
      quick = p.tempo === 'quick'
    const time = Date.now(),
      dt = clock ? Math.min(0.05, (time - clock) / 1000) : 1 / 60
    clock = time
    const direction = p.open ? 'open' : 'close'
    const grow = p.opening === 'grow',
      morph = p.opening === 'morph'
    const curve = grow
      ? {
          omega: (2 * Math.PI) / (quick ? QUICK.menu[direction] : MENU[direction]),
          zeta: 1 - (p.open ? MENU.openBounce : MENU.closeBounce),
        }
      : morph
        ? { omega: p.open ? MORPH.openSpeed : MORPH.closeSpeed, zeta: p.open ? MORPH.openDamping : 1 }
        : { omega: p.open ? GOOEY.openSpeed : GOOEY.closeSpeed, zeta: p.open ? GOOEY.openDamping : 0.7 }
    const pace = !grow && quick ? QUICK[morph ? 'morph' : 'stretch'][direction] : 1
    const a = stepSpring(lead, goal, curve, dt * pace)
    const b = stepSpring(
      cross,
      goal,
      morph && p.open ? { omega: MORPH.crossSpeed, zeta: MORPH.crossDamping } : curve,
      dt * pace,
    )
    const width = Math.max(1, end?.width || 1),
      height = Math.max(1, end?.height || 1)
    const fromW = Math.min(width, start?.width || width * 0.82),
      fromH = Math.min(height, start?.height || height * 0.48)
    const dx = start && end ? start.left + start.width / 2 - end.left - width / 2 : 0
    const dy =
      start && end
        ? start.top + start.height / 2 - end.top - height / 2
        : ((p.side === 'top' ? 1 : -1) * height) / 2
    const sx = fromW / width + (1 - fromW / width) * cross.x,
      sy = fromH / height + (1 - fromH / height) * lead.x
    shell.value = {
      transform:
        'translate(' +
        dx * (1 - lead.x) +
        'px,' +
        dy * (1 - lead.x) +
        'px) scale(' +
        Math.max(0.02, sx) +
        ',' +
        Math.max(0.02, sy) +
        ')',
      opacity: String(clamp(lead.x / (grow ? 0.28 : 0.18))),
    }
    content.value = smooth(
      grow ? MENU.contentFrom : 0.14,
      grow ? MENU.contentTo : 0.72,
      clamp(Math.min(lead.x, cross.x)),
    )
    if (a || b) frame = setTimeout(tick, 16)
    if (!p.open && Math.max(lead.x, cross.x) < 0.004) {
      clearTimeout(frame)
      frame = undefined
      shell.value = { opacity: '0' }
      retracted(p.closeId ?? 0)
    }
  }
  function wake() {
    if (ready && !frame) {
      clock = 0
      tick()
    }
  }
  async function measure() {
    const revision = ++epoch
    await nextTick()
    const [a, b] = await Promise.all([anchor(), surface()])
    if (revision !== epoch) return
    start = a
    end = b
    bounds.value = b
    ready = true
    wake()
  }
  onMounted(measure)
  watch(() => state.value.open, wake)
  watch(() => [state.value.side, state.value.style['--popup-shift']], measure)
  onBeforeUnmount(() => {
    ++epoch
    clearTimeout(frame)
  })
  return { shell, content, bounds }
}

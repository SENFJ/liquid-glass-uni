import { computed, onScopeDispose, shallowRef } from 'vue'
import { glassTempo, onGlassTempo, type GlassTempo } from '../render/engine'
export function useGlassTempo(read: () => GlassTempo | undefined = () => undefined) {
  const base = shallowRef(glassTempo())
  onScopeDispose(
    onGlassTempo(() => {
      base.value = glassTempo()
    }),
  )
  return computed(() => read() ?? base.value)
}

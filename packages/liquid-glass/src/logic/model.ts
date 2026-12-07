import { computed, ref, watch, type Ref } from 'vue'
/** Works controlled with v-model, and locally when the parent supplies only an initial value. */
export function useValue<T>(read: () => T | undefined, initial: T, send: (value: T) => void) {
  const starting = read()
  const local = ref(starting === undefined ? initial : starting) as Ref<T>
  watch(read, (value) => {
    if (value !== undefined) local.value = value
  })
  const current = () => {
    const outside = read()
    return outside === undefined ? local.value : outside
  }
  return computed({
    get: current,
    set: (value: T) => {
      if (Object.is(value, current())) return
      local.value = value
      send(value)
    },
  })
}
let id = 0
export const glassId = (prefix: string) => `lg-${prefix}-${++id}`

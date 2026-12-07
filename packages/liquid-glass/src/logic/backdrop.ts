// Cross-platform backdrop registration helper.
// On WeChat Mini Program (MP-WEIXIN), registers the page/component scope so
// `.lg-paint` nodes can be sampled behind glass surfaces. On H5/App/Web this is a no-op.
// #ifdef MP-WEIXIN
import {
  useGlassBackdrop as useWxGlassBackdrop,
  useGlassPicture as useWxGlassPicture,
} from '../render/wx-backdrop'
// #endif

export function useGlassBackdrop(forWaveOnly = false) {
  // #ifdef MP-WEIXIN
  useWxGlassBackdrop(forWaveOnly)
  // #endif
  void forWaveOnly
}

export function useGlassPicture(read: () => string): string {
  // #ifdef MP-WEIXIN
  return useWxGlassPicture(read)
  // #endif
  void read
  return ''
}

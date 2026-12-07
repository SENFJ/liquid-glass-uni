# Introduction & Philosophy

**Liquid Glass Uni** is a Vue 3 & uni-app cross-platform port and extension of [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) (ported from commit `240f035`, MIT).

While faithfully preserving upstream GLSL refraction shaders, chromatic aberration, rim mirroring, and closed-form spring physics, this library adds dedicated mobile cross-platform rendering layers so one Vue 3 codebase runs seamlessly on:

- **Pure Vue 3 Web** (`liquid-glass-uni/web`): tree-shakeable per-module ESM + CSS + `.d.ts` with zero `@dcloudio/uni-app` dependency
- **uni-app H5** (`liquid-glass-uni`): shared WebGL2 pipeline + DOM snapshot refraction
- **iOS & Android App (`APP-PLUS`)**: view-layer `renderjs` WebGL2 rendering + Android hardware back-button stack (`useGlassAndroidBack`)
- **WeChat Mini Program (`MP-WEIXIN`)**: offscreen WebGL2 → Canvas2D → WXSS fallback + `.lg-paint` backdrop sampler (`useGlassBackdrop`) + self-contained native `wxcomponents/glass-tabs`

## Core Interaction Verbs

| Verb | Component | Physical Behavior |
| --- | --- | --- |
| **Press** | `GlassButton` | Swells subtly under pointer/touch and tracks pull offset |
| **Merge** | `GlassActionButton` | Async droplet arrow melts smoothly into the glass body while pending |
| **Travel** | `GlassTabs` | Selected indicator glides as a draggable refracting optical lens |
| **Flow** | `GlassBadge` | Seamless marquee word flowing inside cylindrical glass |
| **Drag** | `GlassSlideToConfirm` / `GlassRangeSlider` / `GlassSwitch` | Spring-damped draggable glass thumbs with velocity stretch |
| **Hold** | `GlassCard` | Frosted glass container whose rims refract moving backdrops |
| **Share** | `GlassButtonGroup` | Related actions sharing one unified glass body |

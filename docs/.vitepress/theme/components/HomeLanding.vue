<template>
  <div class="lg-home">
    <!-- 1. Iconic Minimalist Hero -->
    <section class="lg-hero">
      <div class="lg-hero__glow" aria-hidden="true" />
      <div class="lg-hero__grid" aria-hidden="true" />

      <div class="lg-hero__inner">
        <a :href="withBase(isEn ? '/en/changelog' : '/changelog')" class="lg-hero__eyebrow">
          <span class="lg-hero__dot" aria-hidden="true" />
          <span>Liquid Glass Uni</span>
          <span class="lg-hero__sep" aria-hidden="true">·</span>
          <span>v0.1</span>
        </a>

        <h1 class="lg-hero__title">
          {{ isEn ? 'Glass that bends every screen.' : '让界面泛起真实水光折射。' }}
        </h1>

        <p class="lg-hero__lead">
          {{
            isEn
              ? 'One Vue 3 codebase drawn in WebGL2 — powering uni-app (H5, iOS/Android App, WeChat Mini Program) and standalone Vue 3 Web.'
              : '一套 Vue 3 源码，以 WebGL2 光学透镜与闭式弹簧物理同时驱动 uni-app（H5 / App / 微信小程序）与纯 Web。'
          }}
        </p>

        <div class="lg-hero__slider">
          <ClientOnly>
            <GlassSlideToConfirm
              size="xl"
              mirror
              shimmer
              :label="isEn ? 'Slide to explore' : '右滑探索组件库'"
              :pending-label="isEn ? 'Opening…' : '正在进入…'"
              :success-label="isEn ? 'Welcome' : '欢迎体验'"
              :action="openComponents"
              :sweep="{ change: navigateToComponents, from: 'bottom' }"
            />
          </ClientOnly>
        </div>

        <div class="lg-hero__links">
          <a :href="withBase(isEn ? '/en/guide/getting-started' : '/guide/getting-started')" class="lg-hero__link lg-hero__link--primary">
            {{ isEn ? 'Get started' : '快速开始' }}
            <span aria-hidden="true">→</span>
          </a>
          <a :href="withBase(isEn ? '/en/components/button' : '/components/button')" class="lg-hero__link">
            {{ isEn ? 'Components' : '浏览组件' }}
          </a>
          <a
            href="https://senfj.github.io/liquid-glass-uni/playground/"
            target="_blank"
            rel="noreferrer"
            class="lg-hero__link"
          >
            {{ isEn ? 'H5 Playground ↗' : 'H5 移动端演示 ↗' }}
          </a>
          <a :href="withBase(isEn ? '/en/guide/agent-skill' : '/guide/agent-skill')" class="lg-hero__link">
            Agent Skill
          </a>
        </div>
      </div>
    </section>

    <!-- 2. Interactive Live Showcase -->
    <section class="lg-home-band lg-home-band--showcase">
      <div class="lg-home-wrap">
        <HomeShowcase />
      </div>
    </section>

    <!-- 3. Curated Component Index -->
    <section class="lg-home-band">
      <div class="lg-home-wrap lg-index">
        <div class="lg-index__head">
          <h2 class="lg-section-title">
            <strong>{{ isEn ? 'The components.' : '21 个原子级液态玻璃组件。' }}</strong>
            <span>
              {{
                isEn
                  ? 'Each one does a single thing the others don’t. Nothing repeats, so picking one takes a second.'
                  : '每个组件只专注一种物理动效，彼此零重叠，一秒找到最合适的那一块。'
              }}
            </span>
          </h2>
        </div>

        <ul class="lg-index__list">
          <li v-for="item in catalog" :key="item.slug">
            <a :href="withBase(isEn ? item.enLink : item.zhLink)" class="lg-index__item">
              {{ item.name }}
            </a>
          </li>
        </ul>

        <a :href="withBase(isEn ? '/en/components/button' : '/components/button')" class="lg-index__all">
          {{ isEn ? 'Browse all components →' : '查看全部组件与在线调参 →' }}
        </a>
      </div>
    </section>

    <!-- 4. Architectural Three Pillars (Fig 0.1 / 0.2 / 0.3) -->
    <section class="lg-home-band">
      <div class="lg-home-wrap">
        <h2 class="lg-pillars__heading">
          {{ isEn ? 'Built to stay out of your way' : '为真实生产体验而克制设计' }}
        </h2>

        <div class="lg-pillars">
          <article class="lg-pillar">
            <span class="lg-pillar__fig">Fig 0.1</span>
            <strong class="lg-pillar__num">1</strong>
            <h3 class="lg-pillar__sub">{{ isEn ? 'Shared WebGL2 context' : '共享 WebGL2 上下文' }}</h3>
            <p class="lg-pillar__desc">
              {{
                isEn
                  ? 'One renderer draws every glass surface on the page, and stops completely at zero GPU cost when nothing moves.'
                  : '全页所有玻璃透镜共享单个渲染管线，静止时自动暂停帧循环，实现零后台功耗。'
              }}
            </p>
          </article>

          <article class="lg-pillar">
            <span class="lg-pillar__fig">Fig 0.2</span>
            <strong class="lg-pillar__num">{{ isEn ? '4×' : '4 端' }}</strong>
            <h3 class="lg-pillar__sub">{{ isEn ? 'One Vue 3 codebase' : '一套源码全端运行' }}</h3>
            <p class="lg-pillar__desc">
              {{
                isEn
                  ? 'Runs across H5, iOS/Android App (renderjs), WeChat Mini Program (offscreen WebGL2), plus zero-uni Vue 3 Web.'
                  : '原生覆盖 H5、iOS/Android App（renderjs）、微信小程序离屏采样，并额外提供零依赖纯 Vue 3 Web 产物。'
              }}
            </p>
          </article>

          <article class="lg-pillar">
            <span class="lg-pillar__fig">Fig 0.3</span>
            <strong class="lg-pillar__num">CSS</strong>
            <h3 class="lg-pillar__sub">{{ isEn ? 'Graceful fallback' : '全环境无感降级' }}</h3>
            <p class="lg-pillar__desc">
              {{
                isEn
                  ? 'Without WebGL2, or under reduced motion, every component keeps a crisp frosted CSS surface. Never a blank box.'
                  : '在无 WebGL2、弱动效偏好或 SSR 场景下保持清晰细腻的磨砂玻璃态，绝不出现空白占位。'
              }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. Install in one command -->
    <section class="lg-home-band lg-home-band--install">
      <div class="lg-home-wrap">
        <div class="lg-install__head">
          <h2 class="lg-pillars__heading">
            {{ isEn ? 'Install in one command' : '一行命令即刻接入' }}
          </h2>
          <p class="lg-install__sub">
            {{
              isEn
                ? 'Initialize uni-app or pure Vue 3 Web with the CLI, or drop in tree-shakeable components directly.'
                : '通过 CLI 自动完成多端配置与类型注入，或直接按需引入纯 Vue 3 Web 组件。'
            }}
          </p>
        </div>

        <div class="lg-install__grid">
          <div class="lg-install__card">
            <div class="lg-install__bar">
              <div class="lg-segmented" role="tablist">
                <button
                  v-for="tab in pmTabs"
                  :key="tab.key"
                  type="button"
                  class="lg-segmented__btn"
                  :class="{ 'lg-segmented__btn--active': pm === tab.key }"
                  @click="pm = tab.key"
                >
                  {{ tab.label }}
                </button>
              </div>
              <button type="button" class="lg-copy-pill" @click="copyInstall">
                {{ copied ? (isEn ? 'Copied' : '已复制') : isEn ? 'Copy' : '复制' }}
              </button>
            </div>
            <pre class="lg-install__cmd"><code>$ {{ activeCmd }}</code></pre>
            <p class="lg-install__ai">
              {{ isEn ? 'Working with a Coding Agent? Point it at ' : '使用 Coding Agent 协作？直接接入 ' }}
              <a :href="withBase('/llms.txt')" target="_blank">llms.txt</a>
              {{ isEn ? ' or install the bundled ' : ' 或启用内置 ' }}
              <a :href="withBase(isEn ? '/en/guide/agent-skill' : '/guide/agent-skill')">Agent Skill</a>.
            </p>
          </div>

          <div class="lg-install__card">
            <div class="lg-install__bar">
              <span class="lg-install__file">App.vue</span>
              <span class="lg-install__tag">Vue 3 · ESM</span>
            </div>
            <pre class="lg-install__code"><code>&lt;script setup lang="ts"&gt;
import { GlassButton, GlassTabs } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
&lt;/script&gt;

&lt;template&gt;
  &lt;GlassTabs v-model="view" :options="views" /&gt;
  &lt;GlassButton material="tinted" color="#0071e3" label="Save" /&gt;
&lt;/template&gt;</code></pre>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { GlassSlideToConfirm } from 'liquid-glass-uni/web'
import HomeShowcase from './HomeShowcase.vue'

const { lang } = useData()
const router = useRouter()
const isEn = computed(() => lang.value.startsWith('en'))

const pmTabs = [
  { key: 'cli', label: 'CLI', cmd: 'npx liquid-glass-uni init' },
  { key: 'pnpm', label: 'pnpm', cmd: 'pnpm add liquid-glass-uni' },
  { key: 'npm', label: 'npm', cmd: 'npm install liquid-glass-uni' },
] as const

const pm = ref<(typeof pmTabs)[number]['key']>('cli')
const copied = ref(false)
const activeCmd = computed(() => pmTabs.find((t) => t.key === pm.value)?.cmd ?? '')

async function copyInstall() {
  if (typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(activeCmd.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    /* ignore clipboard permission error */
  }
}

function openComponents() {
  return new Promise((resolve) => setTimeout(resolve, 180))
}

function navigateToComponents() {
  void router.go(withBase(isEn.value ? '/en/components/button' : '/components/button'))
}

const catalog = [
  { slug: 'button', name: 'Button', zhLink: '/components/button', enLink: '/en/components/button' },
  { slug: 'action-button', name: 'Action Button', zhLink: '/components/action-button', enLink: '/en/components/tabs' },
  { slug: 'tabs', name: 'Tabs', zhLink: '/components/tabs', enLink: '/en/components/tabs' },
  { slug: 'badge', name: 'Badge', zhLink: '/components/badge', enLink: '/en/components/tabs' },
  { slug: 'slide-to-confirm', name: 'Slide to Confirm', zhLink: '/components/slide-to-confirm', enLink: '/en/components/tabs' },
  { slug: 'card', name: 'Card', zhLink: '/components/card', enLink: '/en/components/card' },
  { slug: 'button-group', name: 'Button Group', zhLink: '/components/button-group', enLink: '/en/components/button' },
  { slug: 'lens', name: 'Lens', zhLink: '/components/lens', enLink: '/en/components/menu' },
  { slug: 'slider', name: 'Slider', zhLink: '/components/slider', enLink: '/en/components/controls' },
  { slug: 'switch', name: 'Switch', zhLink: '/components/switch', enLink: '/en/components/controls' },
  { slug: 'checkbox', name: 'Checkbox', zhLink: '/components/checkbox', enLink: '/en/components/controls' },
  { slug: 'input', name: 'Input', zhLink: '/components/input', enLink: '/en/components/controls' },
  { slug: 'search', name: 'Search', zhLink: '/components/search', enLink: '/en/components/controls' },
  { slug: 'select', name: 'Select', zhLink: '/components/select', enLink: '/en/components/controls' },
  { slug: 'dialog', name: 'Dialog', zhLink: '/components/dialog', enLink: '/en/components/overlays' },
  { slug: 'popover', name: 'Popover', zhLink: '/components/popover', enLink: '/en/components/overlays' },
  { slug: 'dropdown-menu', name: 'Dropdown Menu', zhLink: '/components/dropdown-menu', enLink: '/en/components/overlays' },
  { slug: 'menu', name: 'Menu', zhLink: '/components/menu', enLink: '/en/components/menu' },
  { slug: 'accordion', name: 'Accordion', zhLink: '/components/accordion', enLink: '/en/components/overlays' },
  { slug: 'toast', name: 'Toast', zhLink: '/components/toast', enLink: '/en/components/overlays' },
  { slug: 'sweep', name: 'Sweep', zhLink: '/components/sweep', enLink: '/en/components/overlays' },
]
</script>

<style scoped>
.lg-home {
  width: 100%;
  background: var(--vp-c-bg);
}

.lg-hero {
  position: relative;
  isolation: isolate;
  padding: 88px 24px 72px;
  overflow: hidden;
  border-bottom: 1px solid var(--lg-stage-border);
}

.lg-hero__glow {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background:
    radial-gradient(ellipse 68% 62% at 50% 0%, rgba(186, 230, 253, 0.34), transparent 72%),
    radial-gradient(ellipse 46% 42% at 50% 62%, rgba(224, 242, 254, 0.24), transparent 70%);
}

.lg-hero__grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.036) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.036) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse 62% 72% at 50% 44%, #000 22%, transparent 82%);
  -webkit-mask-image: radial-gradient(ellipse 62% 72% at 50% 44%, #000 22%, transparent 82%);
}

.lg-hero__inner {
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.lg-hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 13px;
  border-radius: 999px;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
  margin-bottom: 26px;
  transition: border-color 0.16s ease, color 0.16s ease;
}

.lg-hero__eyebrow:hover {
  border-color: rgba(0, 113, 227, 0.3);
  color: var(--vp-c-text-1);
}

.lg-hero__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
}

.lg-hero__sep {
  opacity: 0.4;
}

.lg-hero__title {
  margin: 0;
  font-size: clamp(36px, 6.2vw, 64px);
  line-height: 1.08;
  font-weight: 720;
  letter-spacing: -0.036em;
  color: var(--vp-c-text-1);
}

.lg-hero__lead {
  margin: 20px 0 0;
  max-width: 580px;
  font-size: 16.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.lg-hero__slider {
  margin-top: 40px;
  width: 100%;
  max-width: 340px;
  display: flex;
  justify-content: center;
}

.lg-hero__links {
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 22px;
}

.lg-hero__link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.15s ease;
}

.lg-hero__link:hover {
  color: var(--vp-c-text-1);
}

.lg-hero__link--primary {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.lg-home-band {
  padding: 72px 24px;
  border-bottom: 1px solid var(--lg-stage-border);
}

.lg-home-band--showcase {
  padding: 56px 24px;
}

.lg-home-band--install {
  border-bottom: 0;
  padding-bottom: 92px;
}

.lg-home-wrap {
  max-width: 960px;
  margin: 0 auto;
}

.lg-index {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 28px;
}

.lg-section-title {
  margin: 0;
  max-width: 660px;
  font-size: clamp(22px, 3vw, 30px);
  line-height: 1.38;
  font-weight: 500;
  letter-spacing: -0.022em;
  color: var(--vp-c-text-2);
}

.lg-section-title strong {
  color: var(--vp-c-text-1);
  font-weight: 680;
  margin-right: 6px;
}

.lg-index__list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 720px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 10px;
}

.lg-index__item {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface);
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: all 0.16s ease;
}

.lg-index__item:hover {
  border-color: rgba(0, 113, 227, 0.3);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.lg-index__all {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.lg-index__all:hover {
  color: var(--vp-c-brand-1);
}

.lg-pillars__heading {
  margin: 0 0 42px;
  text-align: center;
  font-size: clamp(24px, 3.2vw, 34px);
  font-weight: 680;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
}

.lg-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
}

.lg-pillar {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 12px 10px;
}

.lg-pillar__fig {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-3);
  margin-bottom: 14px;
}

.lg-pillar__num {
  font-size: 46px;
  line-height: 1.05;
  font-weight: 740;
  letter-spacing: -0.04em;
  color: var(--vp-c-text-1);
}

.lg-pillar__sub {
  margin: 12px 0 8px;
  font-size: 14.5px;
  font-weight: 620;
  color: var(--vp-c-text-1);
}

.lg-pillar__desc {
  margin: 0;
  max-width: 260px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.lg-install__head {
  text-align: center;
  margin-bottom: 32px;
}

.lg-install__head .lg-pillars__heading {
  margin-bottom: 10px;
}

.lg-install__sub {
  margin: 0;
  font-size: 14.5px;
  color: var(--vp-c-text-2);
}

.lg-install__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 18px;
}

.lg-install__card {
  border-radius: 18px;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface-sub);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.lg-install__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-surface);
}

.lg-install__file {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.lg-install__tag {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.lg-copy-pill {
  height: 24px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--lg-stage-control-border);
  background: var(--lg-stage-control-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}

.lg-copy-pill:hover {
  color: var(--vp-c-brand-1);
  border-color: rgba(0, 113, 227, 0.3);
}

.lg-install__cmd,
.lg-install__code {
  margin: 0;
  padding: 18px 18px 16px;
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
}

.lg-install__ai {
  margin: auto 18px 16px;
  padding-top: 12px;
  border-top: 1px solid var(--lg-stage-border);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.lg-install__ai a {
  color: var(--vp-c-brand-1);
  font-weight: 500;
  text-decoration: none;
}

.lg-install__ai a:hover {
  text-decoration: underline;
}

:global(.dark .lg-hero__glow) {
  background:
    radial-gradient(ellipse 68% 62% at 50% 0%, rgba(56, 189, 248, 0.16), transparent 72%),
    radial-gradient(ellipse 46% 42% at 50% 62%, rgba(59, 130, 246, 0.12), transparent 70%);
}

:global(.dark .lg-hero__grid) {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
}

@media (max-width: 768px) {
  .lg-hero {
    padding: 58px 18px 52px;
  }

  .lg-pillars {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .lg-install__grid {
    grid-template-columns: 1fr;
  }
}
</style>

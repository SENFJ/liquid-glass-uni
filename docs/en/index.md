---
layout: home

hero:
  name: Liquid Glass Uni
  text: Cross-Platform WebGL2 Liquid Glass UI
  tagline: One Vue 3 codebase powering uni-app (H5, iOS/Android App, WeChat Mini Program) and standalone Vue 3 Web — with real-time optical refraction, spring physics, unified dark mode, and graceful fallbacks.
  image:
    src: /logo.svg
    alt: Liquid Glass Uni
  actions:
    - theme: brand
      text: Get Started
      link: /en/guide/getting-started
    - theme: alt
      text: Components & Demos
      link: /en/components/button
    - theme: alt
      text: uni-app H5 Playground
      link: https://senfj.github.io/liquid-glass-uni/playground/

features:
  - icon: 🔮
    title: Real WebGL2 Refraction
    details: Shared single WebGL2 context bends background light with chromatic dispersion, specular rims, and frosted blur — automatically pausing at rest for zero idle overhead.
  - icon: 📱
    title: True Cross-Platform Reach
    details: Runs natively across uni-app H5, iOS & Android App (renderjs), WeChat Mini Program (offscreen WebGL2 / Canvas2D fallback), plus a tree-shakeable zero-uni pure Vue 3 Web target.
  - icon: 🌗
    title: Dark Mode & i18n Ready
    details: Built-in --lg-* CSS theme tokens respond to .dark / [data-theme="dark"], alongside reactive zh-CN & en-US locales.
  - icon: 🤖
    title: CLI & Agent Skill Included
    details: Run npx liquid-glass-uni init / doctor or install the bundled SKILL.md so Coding Agents configure multi-platform rules flawlessly.
---

<HomeShowcase />

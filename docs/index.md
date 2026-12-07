---
layout: home

hero:
  name: Liquid Glass Uni
  text: 跨端 WebGL2 液态玻璃组件库
  tagline: 一套源码同时驱动 uni-app（H5 / iOS / Android / 微信小程序）与纯 Vue 3 Web，内置实时光学折射、弹簧物理与多端优雅降级。
  image:
    src: /logo.svg
    alt: Liquid Glass Uni
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/getting-started
    - theme: alt
      text: 浏览组件与调参
      link: /components/button
    - theme: alt
      text: uni-app H5 移动端体验
      link: https://senfj.github.io/liquid-glass-uni/playground/
    - theme: alt
      text: Agent Skill 接入
      link: /guide/agent-skill

features:
  - icon: 🔮
    title: 真实 WebGL2 光学折射
    details: 每个交互控件都是一块会弯曲光线、产生色散与边缘高光的光学透镜；全局共享渲染管线，静止时自动休眠零开销。
  - icon: 📱
    title: 全端覆盖，一套代码运行
    details: 深度适配 H5、iOS/Android App（renderjs）、微信小程序（离屏 WebGL2 / Canvas2D 降级），并额外提供零依赖的纯 Vue 3 Web 产物。
  - icon: 🌊
    title: 闭式弹簧物理动效
    details: 从按压膨胀、液态水滴融合（Merge）、分段透镜拖拽（Travel）到全屏光学水波转场（Sweep），所有动效均由真实弹簧阻尼驱动。
  - icon: 🤖
    title: 原生 Agent Skill 支持
    details: 内置标准 SKILL.md、多端规则速查与自动诊断脚本，帮助 Coding Agent 零踩坑完成接入与微信小程序背景采样配置。
---

<HomeShowcase />

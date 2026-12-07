<template>
  <DemoStage default-wallpaper="ocean">
    <div class="lg-demo-row">
      <GlassBadge label="LIVE" color="#2563eb" />
      <GlassBadge label="BETA" color="#7c3aed" :speed="0.55" />
      <GlassBadge label="NEW" color="#0d9488" dot-color="#a7f3d0" :speed="0.35" />
      <GlassBadge label="PRO" color="#e11d48" :tint="0.88" />
    </div>
    <p class="lg-demo-note">文字在玻璃柱体内无缝循环流过，并伴随表面高光与弯曲畸变</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { GlassBadge } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'
</script>

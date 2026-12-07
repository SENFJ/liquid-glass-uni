<template>
  <DemoStage default-wallpaper="aurora" :min-height="260">
    <div class="lg-demo-col">
      <GlassRangeSlider v-model="val" label="液态滑块" :min="0" :max="100" />
      <GlassRangeSlider v-model="valLg" label="大尺寸滑块" size="lg" color="#7c3aed" :min="0" :max="100" />
      <div class="lg-demo-row" style="justify-content: space-between;">
        <GlassSwitch v-model="sw" label="光学开关" description="可点击或横向拖拽拨动" />
        <GlassSwitch v-model="swSm" size="sm" color="#0d9488" label="小尺寸" />
      </div>
      <div class="lg-demo-row" style="justify-content: space-between;">
        <GlassCheckbox v-model="cb1" label="圆角复选框" description="按压微膨胀效果" />
        <GlassCheckbox v-model="cb2" shape="circle" color="#7c3aed" label="圆形复选框" />
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassCheckbox, GlassRangeSlider, GlassSwitch } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const val = ref(64)
const valLg = ref(38)
const sw = ref(true)
const swSm = ref(false)
const cb1 = ref(true)
const cb2 = ref(false)
</script>

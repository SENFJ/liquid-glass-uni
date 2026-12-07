<template>
  <view
    class="lg-dialog__footer"
    :class="{
      'lg-dialog-footer--stack': stack === true,
      'lg-dialog-footer--row': stack === false,
    }"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

withDefaults(defineProps<{ stack?: boolean | null }>(), { stack: null })
</script>

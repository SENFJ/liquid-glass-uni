<template>
  <text v-if="message" class="lg-field__error" role="alert">{{ message }}</text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

defineProps<{ message?: string }>()
</script>

<style>
.lg-field__error {
  display: block;
  margin: 5px 10px 0;
  color: #ad3441;
  font-size: 12px;
}
</style>

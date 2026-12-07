<template>
  <div class="lg-when">
    <div class="lg-when__col">
      <p class="lg-when__title">{{ isEn ? 'Use it for' : '适用场景' }}</p>
      <ul class="lg-when__list">
        <li v-for="(item, idx) in use" :key="idx" class="lg-when__item">
          <svg
            class="lg-when__icon lg-when__icon--ok"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.3"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>

    <div class="lg-when__col">
      <p class="lg-when__title">{{ isEn ? 'Not for' : '不适用场景' }}</p>
      <ul class="lg-when__list">
        <li v-for="(item, idx) in avoid" :key="idx" class="lg-when__item">
          <svg
            class="lg-when__icon lg-when__icon--no"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

defineProps<{
  use: string[]
  avoid: string[]
}>()

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
</script>

<style scoped>
.lg-when {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin: 18px 0 28px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--lg-stage-border);
  background: var(--lg-stage-border);
}

.lg-when__col {
  padding: 18px 20px;
  background: var(--lg-stage-surface);
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.lg-when__title {
  margin: 0 !important;
  font-size: 13px !important;
  font-weight: 620 !important;
  color: var(--vp-c-text-1) !important;
  line-height: 1.3 !important;
}

.lg-when__list {
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lg-when__item {
  margin: 0 !important;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.lg-when__icon {
  margin-top: 3px;
  flex-shrink: 0;
}

.lg-when__icon--ok {
  color: #10b981;
}

.lg-when__icon--no {
  color: var(--vp-c-text-3);
  opacity: 0.72;
}

@media (max-width: 640px) {
  .lg-when {
    grid-template-columns: 1fr;
  }
}
</style>

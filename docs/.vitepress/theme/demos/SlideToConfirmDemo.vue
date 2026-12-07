<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="312"
    filename="glass-slide-to-confirm.vue"
    :code="snippet"
  >
    <div class="stc-stage">
      <!-- 去套盒化单焦点展示：左侧极简数字信息 + 右侧全尺寸液态滑轨 -->
      <div class="stc-left">
        <span class="stc-eyebrow">
          {{ isEn ? activeScene.enEyebrow : activeScene.zhEyebrow }}
        </span>
        <strong class="stc-clock">{{ activeScene.figure }}</strong>
        <span class="stc-sub">
          {{
            confirmedCount > 0
              ? isEn
                ? `Confirmed ×${confirmedCount}`
                : `已确认 ${confirmedCount} 次`
              : isEn
                ? activeScene.enDesc
                : activeScene.zhDesc
          }}
        </span>
      </div>

      <div class="stc-right">
        <GlassSlideToConfirm
          :key="sceneKey + ':' + size + ':' + mirror"
          :label="isEn ? activeScene.enLabel : activeScene.zhLabel"
          :pending-label="isEn ? activeScene.enPending : activeScene.zhPending"
          :success-label="isEn ? activeScene.enSuccess : activeScene.zhSuccess"
          :size="size"
          :mirror="mirror"
          :fill="fill"
          :shimmer="shimmer"
          :color="color"
          :action="confirmWork"
          :reset-after="1900"
          @confirm="onConfirm"
        />
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Scene' : '场景' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="item in scenes"
            :key="item.key"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': sceneKey === item.key }"
            @click="switchScene(item.key)"
          >
            {{ isEn ? item.enTitle : item.zhTitle }}
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in sizes"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="mirror" type="checkbox" />
          {{ isEn ? 'Mirror lens' : '锁屏镜面' }}
        </label>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="fill" type="checkbox" />
          {{ isEn ? 'Track fill' : '轨道填充' }}
        </label>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="shimmer" type="checkbox" />
          {{ isEn ? 'Shimmer' : '流光' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSlideToConfirm, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const sizes = ['sm', 'md', 'lg', 'xl'] as const
const size = ref<(typeof sizes)[number]>('xl')
const mirror = ref(true)
const fill = ref(true)
const shimmer = ref(true)
const confirmedCount = ref(0)

const scenes = [
  {
    key: 'alarm',
    zhTitle: '闹钟',
    enTitle: 'Alarm',
    zhEyebrow: '清晨唤醒',
    enEyebrow: 'Time to wake up',
    figure: '07:30',
    zhDesc: '右滑关闭今日闹钟',
    enDesc: 'Drag across to stop',
    zhLabel: '滑动停止',
    enLabel: 'Slide to stop',
    zhPending: '正在关闭…',
    enPending: 'Stopping…',
    zhSuccess: '已关闭',
    enSuccess: 'Stopped',
    color: '#0071e3',
  },
  {
    key: 'pay',
    zhTitle: '支付',
    enTitle: 'Pay',
    zhEyebrow: '实时结算 · #0418',
    enEyebrow: 'Order · #0418',
    figure: '¥ 1,280',
    zhDesc: '拖过 90% 阈值确认',
    enDesc: 'Past 90% commits',
    zhLabel: '右滑确认支付',
    enLabel: 'Slide to pay',
    zhPending: '结算中…',
    enPending: 'Processing…',
    zhSuccess: '支付成功',
    enSuccess: 'Paid',
    color: '#0071e3',
  },
  {
    key: 'danger',
    zhTitle: '清空',
    enTitle: 'Purge',
    zhEyebrow: '高危确认',
    enEyebrow: 'Irreversible',
    figure: '1.8 GB',
    zhDesc: '释放本地着色器缓存',
    enDesc: 'Clear cached shaders',
    zhLabel: '滑动确认清空',
    enLabel: 'Slide to purge',
    zhPending: '清理中…',
    enPending: 'Purging…',
    zhSuccess: '已清空',
    enSuccess: 'Cleared',
    color: '#e11d48',
  },
] as const

const sceneKey = ref<(typeof scenes)[number]['key']>('alarm')
const activeScene = computed(() => scenes.find((s) => s.key === sceneKey.value) ?? scenes[0])
const color = computed(() => activeScene.value.color)

function switchScene(key: (typeof scenes)[number]['key']) {
  sceneKey.value = key
}

function confirmWork() {
  return new Promise((resolve) => setTimeout(resolve, 680))
}

function onConfirm() {
  confirmedCount.value += 1
  toast.success(isEn.value ? activeScene.value.enSuccess : activeScene.value.zhSuccess)
}

const snippet = computed(
  () => `<GlassSlideToConfirm
  size="${size.value}"${mirror.value ? '\n  mirror' : ''}
  label="${isEn.value ? activeScene.value.enLabel : activeScene.value.zhLabel}"
  color="${color.value}"${!fill.value ? '\n  :fill="false"' : ''}${!shimmer.value ? '\n  :shimmer="false"' : ''}
  :action="onConfirm"
  :reset-after="1900"
/>`,
)
</script>

<style scoped>
.stc-stage {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px 36px;
  padding: 12px 8px;
}

.stc-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 168px;
}

.stc-eyebrow {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.stc-clock {
  font-size: 46px;
  line-height: 1.05;
  font-weight: 720;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}

.stc-sub {
  margin-top: 2px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.stc-right {
  flex: 1 1 260px;
  max-width: 310px;
  display: flex;
  justify-content: center;
}

@media (max-width: 580px) {
  .stc-stage {
    justify-content: center;
    text-align: center;
  }

  .stc-left {
    align-items: center;
  }
}
</style>

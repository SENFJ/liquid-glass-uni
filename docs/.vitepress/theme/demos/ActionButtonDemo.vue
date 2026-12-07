<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    show-tempo
    :min-height="330"
    filename="glass-action-button-merge.vue"
    :code="snippet"
  >
    <div class="ab-stage">
      <!-- 细密坐标参考点阵 + 水平光轨：清晰呈现液滴箭头与按钮主体的融合折射 -->
      <div class="ab-grid" aria-hidden="true" />
      <div class="ab-rail" aria-hidden="true" />

      <div class="ab-card">
        <div class="ab-head">
          <div class="ab-title-wrap">
            <span class="ab-dot" :class="'ab-dot--' + deployState" />
            <span class="ab-title">
              {{ isEn ? 'Production Pipeline · v0.2.0' : '生产发布管线 · v0.2.0' }}
            </span>
          </div>
          <span class="ab-badge">
            {{ isEn ? `Deploys: ${deployCount}` : `已发布 ${deployCount} 次` }}
          </span>
        </div>

        <!-- 三组并列动作场景：主可调参按钮、着色态、失败自动重试态 -->
        <div class="ab-actions">
          <GlassActionButton
            :label="isEn ? 'Deploy release' : '发布更新'"
            :pending-label="isEn ? 'Deploying…' : '正在构建…'"
            :success-label="isEn ? 'Deployed' : '已上线'"
            :material="material"
            :size="size"
            :tint="tint"
            :action="okAction"
            :reset-after="1800"
            @success="onDeploySuccess"
          />

          <GlassActionButton
            :label="isEn ? 'Publish tinted' : '着色发布'"
            :pending-label="isEn ? 'Uploading…' : '上传产物…'"
            :success-label="isEn ? 'Live' : '已生效'"
            material="tinted"
            :size="size"
            :action="tintedAction"
            :reset-after="1600"
            @success="toast.success(isEn ? 'Published tinted build' : '着色构建已同步至 CDN')"
          />

          <GlassActionButton
            :label="isEn ? 'Sync with retry' : '失败重试演练'"
            :pending-label="isEn ? 'Connecting…' : '连接节点…'"
            :success-label="isEn ? 'Recovered' : '重试成功'"
            :error-label="isEn ? 'Failed · Retry' : '超时 · 点我重试'"
            :size="size"
            :action="failOnce"
            :reset-after="2200"
            @error="
              toast.error(
                isEn
                  ? 'First attempt timed out — click again to retry'
                  : '首次请求超时，再次点击即可无缝重试',
              )
            "
            @success="toast.success(isEn ? 'Recovered on retry!' : '重试成功，状态已恢复！')"
          />
        </div>

        <p class="ab-hint">
          {{
            isEn
              ? 'Press to watch the detached arrow droplet melt into the pill body during pending, then bud back out on reset.'
              : '点击按钮观察右侧独立箭头水滴融回主胶囊，执行完成后再沿弹簧曲线重新析出；顶栏可对比标准/疾速节奏。'
          }}
        </p>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassActionButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg'>('lg')
const tint = ref(0.65)
const deployCount = ref(0)
const deployState = ref<'idle' | 'busy' | 'done'>('idle')
const attempts = ref(0)

const okAction = () => {
  deployState.value = 'busy'
  return new Promise((resolve) => setTimeout(resolve, 950))
}

function onDeploySuccess() {
  deployCount.value++
  deployState.value = 'done'
  toast.success(isEn.value ? 'Release deployed to edge nodes' : '发布成功，边缘节点已刷新')
  setTimeout(() => {
    deployState.value = 'idle'
  }, 1800)
}

const tintedAction = () => new Promise((resolve) => setTimeout(resolve, 800))

const failOnce = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      attempts.value++
      if (attempts.value % 2 === 1) reject(new Error('network'))
      else resolve(true)
    }, 780)
  })

const snippet = computed(
  () => `<GlassActionButton
  label="${isEn.value ? 'Deploy release' : '发布更新'}"
  pending-label="${isEn.value ? 'Deploying…' : '正在构建…'}"
  success-label="${isEn.value ? 'Deployed' : '已上线'}"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"
  :action="deploy"
  :reset-after="1800"
/>`,
)
</script>

<style scoped>
.ab-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: 310px;
  padding: 28px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
}

.ab-grid {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background-image: radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px);
  background-size: 20px 20px;
  mask-image: radial-gradient(ellipse at center, #000 40%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse at center, #000 40%, transparent 80%);
}

.ab-rail {
  position: absolute;
  left: 8%;
  right: 8%;
  top: 52%;
  height: 1px;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(37, 99, 235, 0.28), transparent);
}

.ab-card {
  width: 100%;
  max-width: 580px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}

.ab-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.65);
  border: 1px solid rgba(15, 23, 42, 0.08);
  font-size: 12px;
}

.ab-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1e293b;
}

.ab-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #94a3b8;
  transition:
    background 0.25s ease,
    box-shadow 0.25s ease;
}

.ab-dot--busy {
  background: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.2);
}

.ab-dot--done {
  background: #10b981;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.22);
}

.ab-badge {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.ab-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.ab-hint {
  margin: 0;
  max-width: 480px;
  text-align: center;
  font-size: 12px;
  line-height: 1.55;
  color: #64748b;
}

:global(.lg-theme-dark) .ab-grid,
:global(.dark) .ab-grid {
  background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px);
}

:global(.lg-theme-dark) .ab-head,
:global(.dark) .ab-head {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark) .ab-title-wrap,
:global(.dark) .ab-title-wrap {
  color: #f1f5f9;
}

:global(.lg-theme-dark) .ab-badge,
:global(.dark) .ab-badge,
:global(.lg-theme-dark) .ab-hint,
:global(.dark) .ab-hint {
  color: rgba(248, 250, 252, 0.68);
}
</style>

<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="268"
    filename="glass-button-group-split.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="bg-split-wrap">
        <!-- Row 1: Split action button + Read-only branch text & copy -->
        <div class="bg-split-row">
          <GlassDropdownMenu
            align="end"
            :label="isEn ? 'Follow options' : '关注选项'"
            :items="followItems"
            @select="onFollowOption"
          >
            <template #anchor>
              <GlassButtonGroup size="lg" color="#0071e3" :label="isEn ? 'Follow' : '关注'">
                <GlassButtonGroupItem
                  :label="following ? (isEn ? 'Following' : '已关注') : isEn ? 'Follow' : '关注'"
                  @click="toggleFollow"
                />
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  icon="chevron-down"
                  :label="isEn ? 'Follow options' : '关注选项'"
                  icon-only
                  popup-trigger
                />
              </GlassButtonGroup>
            </template>
          </GlassDropdownMenu>

          <GlassButtonGroup
            size="lg"
            :color="dark ? '#ffffff' : '#1d1d1f'"
            :label="isEn ? 'Git branch' : '分支操作'"
          >
            <GlassButtonGroupText icon="git-branch" text="main" />
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              icon="copy"
              :label="copied ? (isEn ? 'Copied' : '已复制') : isEn ? 'Copy' : '复制'"
              @click="copyBranch"
            />
          </GlassButtonGroup>
        </div>

        <!-- Row 2: Three sizes (sm / md / lg) in clean Porcelain White glass -->
        <div class="bg-split-row">
          <GlassButtonGroup
            v-for="s in (['sm', 'md', 'lg'] as const)"
            :key="s"
            :size="s"
            :label="isEn ? `Edit (${s})` : `编辑（${s}）`"
          >
            <GlassButtonGroupItem :label="isEn ? 'Cut' : '剪切'" @click="toast.show(isEn ? 'Cut' : '已剪切')" />
            <GlassButtonGroupItem :label="isEn ? 'Copy' : '复制'" @click="toast.show(isEn ? 'Copied' : '已复制')" />
            <GlassButtonGroupItem :label="isEn ? 'Paste' : '粘贴'" @click="toast.show(isEn ? 'Pasted' : '已粘贴')" />
          </GlassButtonGroup>
        </div>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
  GlassDropdownMenu,
  toast,
  type GlassMenuEntry,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const following = ref(false)
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const followItems = computed<GlassMenuEntry[]>(() =>
  isEn.value
    ? [
        { value: 'all', label: 'All updates', icon: 'bell' },
        { value: 'releases', label: 'Releases only', icon: 'tag' },
        { value: 'mute', label: 'Mute notifications', icon: 'bell-off' },
      ]
    : [
        { value: 'all', label: '接收全部动态', icon: 'bell' },
        { value: 'releases', label: '仅版本发布', icon: 'tag' },
        { value: 'mute', label: '免打扰', icon: 'bell-off' },
      ],
)

function toggleFollow() {
  following.value = !following.value
  toast.show(
    following.value
      ? isEn.value
        ? 'Now following'
        : '已关注'
      : isEn.value
        ? 'Unfollowed'
        : '已取消关注',
  )
}

function onFollowOption(item: GlassMenuEntry) {
  following.value = item.value !== 'mute'
  toast.show(`${item.label}`)
}

async function copyBranch() {
  try {
    await navigator.clipboard?.writeText('main')
  } catch {
    /* ignore clipboard permission error */
  }
  copied.value = true
  toast.success(isEn.value ? 'Copied branch "main"' : '已复制分支名 main')
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1500)
}

const snippet = computed(
  () => `<!-- Split button -->
<GlassButtonGroup size="lg" color="#0071e3" label="Follow">
  <GlassButtonGroupItem label="${isEn.value ? 'Follow' : '关注'}" @click="toggleFollow" />
  <GlassButtonGroupSeparator />
  <GlassButtonGroupItem icon="chevron-down" label="${isEn.value ? 'Follow options' : '关注选项'}" icon-only popup-trigger />
</GlassButtonGroup>

<!-- Read-only text + copy -->
<GlassButtonGroup size="lg" color="#1d1d1f" label="Branch">
  <GlassButtonGroupText icon="git-branch" text="main" />
  <GlassButtonGroupSeparator />
  <GlassButtonGroupItem icon="copy" label="${isEn.value ? 'Copy' : '复制'}" @click="copyBranch" />
</GlassButtonGroup>

<!-- Three sizes (sm / md / lg) -->
<GlassButtonGroup v-for="s in ['sm', 'md', 'lg']" :key="s" :size="s">
  <GlassButtonGroupItem label="${isEn.value ? 'Cut' : '剪切'}" />
  <GlassButtonGroupItem label="${isEn.value ? 'Copy' : '复制'}" />
  <GlassButtonGroupItem label="${isEn.value ? 'Paste' : '粘贴'}" />
</GlassButtonGroup>`,
)
</script>

<style scoped>
.bg-split-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 36px;
  padding: 8px 0;
}

.bg-split-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
</style>

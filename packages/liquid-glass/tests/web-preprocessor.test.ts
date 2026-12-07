import { describe, expect, it } from 'vitest'
import { stripUniDirectives, transformUniSfcForWeb } from '../scripts/uni-web-transform.mjs'

describe('uni-app to pure Vue 3 Web preprocessor', () => {
  it('strips non-H5 conditional blocks across JS, HTML and CSS comments', () => {
    const source = [
      'const a = 1',
      '// #ifdef H5',
      'const h5Only = true',
      '// #endif',
      '// #ifdef MP-WEIXIN',
      'const wxOnly = true',
      '// #endif',
      '// #ifdef H5 || APP-PLUS',
      'const shared = true',
      '// #endif',
      '// #ifndef H5',
      'const notH5 = true',
      '// #endif',
    ].join('\n')

    const out = stripUniDirectives(source, ['H5'])
    expect(out).toContain('const h5Only = true')
    expect(out).toContain('const shared = true')
    expect(out).not.toContain('wxOnly')
    expect(out).not.toContain('notH5')
  })

  it('transforms uni-app tags & attributes in Vue SFCs and strips renderjs', () => {
    const sfc = `
<template>
  <!-- #ifdef H5 -->
  <view class="box">
    <text>Hello</text>
    <image src="/a.png" mode="aspectFit" />
    <button hover-class="none" :form-type="formType">Go</button>
  </view>
  <!-- #endif -->
  <!-- #ifdef APP-PLUS -->
  <view class="app-only" />
  <!-- #endif -->
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
import { onShow } from '@dcloudio/uni-app'
// #endif
const formType = undefined
</script>
<!-- #ifdef APP-PLUS -->
<script module="glass" lang="renderjs">
export default {}
</script>
<!-- #endif -->
<style>
.box > text { color: red; }
</style>
`.trim()

    const out = transformUniSfcForWeb(sfc)
    expect(out).toContain('<div class="box">')
    expect(out).toContain('<span>Hello</span>')
    expect(out).toContain('<img src="/a.png" />')
    expect(out).toContain(':type="formType || \'button\'"')
    expect(out).not.toContain('hover-class')
    expect(out).not.toContain('app-only')
    expect(out).not.toContain('renderjs')
    expect(out).not.toContain('@dcloudio/uni-app')
    expect(out).toContain('.box > span { color: red; }')
  })
})

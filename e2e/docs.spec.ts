import { test, expect } from '@playwright/test'

function collectErrors(page: import('@playwright/test').Page) {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  return errors
}

test('homepage showcase renders and responds to interactions with zero errors', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.getByText('Liquid Glass Uni').first()).toBeVisible()

  await page.getByRole('button', { name: '透明玻璃按钮' }).click()
  await expect(page.getByText('按压膨胀 + 边缘实时折射')).toBeVisible()

  await page.getByRole('radio', { name: '物理控件' }).click()
  await expect(page.getByText('光学折射强度')).toBeVisible()
  await expect(page.getByRole('switch', { name: '共享 WebGL2 管线' })).toBeVisible()

  // Toggle VitePress dark theme and confirm DemoStage auto-adapts to dark glass canvas
  await page.getByRole('switch', { name: /dark theme|主题/i }).click()
  await expect(page.locator('.lg-demo-canvas.lg-theme-dark').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('GlassButton page renders all original demos and live code viewer', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/button', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('button', { name: '启动液态玻璃' })).toBeVisible()

  await page.getByRole('button', { name: '启动液态玻璃' }).click()
  await expect(page.getByRole('button', { name: '引擎运行中' })).toBeVisible()

  await expect(page.getByText('暮色山脊', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '创建应用' })).toBeVisible()
  await expect(page.getByRole('button', { name: '按住向四周拖拽' })).toBeVisible()

  await page.getByRole('button', { name: '查看完整源码' }).first().click()
  await expect(page.locator('.lg-demo-code-panel').first()).toContainText('<GlassButton')
  expect(errors).toEqual([])
})

test('GlassPopover supports both shortcut title/description props and slot mode', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/popover')

  await page.getByRole('button', { name: '快捷 Props 气泡' }).click()
  await expect(page.getByText('一行搞定气泡')).toBeVisible()
  await page.getByRole('button', { name: '关闭' }).click()

  await page.getByRole('button', { name: '插槽定制气泡' }).click()
  await expect(page.getByText('完全自由组合')).toBeVisible()
  await page.getByRole('button', { name: '我知道了' }).click()
  expect(errors).toEqual([])
})

test('GlassTabs page renders original platform, studio icon, and mobile dock demos cleanly', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/tabs', { waitUntil: 'domcontentloaded' })
  await page.getByRole('radiogroup', { name: '运行平台' }).getByRole('radio', { name: '微信小程序' }).click()
  await expect(page.getByText('原生 wxcomponents')).toBeVisible()

  await page.getByRole('button', { name: '调色' }).click()
  await expect(page.getByText('已应用电影调色 LUT #1')).toBeVisible()

  await page.getByRole('radio', { name: '灵感' }).click()
  await expect(page.getByText('收藏的跨端界面与着色器方案')).toBeVisible()
  expect(errors).toEqual([])
})

test('GlassCard page renders live marquee cards and static widgets cleanly', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/card', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('16°')).toBeVisible()
  await expect(page.getByText('Star liquid-glass-uni')).toBeVisible()
  await expect(page.getByText('Slow Liquid')).toBeVisible()
  expect(errors).toEqual([])
})

test('GlassMenu supports checkboxes, radio groups, and destructive items', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/menu')

  await page.getByRole('button', { name: '文档菜单' }).click()
  await page.getByRole('menuitemcheckbox', { name: '智能参考线' }).click()
  await expect(page.getByText('参考线：开')).toBeVisible()

  await page.getByRole('menuitem', { name: /删除文件/ }).click()
  await expect(page.getByText('已触发危险删除操作')).toBeVisible()
  expect(errors).toEqual([])
})

test('GlassLens attaches to custom radiogroup controls', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/lens')

  await expect(page.getByText('¥199', { exact: true })).toBeVisible()
  await page.getByRole('radio', { name: '按月付费' }).click()
  await expect(page.getByText('¥29', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('all split component docs & English docs load with zero errors', async ({ page }) => {
  test.setTimeout(90_000)
  const errors = collectErrors(page)
  const paths = [
    '/components/card',
    '/components/tabs',
    '/components/lens',
    '/components/switch',
    '/components/checkbox',
    '/components/slider',
    '/components/input',
    '/components/search',
    '/components/select',
    '/components/dialog',
    '/components/dropdown-menu',
    '/components/menu',
    '/components/accordion',
    '/components/toast',
    '/components/sweep',
    '/en/',
    '/en/components/button',
    '/en/components/menu',
  ]

  for (const route of paths) {
    const res = await page.goto(route, { waitUntil: 'domcontentloaded' })
    expect(res?.status()).toBe(200)
    await expect(page.locator('.lg-demo-canvas').first()).toBeVisible()
  }

  for (const guideRoute of ['/guide/layout', '/en/guide/layout']) {
    const res = await page.goto(guideRoute, { waitUntil: 'domcontentloaded' })
    expect(res?.status()).toBe(200)
    await expect(page.locator('.vp-doc h1').first()).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('co-deployed uni-app H5 playground renders interactively at /playground/', async ({ page }) => {
  const errors = collectErrors(page)
  const res = await page.goto('/playground/')
  expect(res?.status()).toBe(200)
  await expect(page.getByText('Liquid Glass Uni').first()).toBeVisible()
  await expect(page.getByText('Tabs 分段导航（Travel）')).toBeVisible()
  expect(errors).toEqual([])
})

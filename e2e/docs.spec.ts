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

test('GlassButton page supports live optical parameter controls and code viewer', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/components/button')
  await expect(page.getByRole('button', { name: '实时调参按钮' })).toBeVisible()

  await page.getByRole('button', { name: '实时调参按钮' }).click()
  await expect(page.getByText('点击次数：1')).toBeVisible()

  await page.getByRole('button', { name: '查看完整源码' }).click()
  await expect(page.locator('.lg-demo-code-panel')).toContainText('<GlassButton')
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

test('all split component docs & English docs load with zero errors', async ({ page }) => {
  const errors = collectErrors(page)
  const paths = [
    '/components/card',
    '/components/tabs',
    '/components/switch',
    '/components/checkbox',
    '/components/slider',
    '/components/input',
    '/components/search',
    '/components/select',
    '/components/dialog',
    '/components/dropdown-menu',
    '/components/accordion',
    '/components/toast',
    '/components/sweep',
    '/en/',
    '/en/components/button',
  ]

  for (const route of paths) {
    const res = await page.goto(route)
    expect(res?.status()).toBe(200)
    await expect(page.locator('.lg-demo-canvas').first()).toBeVisible()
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

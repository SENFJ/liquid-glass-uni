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
  await expect(page.getByRole('button', { name: '播放' })).toBeVisible()

  await page.getByRole('button', { name: '播放' }).click()
  await expect(page.getByRole('button', { name: '暂停' })).toBeVisible()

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

test('GlassTabs page renders original platform, studio icon, and mobile dock demos cleanly', async ({
  page,
}) => {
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

  // Single circular '...' trigger grows into centered menu
  await page.getByRole('button', { name: '更多操作' }).click()
  await expect(page.getByRole('menuitem', { name: '收藏到资料库' })).toBeVisible()
  await page.keyboard.press('Escape')

  // Scroll to second demo so the menu opens downward over the following doc heading (regression check for stacking context)
  const docMenuBtn = page.getByRole('button', { name: '文档菜单' })
  await docMenuBtn.scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy(0, 140))
  await docMenuBtn.click()
  await page.getByRole('menuitemcheckbox', { name: '智能参考线' }).click()
  await expect(page.getByText('参考线：开')).toBeVisible()

  const delItem = page.getByRole('menuitem', { name: /删除文件/ })
  await delItem.hover()
  await delItem.click()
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

test('GlassToast stacks, expands with frosted header, and enforces single-corner exclusivity', async ({
  page,
}) => {
  const errors = collectErrors(page)
  await page.goto('/components/toast', { waitUntil: 'domcontentloaded' })

  const sendBtn = page.getByRole('button', { name: '发送通知' })
  await sendBtn.click()
  await page.waitForTimeout(160)
  await sendBtn.click()
  await expect(page.locator('.lg-toaster--top [data-glass-toast]')).toHaveCount(2)

  // Click pile to expand list and verify frosted header buttons
  await page.locator('.lg-toaster--top [data-glass-toast]').first().click()
  await expect(page.locator('.lg-toaster--top .lg-toaster__bar')).toContainText('通知中心')
  const clearBtn = page.locator('.lg-toaster--top .lg-toaster__head-btn').last()
  const clearBox = await clearBtn.boundingBox()
  expect(Math.round(clearBox?.width ?? 0)).toBeLessThanOrEqual(34)

  // Triggering a toast in bottom-center clears the earlier top-right corner automatically
  const msgBtn = page.getByRole('button', { name: '收到新消息' })
  await msgBtn.scrollIntoViewIfNeeded()
  await msgBtn.click()
  await expect(page.locator('.lg-toaster--center [data-glass-toast][data-front]')).toBeVisible()
  await expect(page.locator('.lg-toaster--top [data-glass-toast]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('GlassDialog, GlassInput error pill, GlassSearch completion/chips, and GlassButtonGroup reveal work cleanly', async ({
  page,
}) => {
  const errors = collectErrors(page)

  // GlassDialog: Apple HIG 38px pane, data-glass-skip on scrim/surface, capsule action buttons
  await page.goto('/components/dialog', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: '打开 GlassDialog' }).click()
  await expect(page.locator('.lg-dialog__surface[data-glass-skip]')).toBeVisible()
  await expect(page.locator('.lg-dialog__scrim[data-glass-skip]')).toBeVisible()
  await expect(page.locator('.lg-dialog-close--solid[data-glass-pick]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.lg-dialog__surface')).toHaveCount(0)

  // GlassInput: Lué Studio floating error pill + droplet clear button + shadow toggle
  await page.goto('/components/input', { waitUntil: 'domcontentloaded' })
  const firstInputShell = page.locator('.lg-field__shell').first()
  await expect(firstInputShell).not.toHaveClass(/lg-field--no-shadow/)
  await page.getByLabel('底部阴影').first().uncheck()
  await expect(firstInputShell).toHaveClass(/lg-field--no-shadow/)
  await page.getByRole('button', { name: '触发抖动校验' }).click()
  await expect(page.locator('.lg-field-error__pill').first()).toContainText('域名中不能包含空格')
  await expect(page.locator('.lg-field__clear--shown').first()).toBeVisible()

  // GlassSearch: shadow toggle + inline ghost completion + matching-layer filter chips
  await page.goto('/components/search', { waitUntil: 'domcontentloaded' })
  const searchBox = page.locator('.lg-search__box').first()
  await expect(searchBox).not.toHaveClass(/lg-search__box--no-shadow/)
  await page.getByLabel('底部阴影').first().uncheck()
  await expect(searchBox).toHaveClass(/lg-search__box--no-shadow/)
  const searchInput = page.locator('.lg-search__input').first()
  await searchInput.click()
  await searchInput.fill('gl')
  await expect(page.locator('.lg-search__ghost')).toContainText('assButton')
  await expect(page.locator('.lg-search__filter-chip')).toHaveCount(2)

  // GlassButtonGroup: nested 4-body toolbar + hover reveal expansion + growing GlassMenu + vertical map zoom
  await page.goto('/components/button-group', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('[role="toolbar"] [role="group"]')).toHaveCount(4)
  const revealBtn = page.locator('.lg-group__item--reveal').first()
  const beforeBox = await revealBtn.boundingBox()
  await revealBtn.hover()
  await page.waitForTimeout(420)
  const revealBox = await revealBtn.boundingBox()
  expect(revealBox?.width ?? 0).toBeGreaterThan((beforeBox?.width ?? 32) + 20)
  await page.mouse.move(10, 10)

  // Click More (...) GlassButtonGroup anchor inside GlassMenu and verify menu grows open
  await page.getByRole('button', { name: '更多' }).click()
  await expect(page.getByRole('menuitem', { name: '标为已读' })).toBeVisible()
  await page.keyboard.press('Escape')

  // Vertical map zoom controls increment and disable at boundary
  const zoomInBtn = page.getByRole('button', { name: '放大' })
  await zoomInBtn.scrollIntoViewIfNeeded()
  await zoomInBtn.click()
  await zoomInBtn.click()
  await expect(page.getByText('Zoom 5')).toBeVisible()
  await expect(zoomInBtn).toHaveAttribute('aria-disabled', 'true')
  expect(errors).toEqual([])
})

test('Dark Mode keeps high-contrast ink, inline SVG icons, and dark demo cards across overlays', async ({
  page,
}) => {
  const errors = collectErrors(page)
  await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'dark'))

  // GlassSelect dark mode: menu rows & trigger inherit crisp light ink, icons render inline <svg>
  await page.goto('/components/select', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.locator('.lg-popup__trigger').first().click()
  await page.waitForTimeout(350)
  const rowColor = await page
    .locator('.lg-menu-row')
    .nth(1)
    .evaluate((el) => getComputedStyle(el).color)
  const m = rowColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  const lum = m ? 0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3]) : 0
  expect(lum).toBeGreaterThan(180)

  // GlassButtonGroup dark mode: map panel adapts dark & GlassIcon renders inline SVG inheriting currentColor
  await page.goto('/components/button-group', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('svg.lg-icon').first()).toBeVisible()
  const mapBg = await page.locator('.bg-map').evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(mapBg).not.toBe('rgb(243, 245, 248)')

  // GlassPopover dark mode: translucent dark demo card alpha-composites to dark tone (never washed-out light glass)
  await page.goto('/components/popover', { waitUntil: 'domcontentloaded' })
  const popoverTrigger = page.locator('.lg-popup__trigger').first()
  await expect(popoverTrigger).toBeVisible()
  await popoverTrigger.click()
  const popoverPanel = page.locator('.lg-popup__panel[data-open]').first()
  await expect(popoverPanel).toBeVisible()
  await expect(popoverTrigger).toHaveAttribute('data-glass-tone', 'dark')
  await expect(popoverPanel).toHaveAttribute('data-glass-tone', 'dark')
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

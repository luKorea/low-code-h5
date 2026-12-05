/**
 * 无头浏览器全链路端到端冒烟验证（LowCode H5 Studio 2.0）：
 * 覆盖：
 *  1. 首次打开默认浅色主题（light）与沉浸深色主题（dark）无污染切换
 *  2. 精选模板中心弹窗（8 套模板）与「全域经营数据大屏」(1024×768) 自动宽屏切换渲染
 *  3. ⌘K 全局命令面板检索与回车插入组件
 *  4. 左侧物料卡片单击即插（无需拖拽兜底）与收藏区块面板
 *  5. 纯 React 图层大纲树渲染与点击选中
 *  6. 画布 HUD 缩放步进控制与 667px 手机首屏参考线
 *  7. 右侧零代码可视化样式 GUI + CodeMirror 6 CSS 双向生效
 *  8. 5 款新增营销组件（双列橱窗/跑马灯/选项卡/流程轴/企微活码）与内联脚本初始化
 *  9. 素材库单击去重防双重插入 + 属性面板上传
 * 10. 多视口预览台（含数据大屏 1024 视口）、表单必填防脏数据拦截与免后端 #snap 快照直连解码
 *
 * 用法：先 `pnpm build`，再 `pnpm preview --port 5299`，然后：
 *   node scripts/smoke.mjs [baseUrl]
 */
/* oxlint-disable no-console -- CLI 脚本需要输出结果 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const RAW_BASE = (process.argv[2] || 'http://localhost:5299').replace(/\/$/, '')
const ORIGIN_BASE = RAW_BASE.replace(/\/lowcode$/, '')
const OUT_DIR = path.join(process.cwd(), 'qa')
fs.mkdirSync(OUT_DIR, { recursive: true })
const OUT = path.join(OUT_DIR, 'smoke')

const results = []
function check(name, ok, extra = '') {
  results.push({ name, ok, extra })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`)
}

async function resolveAppEntry(page, rawBase) {
  if (rawBase.endsWith('/lowcode')) return rawBase
  const probe = await page
    .goto(`${rawBase}/lowcode/?debug=1`, {
      waitUntil: 'domcontentloaded',
      timeout: 15_000,
    })
    .catch(() => null)
  if (probe && probe.status() < 400) {
    const hasRoot = await page.locator('#root').count()
    if (hasRoot > 0) return `${rawBase}/lowcode`
  }
  return rawBase
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const consoleErrors = []
page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`))
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`)
})

try {
  const APP_BASE = await resolveAppEntry(page, RAW_BASE)
  await page.goto(`${APP_BASE}/?debug=1`, { waitUntil: 'domcontentloaded', timeout: 30_000 })

  // 1. Studio 外壳、首次默认浅色主题与画布初始化
  await page.waitForSelector('.editor-shell', { timeout: 30_000 })
  check('Studio 外壳 .editor-shell 渲染', true)

  const initialTheme = await page.evaluate(() => document.documentElement.dataset.studioTheme)
  check('首次打开默认浅色工作台主题 (light)', initialTheme === 'light', initialTheme || '')

  const frameWrapper = await page.waitForSelector('.gjs-frame-wrapper', { timeout: 30_000 })
  check('Grapes 画布设备框初始化', !!frameWrapper)

  const hudCount = await page.locator('.studio-canvas-hud').count()
  check('画布悬浮状态胶囊 HUD 存在', hudCount === 1)

  const primaryBg = await page
    .locator('.arco-btn-primary')
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  check('Arco 主按钮品牌蓝样式生效', primaryBg === 'rgb(22, 93, 255)', primaryBg)

  const blockCount = await page.locator('.gjs-block').count()
  check('组件物料面板包含 30+ 丰富区块（含 6 款数据大屏图表组件）', blockCount >= 30, `count=${blockCount}`)

  await page.click('.editor-block-cats__pill >> text=图表')
  await page.waitForTimeout(150)
  const chartBlocksVisible = await page.locator('.gjs-block:visible').count()
  check('物料「图表」分类筛选展示全部 6 款数据大屏图表组件', chartBlocksVisible === 6, `charts=${chartBlocksVisible}`)
  await page.click('.editor-block-cats__pill >> text=全部')
  await page.waitForTimeout(100)

  const frameContent = page.frameLocator('.gjs-frame-wrapper iframe')
  await page.waitForTimeout(800)
  await frameContent.locator('.h5-page').first().waitFor({ timeout: 20_000 })
  const heroText = await frameContent.locator('.h5-hero__title').first().textContent()
  check('默认示例页主标题文案渲染', heroText?.trim() === '圣诞暖冬心愿季', heroText?.trim() || '')

  // 2. 深色沉浸工作台切换 + 模板中心 & 数据大屏 (1024×768) 验证
  await page.click('.studio-theme-toggle-btn')
  await page.waitForTimeout(200)
  const darkTheme = await page.evaluate(() => document.documentElement.dataset.studioTheme)
  const arcoDark = await page.evaluate(() => document.body.getAttribute('arco-theme'))
  check('一键切换深色沉浸工作台 (dark)', darkTheme === 'dark' && arcoDark === 'dark', `${darkTheme}/${arcoDark}`)

  await page.click('.studio-top-tool-btn--accent')
  await page.waitForSelector('.tpl-center-modal', { timeout: 5000 })
  const tplCardCount = await page.locator('.tpl-card').count()
  check('模板中心弹窗渲染全部 8 套行业模板', tplCardCount >= 8, `cards=${tplCardCount}`)

  await page.click('.tpl-center-cat-btn >> text=数据大屏')
  await page.waitForTimeout(200)
  const screenCards = await page.locator('.tpl-card').count()
  check('模板中心「数据大屏」分类筛选生效', screenCards >= 2, `screens=${screenCards}`)

  await page
    .locator('.tpl-card', { hasText: '全域经营数据大屏' })
    .locator('button', { hasText: '打开模板页' })
    .click()
  await page.waitForTimeout(600)
  const switchedDesktop = await page.locator('.editor-shell--desktop').count()
  check('套用数据大屏模板自动切换 1024×768 宽屏视口', switchedDesktop === 1)
  const dpTitle = await frameContent.locator('.dp-screen').count()
  check('数据大屏驾驶舱 DOM 在画布内成功渲染', dpTitle > 0)

  const lineSvgCount = await frameContent.locator('.h5-chart-line svg').count()
  const pieSvgCount = await frameContent.locator('.h5-chart-pie svg').count()
  const barItemCount = await frameContent.locator('.h5-chart-bar [data-bar-row], .h5-chart-bar svg, .h5-chart-bar div').count()
  check('数据大屏折线图/面积图 SVG 引擎真实渲染', lineSvgCount >= 1, `lineSvg=${lineSvgCount}`)
  check('数据大屏环形图/饼图 SVG 引擎真实渲染', pieSvgCount >= 1, `pieSvg=${pieSvgCount}`)
  check('数据大屏柱状对比排行图真实渲染', barItemCount > 3)

  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const pie = ed.getWrapper().find('.h5-chart-pie')[0]
    if (pie) ed.select(pie)
  })
  await page.waitForTimeout(300)
  const pieBanner = await page.locator('.studio-selected-banner__name').textContent()
  check('选中大屏饼图识别为真实「环形/饼图占比」组件', (pieBanner || '').includes('饼图') || (pieBanner || '').includes('环形'), pieBanner || '')
  const pieTraitHeading = await page.locator('.editor-right__pane--traits .trait-card-heading').first().textContent()
  check('右侧属性面板挂载零代码图表数据编辑器 (ChartScreenTraits)', (pieTraitHeading || '').includes('饼图') || (pieTraitHeading || '').includes('环形'), pieTraitHeading || '')
  await page.screenshot({ path: `${OUT}-dark-bigscreen.png`, fullPage: false })

  // 逐一验证全部 5 套 H5 活动模板：100% 楼层均为注册 h5-* 组件（零裸 div/text 楼层）+ 画布单击子元素直接命中业务组件本体
  await page.click('.studio-theme-toggle-btn')
  await page.waitForTimeout(150)
  check(
    '切回清爽浅色工作台模式',
    (await page.evaluate(() => document.documentElement.dataset.studioTheme)) === 'light',
  )

  const h5TemplatesToVerify = [
    '春季焕新活动页',
    '超级品牌秒杀夜',
    'AI开发者峰会报名页',
    '鲜果茶饮团购专场',
    '圣诞狂欢活动页',
  ]

  for (const tplName of h5TemplatesToVerify) {
    await page.click('.studio-top-tool-btn--accent')
    await page.waitForSelector('.tpl-center-modal', { timeout: 5000 })
    await page.click('.tpl-center-cat-btn >> text=全部模板')
    await page.waitForTimeout(120)
    await page
      .locator('.tpl-card', { hasText: tplName })
      .locator('.tpl-card__actions button')
      .nth(1)
      .click()
    await page.waitForTimeout(550)

    const audit = await page.evaluate(() => {
      const ed = window.__lowcodeEditor
      const pageSec = ed.getWrapper().find('.h5-page')[0]
      if (!pageSec) return { nonComponentFloors: ['missing .h5-page'], totalFloors: 0 }
      const floors = (pageSec.components().models || []).filter((m) => m.get('type') !== 'comment')
      const nonComponentFloors = floors
        .map((m) => `${m.get('type') || 'default'}:${(m.getClasses?.() || []).join('.')}`)
        .filter((desc) => !desc.startsWith('h5-'))
      return { nonComponentFloors, totalFloors: floors.length }
    })

    check(
      `活动模板「${tplName}」全部 ${audit.totalFloors} 个楼层 100% 应用注册低代码组件`,
      audit.totalFloors >= 7 && audit.nonComponentFloors.length === 0,
      audit.nonComponentFloors.length ? `未组件化=${audit.nonComponentFloors.join(',')}` : `floors=${audit.totalFloors}`,
    )

    if (tplName === 'AI开发者峰会报名页') {
      await page.click('.editor-rail__item:nth-child(3)')
      await page.waitForTimeout(250)
      const summitLayers = await page.locator('.layer-tree__row').allTextContents()
      const rawBoxes = summitLayers.filter((txt) => txt.includes('盒盒子'))
      check(
        '「AI开发者峰会报名页」图层大纲树 100% 为业务组件语义节点（零「盒 盒子」碎片）',
        summitLayers.length >= 12 && rawBoxes.length === 0,
        rawBoxes.length ? `残留=${rawBoxes.join(',')}` : `layers=${summitLayers.length}`,
      )
      await frameContent.locator('.h5-form__title').first().click()
      await page.waitForTimeout(180)
      const summitFormHit = await page.evaluate(() => window.__lowcodeEditor.getSelected()?.get('type'))
      check('单击峰会表单标题直接命中「h5-form」容器（非裸盒子/文本）', summitFormHit === 'h5-form', summitFormHit || '')

      await frameContent.locator('.h5-qrcode__btn').first().click()
      await page.waitForTimeout(180)
      const summitQrHit = await page.evaluate(() => window.__lowcodeEditor.getSelected()?.get('type'))
      check('单击峰会企微活码按钮直接命中「h5-qrcode-card」组件本体', summitQrHit === 'h5-qrcode-card', summitQrHit || '')
      await page.screenshot({ path: `${OUT}-summit-clean.png`, fullPage: false })
      await page.click('.editor-rail__item:nth-child(2)')
      await page.waitForTimeout(150)
    }
  }

  // 在「圣诞狂欢活动页」真实点击画布内部文字节点（如优惠券金额、双列橱窗标题），验证直接选中外层业务组件并弹出专属配置面板
  await frameContent.locator('.h5-coupon__amount').first().click()
  await page.waitForTimeout(200)
  const selectedTypeOnCouponClick = await page.evaluate(() =>
    window.__lowcodeEditor.getSelected()?.get('type'),
  )
  check(
    '单击画布内优惠券文字直接命中「h5-coupon」业务组件（非裸文本/盒子）',
    selectedTypeOnCouponClick === 'h5-coupon',
    selectedTypeOnCouponClick || '',
  )

  await frameContent.locator('.h5-pgrid__title').first().click()
  await page.waitForTimeout(200)
  const selectedTypeOnPgridClick = await page.evaluate(() =>
    window.__lowcodeEditor.getSelected()?.get('type'),
  )
  check(
    '单击画布内商品橱窗标题直接命中「h5-product-grid」业务组件',
    selectedTypeOnPgridClick === 'h5-product-grid',
    selectedTypeOnPgridClick || '',
  )

  check('活动模板切换后保持手机视口', (await page.locator('.editor-shell--mobile').count()) === 1)

  // 3. ⌘K 全局命令面板与单击物料即插验证
  await page.click('.studio-cmd-trigger')
  await page.waitForSelector('.cmd-palette', { timeout: 5000 })
  await page.fill('.cmd-palette__input', '战报跑马灯')
  await page.waitForTimeout(150)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(350)
  check('⌘K 命令面板搜索并回车插入「战报跑马灯」生效', (await frameContent.locator('.h5-marquee').count()) > 0)

  if ((await page.locator('.gjs-mount--blocks.is-hidden').count()) > 0) {
    await page.click('.editor-rail__item:nth-child(2)')
    await page.waitForTimeout(250)
  }
  const pgridBlock = page.locator('.gjs-block', { hasText: '双列商品橱窗' }).first()
  await pgridBlock.click()
  await page.waitForTimeout(350)
  check('物料卡片单击即插「双列商品橱窗」生效', (await frameContent.locator('.h5-product-grid').count()) > 0)

  // 4. 纯 React 图层大纲树 + 首屏参考线 + 缩放步进验证
  await page.click('.editor-rail__item:nth-child(3)')
  await page.waitForTimeout(250)
  const layerRowCount = await page.locator('.layer-tree__row').count()
  check('纯 React 图层大纲树渲染语义节点', layerRowCount > 5, `rows=${layerRowCount}`)
  await page.locator('.layer-tree__row', { hasText: '双列商品橱窗' }).first().click()
  await page.waitForTimeout(150)
  const selectedBanner = await page.locator('.studio-selected-banner__name').textContent()
  check('点击图层树节点联动选中组件', (selectedBanner || '').includes('双列商品橱窗'), selectedBanner || '')

  await page.click('.studio-canvas-hud__btn >> text=首屏线')
  await page.waitForTimeout(200)
  check('667px 手机首屏折叠参考线开启生效', (await page.locator('.studio-fold-line').count()) === 1)
  await page.click('.studio-canvas-hud__btn >> text=首屏线')
  await page.waitForTimeout(150)

  await page.click('.studio-zoom-group__step[aria-label="放大画布"]')
  await page.waitForTimeout(150)
  check('手动缩放后显示「自适应」复位按钮', (await page.locator('.studio-zoom-group__fit').count()) === 1)
  await page.click('.studio-zoom-group__fit')
  await page.waitForTimeout(200)

  // 5. 右侧零代码可视化样式 GUI + CodeMirror 6 CSS 面板验证
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const added = ed.addComponents({ type: 'h5-notice' })
    const comp = Array.isArray(added) ? added[0] : added
    ed.select(comp)
  })
  await page.waitForTimeout(250)
  await page.click('.studio-inspector-seg__btn >> text=样式')
  await page.waitForTimeout(250)
  check('右侧零代码可视化样式微调面板渲染', (await page.locator('.visual-style-gui').count()) === 1)
  const cmEditor = page.locator('.css-codemirror-wrap .cm-content')
  check('CodeMirror 6 CSS 编辑器渲染', (await cmEditor.count()) > 0)
  await cmEditor.click()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+a' : 'Control+a')
  await page.keyboard.type('color: #123456;')
  await page.click('.css-studio-apply-btn')
  await page.waitForTimeout(350)
  const appliedColor = await frameContent
    .locator('.h5-notice')
    .last()
    .evaluate((el) => getComputedStyle(el).color)
  check('选中元素 CSS 应用生效', appliedColor === 'rgb(18, 52, 86)', appliedColor)

  // 6. 新增选项卡/流程轴/企微活码 + 表单/轮播脚本验证
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    ed.addComponents({ type: 'h5-tabs' })
    ed.addComponents({ type: 'h5-steps' })
    ed.addComponents({ type: 'h5-qrcode-card' })
    ed.addComponents({ type: 'h5-form' })
    ed.addComponents({ type: 'h5-carousel' })
    const form = ed.getComponents().find((c) => c.get('type') === 'h5-form')
    form?.find('input').forEach((c) => c.addAttributes({ required: 'required' }))
  })
  await page.waitForTimeout(500)

  const tabsInit = await frameContent
    .locator('.h5-tabs')
    .first()
    .evaluate((el) => el.dataset.h5TabsInit)
  check('新增「选项卡切换」内联脚本初始化成功', tabsInit === '1')

  const formScriptRan = await frameContent
    .locator('.h5-form')
    .first()
    .evaluate((el) => el.dataset.h5FormInit)
  check('表单交互脚本已初始化', formScriptRan === '1')

  const carouselInit = await frameContent
    .locator('.h5-carousel')
    .first()
    .evaluate((el) => el.dataset.h5CarouselInit)
  check('轮播自动播放脚本已初始化', carouselInit === '1')

  // 7. 属性面板上传 & 左侧素材库单击去重测试
  const upPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  )
  await page.click('.studio-inspector-seg__btn >> text=属性配置')
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const added = ed.addComponents({ type: 'image' })
    const comp = Array.isArray(added) ? added[0] : added
    ed.select(comp)
  })
  await page.waitForTimeout(300)
  const replaceImgBtn = page
    .locator('.editor-right__pane--traits button', { hasText: '更换图片' })
    .first()
  check('可视化属性面板渲染图片更换按钮', (await replaceImgBtn.count()) > 0)
  const [imgChooser] = await Promise.all([page.waitForEvent('filechooser'), replaceImgBtn.click()])
  await imgChooser.setFiles({ name: 'a.png', mimeType: 'image/png', buffer: upPng })
  await page.waitForTimeout(450)
  const imgSrc = await frameContent.locator('img').last().evaluate((el) => el.getAttribute('src'))
  check(
    '属性面板上传图片生效',
    (imgSrc || '').startsWith('data:image/') || (imgSrc || '').includes('/uploads/'),
    (imgSrc || '').slice(0, 28),
  )

  await page.evaluate(() => {
    window.__lowcodeEditor.select(null)
  })
  await page.click('.editor-rail__item:nth-child(4)')
  await page.waitForTimeout(300)
  const assetsPanel = page.locator('.asset-lib')
  await assetsPanel.locator('input[type=file]').setInputFiles({
    name: 't.png',
    mimeType: 'image/png',
    buffer: upPng,
  })
  await page.waitForTimeout(600)
  const beforeImgs = await frameContent.locator('img').count()
  await assetsPanel.locator('.asset-lib__card').first().click()
  await page.waitForTimeout(450)
  const afterImgs = await frameContent.locator('img').count()
  check('点击素材仅单次插入 1 张图片（无双重触发）', afterImgs - beforeImgs === 1, `delta=${afterImgs - beforeImgs}`)

  // 切回物料面板并保存，截取清爽浅色工作台全貌图
  await page.click('.editor-rail__item:nth-child(2)')
  await page.waitForTimeout(250)
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+s' : 'Control+s')
  const savedHint = await page
    .waitForSelector('.editor-save-hint--saved', { timeout: 5000 })
    .then(() => true)
    .catch(() => false)
  check('Ctrl/Cmd+S 保存快捷键生效', savedHint)
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${OUT}-editor.png`, fullPage: false })

  // 7.5 轻量服务端 /lowcode/p/<随机ID> 真机短链生成 + 跨网无状态访客直连与表单回流闭环验证
  await page.locator('.editor-header__right button', { hasText: '扫码' }).click()
  await page.waitForSelector('[data-testid="qr-short-url"]', { timeout: 8000 })
  await page.waitForFunction(
    () => {
      const el = document.querySelector('[data-testid="qr-short-url"]')
      return !!el && /\/lowcode\/p\/[a-z0-9]{6,16}$/i.test((el.textContent || '').trim())
    },
    { timeout: 8000 },
  )
  const qrShortUrlText = (await page.locator('[data-testid="qr-short-url"]').textContent())?.trim() || ''
  const shortIdMatch = /\/lowcode\/p\/([a-z0-9]{6,16})$/i.exec(qrShortUrlText)
  const shortId = shortIdMatch ? shortIdMatch[1] : ''
  check(
    '点击「扫码」自动发布并生成 /lowcode/p/<随机ID> 云端短链',
    !!shortId,
    qrShortUrlText,
  )
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${OUT}-qr-shortlink.png`, fullPage: false })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  if (shortId) {
    const visitorCtx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const visitorPage = await visitorCtx.newPage()
    const directRes = await visitorPage.goto(`${ORIGIN_BASE}/lowcode/p/${shortId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 15_000,
    })
    await visitorPage.waitForTimeout(350)
    const bodyPageId = await visitorPage.evaluate(() =>
      document.body.getAttribute('data-lowcode-page-id'),
    )
    const hasPureH5 = (await visitorPage.locator('.h5-page').count()) > 0
    check(
      '外部无缓存真机直连 /lowcode/p/:id 零框架秒开纯净 HTML',
      directRes?.status() === 200 && bodyPageId === shortId && hasPureH5,
      `id=${bodyPageId}`,
    )

    const vForm = visitorPage.locator('.h5-form').last()
    if ((await vForm.count()) > 0) {
      await vForm.locator('.h5-field__control[type=text]').first().fill('跨网真机访客王工')
      await vForm.locator('.h5-submit button[type=submit]').first().click()
      await visitorPage.waitForTimeout(400)
      const vDone = await vForm
        .locator('.h5-form__done')
        .first()
        .evaluate((el) => getComputedStyle(el).display)
      check('外部真机短链落地页提交报名表单成功', vDone === 'block', vDone)
    }

    // 同一无缓存外部访客打开 PC 多视口云端审阅台 /lowcode/preview?id=:id
    await visitorPage.setViewportSize({ width: 1280, height: 800 })
    await visitorPage.goto(`${APP_BASE}/preview?id=${shortId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 15_000,
    })
    await visitorPage.waitForTimeout(500)
    const cloudSimBadge = await visitorPage.locator('.preview-studio__identity').textContent()
    check(
      '外部设备访问 /lowcode/preview?id=:id 多视口审阅台成功拉取云端页面',
      (cloudSimBadge || '').includes(`云端短链 · ID ${shortId}`),
      cloudSimBadge || '',
    )
    await visitorCtx.close()

    // 回到作者工作台打开「线索与逻辑」，验证外部真机提交的线索已回流
    await page.locator('.studio-top-tool-btn', { hasText: '线索与逻辑' }).click()
    await page.waitForTimeout(500)
    const modalText = (await page.locator('.arco-modal').last().textContent()) || ''
    check(
      '外部真机表单提交自动回流至作者工作台「线索与逻辑」面板',
      modalText.includes('跨网真机访客王工'),
    )
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
  }

  // 8. 多视口预览工作台（含数据大屏 1024 视口）与表单必填拦截验证
  await page.goto(`${APP_BASE}/preview`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
  const previewFrame = await page.waitForSelector('.preview-device__frame', { timeout: 30_000 })
  check('预览工作台 .preview-device__frame 存在', !!previewFrame)

  await page.click('.preview-studio__vp-btn >> text=数据大屏 1024')
  await page.waitForTimeout(200)
  const screenCaption = await page.locator('.preview-device figcaption').textContent()
  check('预览工作台支持 1024×768 数据大屏视口切换', (screenCaption || '').includes('1024 × 768'), screenCaption || '')
  await page.click('.preview-studio__vp-btn >> text=标准屏 375')

  const pFrame = page.frameLocator('.preview-device__frame')
  await page.waitForTimeout(400)
  const previewGjs = await pFrame.locator('[data-gjs-type], [draggable="true"]').count()
  check('预览产物已净除 Grapes 痕迹', previewGjs === 0, `残留=${previewGjs}`)

  await page.evaluate(() => localStorage.removeItem('lowcode-h5-form-submissions'))
  const pForm = pFrame.locator('.h5-form').last()
  const pInput = pForm.locator('.h5-field__control[type=text]').first()
  const pSubmit = pForm.locator('.h5-submit button[type=submit]').first()
  const pDone = pForm.locator('.h5-form__done').first()
  if ((await pForm.count()) > 0) {
    await pInput.fill('')
    await pSubmit.click()
    await page.waitForTimeout(300)
    const doneAfterEmpty = await pDone.evaluate((el) => getComputedStyle(el).display)
    const dirtyRecords = await page.evaluate(() => {
      const raw = localStorage.getItem('lowcode-h5-form-submissions')
      return raw ? JSON.parse(raw).length : 0
    })
    check('预览表单空值必填拦截生效', doneAfterEmpty === 'none', doneAfterEmpty)
    check('必填拦截后线索池零脏数据', dirtyRecords === 0, `dirty=${dirtyRecords}`)

    await pInput.fill('李白')
    await pSubmit.click()
    await page.waitForTimeout(350)
    const doneAfterFill = await pDone.evaluate((el) => getComputedStyle(el).display)
    check('填值后表单正常提交并提示成功', doneAfterFill === 'block', doneAfterFill)
  }

  await page.screenshot({ path: `${OUT}-preview.png`, fullPage: false })

  // 9. 免后端 #snap=... 快照 URL Hash 跨端解码验证
  const rawPayload = Buffer.from(
    JSON.stringify({
      t: '快照直连测试页',
      h: '<section class="h5-page"><h2 class="snap-verify">免后端直连成功</h2></section>',
      c: '.snap-verify { color: #165dff; padding: 24px; }',
    }),
    'utf8',
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
  const snapPage = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await snapPage.goto(`${APP_BASE}/preview#snap=raw.${rawPayload}`, {
    waitUntil: 'domcontentloaded',
    timeout: 15_000,
  })
  await snapPage.waitForTimeout(500)
  const snapBadge = await snapPage.locator('.preview-studio__identity').textContent()
  const snapText = await snapPage
    .frameLocator('.preview-device__frame')
    .locator('.snap-verify')
    .textContent()
  await snapPage.close()
  check(
    '免后端 #snap URL Hash 快照跨端解码渲染成功',
    (snapBadge || '').includes('免后端快照直连') && snapText?.trim() === '免后端直连成功',
    `${snapText?.trim() || ''}`,
  )

  // 10. 脏缓存热升级回归：模拟浏览器残留旧版「AI开发者峰会报名页 1」非组件缓存，打开即自动热升级至最新全组件版
  const dirtyCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  await dirtyCtx.addInitScript(() => {
    if (sessionStorage.getItem('seeded_dirty_summit')) return
    sessionStorage.setItem('seeded_dirty_summit', '1')
    localStorage.setItem('lowcode-h5-tpl-component-schema', '2026-v4-full-components')
    localStorage.setItem('lowcode-h5-gjs-title', 'AI开发者峰会报名页 1')
    localStorage.setItem('lowcode-h5-custom-pages-v14', JSON.stringify(['AI开发者峰会报名页 1']))
    localStorage.setItem(
      'lowcode-h5-gjs-html-v14',
      '<section class="h5-page"><div class="h5-hero">旧版非组件峰会</div></section>',
    )
    localStorage.setItem(
      'lowcode-h5-gjs-project-v14',
      JSON.stringify({
        pages: [
          {
            frames: [
              {
                component: {
                  type: 'wrapper',
                  components: [
                    {
                      tagName: 'section',
                      attributes: { class: 'h5-page' },
                      components: [{ type: 'text', content: '旧版非组件峰会' }],
                    },
                  ],
                },
              },
            ],
          },
        ],
      }),
    )
  })
  const dirtyPage = await dirtyCtx.newPage()
  await dirtyPage.goto(`${APP_BASE}/?debug=1`, { waitUntil: 'domcontentloaded', timeout: 15_000 })
  await dirtyPage.waitForSelector('.editor-shell', { timeout: 15_000 })
  await dirtyPage.waitForTimeout(900)
  const upgradedHtml = await dirtyPage.evaluate(() => window.__lowcodeEditor.getHtml())
  await dirtyCtx.close()
  check(
    '残留旧版「AI开发者峰会报名页」或克隆页缓存时自动热升级为最新全组件模板',
    upgradedHtml.includes('summit-page') &&
      upgradedHtml.includes('h5-steps') &&
      upgradedHtml.includes('h5-qrcode-card'),
  )
} catch (err) {
  check('冒烟流程无未捕获异常', false, err.message)
  try {
    await page.screenshot({ path: `${OUT}-error.png`, fullPage: false })
  } catch {
    /* ignore */
  }
}

const realErrors = consoleErrors.filter(
  (e) => !e.includes('Download the React DevTools') && !e.startsWith('console: [vite]'),
)
check('全程无页面 JS 报错', realErrors.length === 0, realErrors.slice(0, 3).join(' | '))

const failed = results.filter((r) => !r.ok)
await browser.close()
console.log(`\n${results.length - failed.length}/${results.length} 项通过`)
process.exit(failed.length ? 1 : 0)

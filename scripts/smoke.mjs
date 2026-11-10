/**
 * 无头浏览器冒烟测试：验证编辑器能初始化、关键样式按需引入后仍生效、
 * 组件面板与画布内容正常。
 *
 * 用法：先 `pnpm build`，再 `pnpm preview --port 5299`，然后：
 *   node scripts/smoke.mjs [baseUrl]
 */
/* oxlint-disable no-console -- CLI 脚本需要输出结果 */
import { chromium } from 'playwright'

const BASE = process.argv[2] || 'http://localhost:5299'
const OUT = process.cwd() + '/qa/smoke'

const results = []
function check(name, ok, extra = '') {
  results.push({ name, ok, extra })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const consoleErrors = []
page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`))
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`)
})

try {
  await page.goto(`${BASE}?debug=1`, { waitUntil: 'domcontentloaded', timeout: 30_000 })

  // 编辑器外壳 + Grapes 画布初始化
  await page.waitForSelector('.editor-shell', { timeout: 30_000 })
  check('编辑器外壳 .editor-shell 渲染', true)

  const header = await page.$('.editor-header')
  check('顶部工具栏存在', !!header)

  const frameWrapper = await page.waitForSelector('.gjs-frame-wrapper', { timeout: 30_000 })
  check('Grapes 画布手机框初始化', !!frameWrapper)

  // Arco 按需样式生效：主按钮背景应为品牌蓝
  const primaryBg = await page
    .locator('.arco-btn-primary')
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  check('Arco 主按钮样式生效', primaryBg === 'rgb(22, 93, 255)', primaryBg)

  const selectView = await page.$('.arco-select-view')
  check('Arco Select 样式存在', !!selectView)

  // 左侧组件面板：基础 + H5 组件 + 表单区块
  const blockCount = await page.locator('.gjs-block').count()
  check('组件面板有区块', blockCount > 5, `count=${blockCount}`)

  // 画布内示例页内容（通过 Grapes iframe）
  // 先等 iframe 内容就绪（storage 回填 / 示例页渲染可能触发 iframe 重载）
  const frameContent = page.frameLocator('.gjs-frame-wrapper iframe')
  await page.waitForTimeout(800)
  await frameContent.locator('.h5-page').first().waitFor({ timeout: 20_000 })
  const heroCount = await frameContent.locator('.h5-hero').count()
  check('画布内示例页 .h5-hero 存在', heroCount > 0, `count=${heroCount}`)

  const heroText = await frameContent.locator('.h5-hero__title').first().textContent()
  check('示例页主标题文案', heroText?.trim() === '春季焕新好物节', heroText?.trim() || '')

  // 右侧样式面板：布局工具 + 类名区
  const flexTools = await page.$('.flex-tools')
  check('右侧布局工具渲染', !!flexTools)

  // 设备切换（1 手机 / 2 平板 / 3 桌面）
  await page.click('.editor-device-toggle__btn:nth-child(2)') // 平板
  await page.waitForTimeout(400)
  const tabletActive = await page.$('.editor-shell--tablet')
  check('切换到平板设备', !!tabletActive)

  // 快捷键 Ctrl/Cmd+S 触发保存（提示文案短暂变为「已保存」）
  await page.click('.editor-device-toggle__btn:nth-child(1)') // 回到手机
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+s' : 'Control+s')
  const savedHint = await page
    .waitForSelector('.editor-save-hint--saved', { timeout: 5000 })
    .then(() => true)
    .catch(() => false)
  check('Ctrl/Cmd+S 保存快捷键生效', savedHint)

  // --- 直接 CSS 输入模式 ---
  // 加入公告条并选中
  await page.evaluate(() => {
    window.__lowcodeEditor.addComponents({ type: 'h5-notice' })
  })
  await page.waitForTimeout(300)
  const notice = frameContent.locator('.h5-notice').first()
  await notice.dispatchEvent('mousedown')
  await notice.dispatchEvent('mouseup')
  await notice.dispatchEvent('click')
  await page.waitForTimeout(300)
  // 元素 CSS：填入并应用
  const cssTa = page.locator('.css-input__ta')
  check('CSS 输入面板渲染', (await cssTa.count()) > 0)
  await cssTa.fill('color: #123456;')
  await page.click('.css-input__head >> text=应用')
  await page.waitForTimeout(400)
  const appliedColor = await notice.evaluate((el) => getComputedStyle(el).color)
  check('选中元素 CSS 应用生效', appliedColor === 'rgb(18, 52, 86)', appliedColor)
  // StyleManager 挂载点隐藏
  const smDisplay = await page
    .locator('.gjs-mount--styles')
    .evaluate((el) => getComputedStyle(el).display)
  check('StyleManager 已隐藏', smDisplay === 'none', smDisplay)

  // --- 组件交互能力 ---
  // 表单：成功提示默认隐藏
  await page.evaluate(() => {
    window.__lowcodeEditor.addComponents({ type: 'h5-form' })
  })
  await page.waitForTimeout(400)
  const doneDisplay = await frameContent
    .locator('.h5-form__done')
    .first()
    .evaluate((el) => getComputedStyle(el).display)
  check('表单成功提示默认隐藏', doneDisplay === 'none', doneDisplay)
  // 表单：脚本已挂载（提交监听）
  const formScriptRan = await frameContent
    .locator('.h5-form')
    .first()
    .evaluate((el) => el.dataset.h5FormInit)
  check('表单提交脚本已初始化', formScriptRan === '1', String(formScriptRan))
  // 给姓名输入框加 required，供预览页验证必填校验
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const form = ed.getComponents().find((c) => c.get('type') === 'h5-form')
    form.find('input').forEach((c) => c.addAttributes({ required: 'required' }))
  })
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+s' : 'Control+s')
  await page.waitForTimeout(600)
  // 轮播：自动播放脚本已运行
  await page.evaluate(() => {
    window.__lowcodeEditor.addComponents({ type: 'h5-carousel' })
  })
  await page.waitForTimeout(600)
  const carouselInit = await frameContent
    .locator('.h5-carousel')
    .first()
    .evaluate((el) => el.dataset.h5CarouselInit)
  check('轮播自动播放脚本已初始化', carouselInit === '1', String(carouselInit))

  // --- 核心三件套：图文混排 / 视频 / 图片 ---
  await page.evaluate(() => {
    window.__lowcodeEditor.addComponents({ type: 'h5-media' })
    window.__lowcodeEditor.addComponents({ type: 'h5-video' })
  })
  await page.waitForTimeout(500)
    const mediaImg = await frameContent.locator('.h5-media__img').count()
  const mediaTitle = await frameContent.locator('.h5-media__title').count()
  const mediaBtn = await frameContent.locator('.h5-media__btn').count()
  check('图文混排渲染（图/标题/按钮）', mediaImg === 1 && mediaTitle === 1 && mediaBtn === 1, `img=${mediaImg} t=${mediaTitle} b=${mediaBtn}`)
  const videoPh = await frameContent
    .locator('.h5-video__ph')
    .first()
    .evaluate((el) => getComputedStyle(el).display)
    .catch(() => 'n/a')
  check('视频占位可见（待填地址）', videoPh === 'flex', videoPh)
  // 视频地址生效
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const v = ed.getComponents().filter((x) => x.get('type') === 'h5-video')[0]
    v.get('traits').each((t) => {
      if (t.get('name') === 'videoSrc') t.setValue('https://example.com/v.mp4')
    })
    return null
  })
  await page.waitForTimeout(500)
  const videoSrc = await frameContent
    .locator('.h5-video__player')
    .first()
    .evaluate((el) => el.getAttribute('src'))
    .catch(() => null)
  check('视频地址生效', videoSrc === 'https://example.com/v.mp4', String(videoSrc))

  // --- 侧边上传：选中组件后属性面板直接上传 ---
  const upPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  )
  const uploadViaTrait = async (type, btnText, files) => {
    await page.evaluate((t) => {
      window.__lowcodeEditor.addComponents({ type: t })
      const c = window.__lowcodeEditor.getComponents().at(-1)
      window.__lowcodeEditor.select(c)
      return null
    }, type)
    await page.waitForTimeout(300)
    await page.click('.editor-right__tabs >> text=属性')
    await page.waitForTimeout(300)
    const btn = page
      .locator('.gjs-mount--traits button, .editor-right__pane--traits button', { hasText: btnText })
      .first()
    if ((await btn.count()) === 0) return false
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), btn.click()])
    await chooser.setFiles(files)
    await page.waitForTimeout(500)
    return true
  }
  const imgUp = await uploadViaTrait('image', '上传图片', {
    name: 'a.png',
    mimeType: 'image/png',
    buffer: upPng,
  })
  check('图片组件属性面板可上传', imgUp)
  const imgSrc = imgUp
    ? await frameContent.locator('img').last().evaluate((el) => el.getAttribute('src')).catch(() => null)
    : null
  check('图片上传后 src 生效', (imgSrc || '').startsWith('data:image/png'), (imgSrc || '').slice(0, 18))
  const mediaUp = await uploadViaTrait('h5-media', '上传图片', {
    name: 'b.png',
    mimeType: 'image/png',
    buffer: upPng,
  })
  check('图文混排属性面板可上传', mediaUp)
  const mediaUpBg = mediaUp
    ? await frameContent.locator('.h5-media__img').last().evaluate((el) => getComputedStyle(el).backgroundImage).catch(() => '')
    : ''
  check('图文混排上传后缩略图生效', mediaUpBg.startsWith('url("data:image/png'), mediaUpBg.slice(0, 20))
  const vidUp = await uploadViaTrait('h5-video', '上传本地视频', {
    name: 'v.mp4',
    mimeType: 'video/mp4',
    buffer: Buffer.from('00000018667479706d703432000000006d703432', 'hex'),
  })
  check('视频属性面板可上传本地', vidUp)
  const vidSrc = vidUp
    ? await frameContent.locator('.h5-video__player').last().evaluate((el) => el.getAttribute('src')).catch(() => null)
    : null
  check('视频上传后播放器生效', (vidSrc || '').startsWith('data:video/mp4'), (vidSrc || '').slice(0, 16))

  // --- 资源上传并插入页面 ---
  const imgBlockSrc = await page.evaluate(() => {
    const content = window.__lowcodeEditor.BlockManager.get('image').get('content')
    return String(content?.attributes?.src || '')
  })
  check('图片块自带占位图', imgBlockSrc.startsWith('data:image'), imgBlockSrc.slice(0, 30))
  await page.click('.editor-rail__item:nth-child(3)') // 资源
  await page.waitForTimeout(400)
  const assetsMount = page.locator('.editor-left .gjs-mount:not(.is-hidden)')
  const pngBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  )
  await assetsMount.locator('input[type=file]').setInputFiles({
    name: 't.png',
    mimeType: 'image/png',
    buffer: pngBuffer,
  })
  await page.waitForTimeout(1000)
  const assetCards = await assetsMount.locator('.gjs-am-asset-image').count()
  check('资源上传后缩略图出现', assetCards > 0, `count=${assetCards}`)
  await assetsMount.locator('.gjs-am-asset-image').first().click()
  await page.waitForTimeout(500)
  const insertedImg = await frameContent.locator('.h5-page img').count()
  check('点击资源插入图片到页面', insertedImg > 0, `img=${insertedImg}`)
  // 选中轮播后点资源 → 第 1 帧获得图片（走换帧路径而非插入新图）
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    ed.select(ed.getComponents().filter((x) => x.get('type') === 'h5-carousel')[0])
    return null
  })
  await page.waitForTimeout(300)
  await assetsMount.locator('.gjs-am-asset-image').first().click()
  await page.waitForTimeout(500)
  const carouselSlideBg = await frameContent
    .locator('.h5-carousel__slide')
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundImage)
    .catch(() => 'none')
  check('轮播第 1 帧获得图片', carouselSlideBg.includes('url('), carouselSlideBg.slice(0, 30))

  await page.screenshot({ path: `${OUT}-editor.png`, fullPage: false })

  // 预览页
  await page.goto(`${BASE}/preview`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
  const previewFrame = await page.waitForSelector('.preview-page__frame', { timeout: 30_000 })
  check('预览页 iframe 存在', !!previewFrame)
  // 预览产物应无 Grapes 痕迹（data-gjs-*）
  const previewGjs = await page
    .frameLocator('.preview-page__frame')
    .locator('[data-gjs-type], [draggable="true"]')
    .count()
  check('预览产物已去除 Grapes 痕迹', previewGjs === 0, `残留=${previewGjs}`)
  // 预览页表单：空值提交被拦截（done 不显示）+ 必填输入框标红
  const pForm = page.frameLocator('.preview-page__frame').locator('.h5-form')
  const pInput = page
    .frameLocator('.preview-page__frame')
    .locator('.h5-field__control[type=text]')
    .first()
  const pSubmit = page
    .frameLocator('.preview-page__frame')
    .locator('.h5-submit button[type=submit]')
    .first()
  const pDone = page.frameLocator('.preview-page__frame').locator('.h5-form__done').first()
  if ((await pForm.count()) > 0) {
    await pSubmit.click()
    await page.waitForTimeout(500)
    const emptyBorder = await pInput.evaluate((el) => getComputedStyle(el).borderColor)
    const doneAfterEmpty = await pDone.evaluate((el) => getComputedStyle(el).display)
    check('预览表单必填拦截（done 不显示）', doneAfterEmpty === 'none', doneAfterEmpty)
    check('预览表单必填标红', emptyBorder === 'rgb(245, 63, 63)', emptyBorder)
    // 填值提交 → 成功提示显示
    await pInput.fill('张三')
    await pSubmit.click()
    await page.waitForTimeout(500)
    const doneAfterFill = await pDone.evaluate((el) => getComputedStyle(el).display)
    check('预览表单提交成功提示', doneAfterFill === 'block', doneAfterFill)
  } else {
    check('预览页包含表单（快照同步）', false, 'form 未进入预览快照')
  }
  await page.screenshot({ path: `${OUT}-preview.png`, fullPage: false })
} catch (err) {
  check('冒烟流程未抛异常', false, err.message)
  try {
    await page.screenshot({ path: `${OUT}-error.png`, fullPage: false })
  } catch {
    /* ignore */
  }
}

const realErrors = consoleErrors.filter(
  (e) => !e.includes('Download the React DevTools') && !e.startsWith('console: [vite]'),
)
check('无页面 JS 错误', realErrors.length === 0, realErrors.slice(0, 3).join(' | '))

const failed = results.filter((r) => !r.ok)
await browser.close()
console.log(`\n${results.length - failed.length}/${results.length} 项通过`)
process.exit(failed.length ? 1 : 0)

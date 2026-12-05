/**
 * 全量视觉回归巡检与截图采集脚本（覆盖全站所有抽屉、弹窗、组件属性态、8套模板、浅深双主题与多端预览台）
 * 输出目录：qa/audit/
 */
/* oxlint-disable no-console */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const RAW_BASE = (process.argv[2] || 'http://localhost:5299').replace(/\/$/, '')
const AUDIT_DIR = path.join(process.cwd(), 'qa', 'audit')
fs.mkdirSync(AUDIT_DIR, { recursive: true })

async function resolveAppEntry(page, rawBase) {
  if (rawBase.endsWith('/lowcode')) return rawBase
  const probe = await page
    .goto(`${rawBase}/lowcode/?debug=1`, { waitUntil: 'domcontentloaded', timeout: 15_000 })
    .catch(() => null)
  if (probe && probe.status() < 400 && (await page.locator('#root').count()) > 0) {
    return `${rawBase}/lowcode`
  }
  return rawBase
}

/** 扫描当前可见 DOM 下的异常溢出、低对比度硬编码浅色残留等问题 */
async function scanStyleAnomalies(page, label) {
  const issues = await page.evaluate(() => {
    const isDark = document.documentElement.dataset.studioTheme === 'dark'
    const out = []

    // 1. 检查水平异常溢出（排除允许滚动的列表与代码区）
    document.querySelectorAll('.editor-header, .editor-right__head-bar, .css-studio-card__header, .arco-modal-header, .vsg-typo-bar').forEach((el) => {
      const h = el
      if (h.scrollWidth > h.clientWidth + 4) {
        out.push(`横向溢出: ${h.className} (${h.scrollWidth} > ${h.clientWidth})`)
      }
    })

    // 2. 深色模式下扫描宿主 DOM 中残留的纯白/刺眼浅灰内联或计算背景，或深黑文字
    if (isDark) {
      document.querySelectorAll('.editor-shell *:not(iframe), .arco-modal *:not(.wechat-sim *):not(.qr-preview-phone *)').forEach((el) => {
        const h = el
        const rect = h.getBoundingClientRect()
        if (rect.width < 20 || rect.height < 14) return
        const cs = getComputedStyle(h)
        const bg = cs.backgroundColor
        const fg = cs.color
        if (
          (bg === 'rgb(255, 255, 255)' || bg === 'rgb(247, 248, 250)' || bg === 'rgb(242, 243, 245)') &&
          !h.closest('.tpl-card__preview') &&
          !h.closest('.vsg-swatch-btn') &&
          !h.classList.contains('gjs-frame-wrapper') &&
          !h.classList.contains('qr-preview-phone') &&
          !h.classList.contains('arco-switch-handle')
        ) {
          out.push(`深色残留亮底: <${h.tagName.toLowerCase()} class="${String(h.className).slice(0, 48)}"> bg=${bg}`)
        }
        if (
          (fg === 'rgb(29, 33, 41)' || fg === 'rgb(15, 23, 42)' || fg === 'rgb(0, 0, 0)') &&
          (h.textContent || '').trim().length > 0 &&
          h.children.length === 0 &&
          !h.closest('.tpl-card__preview')
        ) {
          out.push(`深色暗字不可读: <${h.tagName.toLowerCase()} class="${String(h.className).slice(0, 48)}"> text="${(h.textContent || '').trim().slice(0, 18)}" fg=${fg}`)
        }
      })
    }
    return [...new Set(out)].slice(0, 20)
  })
  if (issues.length) {
    console.log(`\n[ANOMALIES @ ${label}]`)
    issues.forEach((i) => console.log('  -', i))
  } else {
    console.log(`[CLEAN @ ${label}]`)
  }
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

try {
  const APP_BASE = await resolveAppEntry(page, RAW_BASE)
  await page.goto(`${APP_BASE}/?debug=1`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
  await page.waitForSelector('.gjs-frame-wrapper iframe', { timeout: 30_000 })
  await page.waitForTimeout(900)

  // --- A. 浅色模式全界面巡检 ---
  await page.screenshot({ path: path.join(AUDIT_DIR, '01-light-blocks-overview.png') })
  await scanStyleAnomalies(page, '01-light-blocks-overview')

  // 左侧 5 栏依次截图：模板 / 图层 / 素材 / 收藏
  await page.click('.editor-rail__item:nth-child(1)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '02-light-left-templates.png') })

  await page.click('.editor-rail__item:nth-child(3)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '03-light-left-layers.png') })

  await page.click('.editor-rail__item:nth-child(4)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '04-light-left-assets.png') })

  await page.click('.editor-rail__item:nth-child(5)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '05-light-left-saved.png') })

  // 右侧：选中组件查看属性卡 + 样式 (VisualStyleControls + CodeMirror)
  await page.click('.editor-rail__item:nth-child(2)')
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const c1 = ed.addComponents({ type: 'h5-carousel' })
    ed.select(Array.isArray(c1) ? c1[0] : c1)
  })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '06-light-trait-carousel.png') })

  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const c2 = ed.addComponents({ type: 'h5-product-grid' })
    ed.select(Array.isArray(c2) ? c2[0] : c2)
  })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '07-light-trait-pgrid.png') })

  await page.click('.studio-inspector-seg__btn >> text=样式')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '08-light-style-panel.png') })
  await scanStyleAnomalies(page, '08-light-style-panel')

  // 弹窗巡检（浅色）
  await page.click('.studio-top-tool-btn--accent')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '09-light-modal-templates.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('.studio-cmd-trigger')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '10-light-modal-cmd.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('.studio-top-tool-btn >> text=页面设置')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '11-light-modal-settings.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('.studio-top-tool-btn >> text=线索与逻辑')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '12-light-modal-logic.png') })
  await page.locator('.arco-tabs-header-title').nth(1).click()
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '13-light-modal-logic-actions.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('button >> text=扫码')
  await page.waitForTimeout(350)
  await page.screenshot({ path: path.join(AUDIT_DIR, '14-light-modal-qr.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // --- B. 深色模式全界面深度体检（最容易暴露浅色硬编码残留！） ---
  await page.click('.studio-theme-toggle-btn')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '15-dark-style-panel.png') })
  await scanStyleAnomalies(page, '15-dark-style-panel')

  await page.click('.studio-inspector-seg__btn >> text=属性配置')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '16-dark-trait-pgrid.png') })
  await scanStyleAnomalies(page, '16-dark-trait-pgrid')

  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const c = ed.getComponents().find((x) => x.get('type') === 'h5-carousel')
    if (c) ed.select(c)
  })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '17-dark-trait-carousel.png') })
  await scanStyleAnomalies(page, '17-dark-trait-carousel')

  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const c = ed.addComponents({ type: 'h5-radio' })
    ed.select(Array.isArray(c) ? c[0] : c)
  })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '18-dark-trait-radio.png') })
  await scanStyleAnomalies(page, '18-dark-trait-radio')

  await page.click('.editor-rail__item:nth-child(3)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '19-dark-left-layers.png') })
  await scanStyleAnomalies(page, '19-dark-left-layers')

  await page.click('.editor-rail__item:nth-child(4)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '20-dark-left-assets.png') })
  await scanStyleAnomalies(page, '20-dark-left-assets')

  await page.click('.editor-rail__item:nth-child(5)')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '21-dark-left-saved.png') })
  await scanStyleAnomalies(page, '21-dark-left-saved')

  // 深色弹窗巡检
  await page.click('.studio-top-tool-btn--accent')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '22-dark-modal-templates.png') })
  await scanStyleAnomalies(page, '22-dark-modal-templates')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('.studio-top-tool-btn >> text=页面设置')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '23-dark-modal-settings.png') })
  await scanStyleAnomalies(page, '23-dark-modal-settings')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('button >> text=扫码')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '24-dark-modal-qr.png') })
  await scanStyleAnomalies(page, '24-dark-modal-qr')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  await page.click('.editor-rail__sub-btn[aria-label="快捷键指南"]')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(AUDIT_DIR, '25-dark-modal-shortcuts.png') })
  await scanStyleAnomalies(page, '25-dark-modal-shortcuts')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // 深色图表属性面板巡检（328px 右栏防溢出扫描）
  await page.click('.studio-top-tool-btn--accent')
  await page.waitForSelector('.tpl-center-modal', { timeout: 5000 })
  await page
    .locator('.tpl-card', { hasText: '全域经营数据大屏' })
    .locator('button', { hasText: '打开模板页' })
    .click()
  await page.waitForTimeout(600)
  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const pie = ed.getWrapper().find('.h5-chart-pie')[0]
    if (pie) ed.select(pie)
  })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '25b-dark-trait-chart-pie.png') })
  await scanStyleAnomalies(page, '25b-dark-trait-chart-pie')

  await page.evaluate(() => {
    const ed = window.__lowcodeEditor
    const bar = ed.getWrapper().find('.h5-chart-bar')[0]
    if (bar) ed.select(bar)
  })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(AUDIT_DIR, '25c-dark-trait-chart-bar.png') })
  await scanStyleAnomalies(page, '25c-dark-trait-chart-bar')

  // --- C. 切回浅色模式，巡检其余重构模板渲染质量 ---
  await page.click('.studio-theme-toggle-btn')
  await page.waitForTimeout(200)
  const tplNames = [
    ['云原生算力监控大屏', '26-tpl-iot-screen.png'],
    ['超级品牌秒杀夜', '27-tpl-flash-sale.png'],
    ['AI开发者峰会报名页', '28-tpl-tech-summit.png'],
    ['鲜果茶饮团购专场', '29-tpl-tea-groupon.png'],
    ['春季焕新活动页', '30-tpl-spring.png'],
  ]
  for (const [tName, fileName] of tplNames) {
    await page.click('.studio-top-tool-btn--accent')
    await page.waitForSelector('.tpl-center-modal', { timeout: 5000 })
    await page
      .locator('.tpl-card', { hasText: tName })
      .locator('button', { hasText: '打开模板页' })
      .click()
    await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(AUDIT_DIR, fileName) })
  }
} finally {
  await browser.close()
}

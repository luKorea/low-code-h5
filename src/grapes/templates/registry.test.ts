import { describe, expect, it } from 'vitest'
import {
  BUILTIN_TEMPLATE_TITLES,
  STUDIO_TEMPLATES,
  TEMPLATE_CATEGORIES,
  findTemplateByTitle,
} from './registry'

describe('templates/registry', () => {
  it('注册满 8 套多场景行业模板，ID 与页面标题全部唯一', () => {
    expect(STUDIO_TEMPLATES.length).toBeGreaterThanOrEqual(8)
    const ids = new Set(STUDIO_TEMPLATES.map((t) => t.id))
    const titles = new Set(STUDIO_TEMPLATES.map((t) => t.pageTitle))
    expect(ids.size).toBe(STUDIO_TEMPLATES.length)
    expect(titles.size).toBe(STUDIO_TEMPLATES.length)
    expect(BUILTIN_TEMPLATE_TITLES.size).toBe(STUDIO_TEMPLATES.length)
  })

  it('包含至少 2 套宽屏数据大屏模板，且默认视口自动指向 desktop (1024×768)', () => {
    const screens = STUDIO_TEMPLATES.filter((t) => t.category === 'screen')
    expect(screens.length).toBeGreaterThanOrEqual(2)
    for (const s of screens) {
      expect(s.defaultDevice).toBe('desktop')
      expect(s.isDarkPreview).toBe(true)
    }
  })

  it('所有分类标签与模板元数据分类完全对齐', () => {
    const validKeys = new Set(TEMPLATE_CATEGORIES.map((c) => c.key))
    for (const tpl of STUDIO_TEMPLATES) {
      expect(validKeys.has(tpl.category)).toBe(true)
    }
  })

  it('findTemplateByTitle 精确查找到内置模板并对自定义页返回 undefined', () => {
    const cockpit = findTemplateByTitle('全域经营数据大屏')
    expect(cockpit?.id).toBe('data-cockpit')
    expect(cockpit?.defaultDevice).toBe('desktop')
    expect(findTemplateByTitle('我的未命名页面')).toBeUndefined()
  })

  it('全部 8 套模板的异步 loadContent() 均可正确加载有效 HTML 与 CSS', async () => {
    for (const tpl of STUDIO_TEMPLATES) {
      const content = await tpl.loadContent()
      expect(typeof content.html).toBe('string')
      expect(typeof content.css).toBe('string')
      expect(content.html.length).toBeGreaterThan(15)
      if (tpl.id === 'data-cockpit') {
        expect(content.html).toContain('dp-screen')
        expect(content.bgColor).toBe('#060B19')
      }
      if (tpl.id === 'iot-monitor') {
        expect(content.html).toContain('iot-screen')
        expect(content.bgColor).toBe('#071318')
      }
      if (tpl.id === 'flash-sale') {
        expect(content.html).toContain('h5-page')
      }
    }
  })
})

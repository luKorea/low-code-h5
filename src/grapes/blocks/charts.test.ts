import { describe, expect, it } from 'vitest'
import { CHART_COMPONENT_TYPES, registerChartBlocks } from './charts'

type RegisteredTypeSpec = {
  isComponent: (el: HTMLElement) => unknown
  model: {
    defaults: {
      tagName: string
      name: string
      attributes: Record<string, string>
      traits: unknown[]
      selectRoot: boolean
      droppable: boolean
      script?: (this: unknown) => void
    }
  }
}

type RegisteredBlockSpec = {
  label: string
  category: string
  media: string
  content: unknown
}

function createMockElement(initialAttrs: Record<string, string>) {
  const attrs = new Map<string, string>(Object.entries(initialAttrs))
  let setAttrCount = 0
  const el = {
    id: 'mock-chart-1',
    innerHTML: '',
    getAttribute(name: string) {
      return attrs.has(name) ? (attrs.get(name) ?? null) : null
    },
    setAttribute(name: string, val: string) {
      setAttrCount += 1
      attrs.set(name, val)
    },
  }
  return {
    el: el as unknown as HTMLElement,
    attrs,
    getSetAttrCount: () => setAttrCount,
  }
}

describe('components/charts', () => {
  const types = new Map<string, RegisteredTypeSpec>()
  const blocks = new Map<string, RegisteredBlockSpec>()

  const fakeEditor = {
    DomComponents: {
      addType: (name: string, spec: RegisteredTypeSpec) => {
        types.set(name, spec)
      },
    },
    BlockManager: {
      add: (name: string, spec: RegisteredBlockSpec) => {
        blocks.set(name, spec)
      },
    },
  }

  registerChartBlocks(fakeEditor as never)

  const EXPECTED_SPECS: Array<{ type: string; className: string; jsonAttr?: string }> = [
    { type: 'chart-header', className: 'h5-chart-header' },
    { type: 'chart-kpi', className: 'h5-chart-kpi', jsonAttr: 'data-items' },
    { type: 'chart-line', className: 'h5-chart-line', jsonAttr: 'data-points' },
    { type: 'chart-pie', className: 'h5-chart-pie', jsonAttr: 'data-slices' },
    { type: 'chart-bar', className: 'h5-chart-bar', jsonAttr: 'data-bars' },
    { type: 'chart-feed', className: 'h5-chart-feed', jsonAttr: 'data-rows' },
  ]

  it('注册全部 6 款数据图表组件类型与物料块（分类为数据图表，selectRoot 为 true）', () => {
    expect(CHART_COMPONENT_TYPES.size).toBe(6)
    for (const { type } of EXPECTED_SPECS) {
      expect(CHART_COMPONENT_TYPES.has(type)).toBe(true)
      expect(types.has(type)).toBe(true)
      expect(blocks.has(type)).toBe(true)

      const typeSpec = types.get(type)!
      expect(typeSpec.model.defaults.selectRoot).toBe(true)
      expect(typeSpec.model.defaults.droppable).toBe(false)
      expect(typeSpec.model.defaults.traits).toEqual([])
      expect(typeof typeSpec.model.defaults.script).toBe('function')

      const blockSpec = blocks.get(type)!
      expect(blockSpec.category).toBe('数据图表')
      expect(blockSpec.media).toContain('<svg')
    }
  })

  it('全部 6 个组件的 isComponent 精准匹配各自顶层类名', () => {
    for (const { type, className } of EXPECTED_SPECS) {
      const spec = types.get(type)!
      const hit = {
        classList: { contains: (c: string) => c === className },
      } as unknown as HTMLElement
      const miss = {
        classList: { contains: () => false },
      } as unknown as HTMLElement

      expect(spec.isComponent(hit)).toEqual({ type })
      expect(spec.isComponent(miss)).toBeFalsy()
    }
  })

  it('默认 data-* JSON 属性均可合法 JSON.parse 且数组非空', () => {
    for (const { type, jsonAttr } of EXPECTED_SPECS) {
      const attrs = types.get(type)!.model.defaults.attributes
      expect(attrs.class).toBeTruthy()
      if (!jsonAttr) continue
      const raw = attrs[jsonAttr]
      expect(typeof raw).toBe('string')
      const parsed = JSON.parse(raw) as unknown[]
      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed.length).toBeGreaterThan(0)
    }
  })

  it('内联 script 序列化后完全自包含（零外部闭包依赖），支持 dark/light 主题、边界数据与防 XSS 转义', () => {
    for (const { type } of EXPECTED_SPECS) {
      const defaults = types.get(type)!.model.defaults
      const scriptFn = defaults.script!
      // 模拟独立 HTML 导出：将 script.toString() 在全新隔离作用域编译执行
      const isolatedFn = new Function(`return (${scriptFn.toString()})`)() as (this: unknown) => void

      const { el, attrs, getSetAttrCount } = createMockElement(defaults.attributes)
      isolatedFn.call(el)

      expect(el.innerHTML.length).toBeGreaterThan(50)
      expect(el.innerHTML).not.toContain('NaN')
      // 确保 render() 内绝不回写任何属性，彻底杜绝 MutationObserver 死循环
      expect(getSetAttrCount()).toBe(0)

      // 切换浅色 H5 卡片模式 + 注入恶意 XSS 载荷验证转义
      attrs.set('data-theme', 'light')
      attrs.set('data-title', '<img src=x onerror="alert(1)">')
      isolatedFn.call(el)
      expect(el.innerHTML).toContain('#FFFFFF')
      expect(el.innerHTML).not.toContain('<img src=x')
      if (type !== 'chart-kpi') {
        expect(el.innerHTML).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
      }
    }

    // 验证折线图单点与全 0 边界以及 SVG 视图渲染
    const lineFn = new Function(
      `return (${types.get('chart-line')!.model.defaults.script!.toString()})`,
    )() as (this: unknown) => void
    const singlePt = createMockElement({
      ...types.get('chart-line')!.model.defaults.attributes,
      'data-points': JSON.stringify([{ label: '单点', value: 0 }]),
    })
    lineFn.call(singlePt.el)
    expect(singlePt.el.innerHTML).toContain('viewBox="0 0 540 195"')
    expect(singlePt.el.innerHTML).not.toContain('NaN')

    // 验证饼图单扇区 100% 退化及实心饼图切换
    const pieFn = new Function(
      `return (${types.get('chart-pie')!.model.defaults.script!.toString()})`,
    )() as (this: unknown) => void
    const singleSlice = createMockElement({
      ...types.get('chart-pie')!.model.defaults.attributes,
      'data-donut': 'false',
      'data-slices': JSON.stringify([{ name: '唯一渠道', value: 100, color: '#38BDF8' }]),
    })
    pieFn.call(singleSlice.el)
    expect(singleSlice.el.innerHTML).toContain('viewBox="0 0 160 160"')
    expect(singleSlice.el.innerHTML).toContain('100.0%')
    expect(singleSlice.el.innerHTML).not.toContain('NaN')

    // 验证柱状图纵向模式 SVG 立柱渲染
    const barFn = new Function(
      `return (${types.get('chart-bar')!.model.defaults.script!.toString()})`,
    )() as (this: unknown) => void
    const verticalBar = createMockElement({
      ...types.get('chart-bar')!.model.defaults.attributes,
      'data-orient': 'vertical',
    })
    barFn.call(verticalBar.el)
    expect(verticalBar.el.innerHTML).toContain('viewBox="0 0 500 185"')
    expect(verticalBar.el.innerHTML).toContain('<rect ')
  })
})

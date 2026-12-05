import { describe, expect, it } from 'vitest'
import { registerMarketingExtraBlocks } from './marketingExtras'
import { ATOMIC_ROOT_TYPES } from './define'

describe('components/marketingExtras', () => {
  const types = new Map<string, Record<string, unknown>>()
  const blocks = new Map<string, Record<string, unknown>>()
  const fakeEditor = {
    DomComponents: {
      addType: (name: string, spec: Record<string, unknown>) => {
        types.set(name, spec)
      },
    },
    BlockManager: {
      add: (name: string, spec: Record<string, unknown>) => {
        blocks.set(name, spec)
      },
    },
  }

  registerMarketingExtraBlocks(fakeEditor as never)

  it('注册全部 5 款高转化营销扩展组件类型与物料块', () => {
    const expected = [
      'h5-product-grid',
      'h5-marquee',
      'h5-tabs',
      'h5-steps',
      'h5-qrcode-card',
    ]
    for (const id of expected) {
      expect(types.has(id)).toBe(true)
      expect(blocks.has(id)).toBe(true)
      const spec = types.get(id) as { model: { defaults: { selectRoot: boolean } } }
      expect(spec.model.defaults.selectRoot).toBe(true)
    }
    expect(ATOMIC_ROOT_TYPES.has('h5-marquee')).toBe(true)
  })

  it('各扩展组件的 isComponent 匹配各自顶层语义类名', () => {
    const checkMatch = (type: string, cls: string) => {
      const spec = types.get(type) as { isComponent: (el: HTMLElement) => unknown }
      const hit = { classList: { contains: (c: string) => c === cls } } as unknown as HTMLElement
      const miss = { classList: { contains: () => false } } as unknown as HTMLElement
      expect(spec.isComponent(hit)).toEqual({ type })
      expect(spec.isComponent(miss)).toBeFalsy()
    }
    checkMatch('h5-product-grid', 'h5-product-grid')
    checkMatch('h5-marquee', 'h5-marquee')
    checkMatch('h5-tabs', 'h5-tabs')
    checkMatch('h5-steps', 'h5-steps')
    checkMatch('h5-qrcode-card', 'h5-qrcode-card')
  })

  it('h5-tabs 携带纯原生选项卡切换内联脚本，导出后无需外部运行时即可切换面板', () => {
    const spec = types.get('h5-tabs') as { model: { defaults: { script?: unknown } } }
    expect(typeof spec.model.defaults.script).toBe('function')
  })

  it('h5-qrcode-card 默认内置复制微信号交互属性', () => {
    const spec = types.get('h5-qrcode-card') as { model: { defaults: { components: unknown[] } } }
    const serialized = JSON.stringify(spec.model.defaults.components)
    expect(serialized).toContain('"data-h5-action":"copy"')
    expect(serialized).toContain('h5-qrcode__img')
  })
})

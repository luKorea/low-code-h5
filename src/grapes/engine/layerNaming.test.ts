import { describe, expect, it } from 'vitest'
import { prettyLayerName } from './layerNaming'

function makeComp(opts: {
  type?: string
  tagName?: string
  name?: string
  classes?: string[]
  text?: string
}) {
  const state: Record<string, unknown> = {
    type: opts.type ?? 'default',
    tagName: opts.tagName ?? 'div',
    name: opts.name ?? '',
  }
  return {
    get: (k: string) => state[k],
    set: (k: string, v: unknown) => {
      state[k] = v
    },
    getClasses: () => opts.classes ?? [],
    components: () => ({
      models: opts.text
        ? [{ get: (k: string) => (k === 'type' ? 'textnode' : opts.text), set: () => {} }]
        : [],
    }),
  }
}

describe('editor/layerNaming', () => {
  it('优先使用业务语义类名映射中文图层名（含数据大屏与新增营销组件）', () => {
    const dp = makeComp({ classes: ['dp-screen'] })
    prettyLayerName(dp)
    expect(dp.get('name')).toBe('数据大屏画布')

    const iot = makeComp({ classes: ['iot-screen'] })
    prettyLayerName(iot)
    expect(iot.get('name')).toBe('监控大屏画布')

    const grid = makeComp({ classes: ['h5-product-grid'] })
    prettyLayerName(grid)
    expect(grid.get('name')).toBe('双列商品橱窗')

    const tabs = makeComp({ classes: ['h5-tabs'] })
    prettyLayerName(tabs)
    expect(tabs.get('name')).toBe('选项卡切换')

    const qr = makeComp({ classes: ['h5-qrcode-card'] })
    prettyLayerName(qr)
    expect(qr.get('name')).toBe('私域活码卡')
  })

  it('保留用户双击自定义的专属名称，不被通用规则覆盖', () => {
    const custom = makeComp({ name: '首屏主视觉Banner', classes: ['h5-banner'] })
    prettyLayerName(custom)
    expect(custom.get('name')).toBe('首屏主视觉Banner')
  })

  it('叶子文本节点自动截取前 14 字作为可读名称', () => {
    const p = makeComp({
      type: 'text',
      tagName: 'p',
      text: '限时狂欢满三百立减五十元全场上新包邮',
    })
    prettyLayerName(p)
    expect(p.get('name')).toBe('限时狂欢满三百立减五十元全场…')
  })
})

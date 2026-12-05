import { describe, expect, it } from 'vitest'
import { cssUrl, imageUrlTrait } from './shared'

type Fake = {
  get: (k: string) => unknown
  getStyle?: () => Record<string, string>
  addStyle?: (s: Record<string, string>) => void
  removeStyle?: (k: string) => void
  getAttributes?: () => Record<string, unknown>
  getClasses?: () => string[]
}

function fake(opts: {
  style?: Record<string, string>
  classes?: string[]
  children?: Fake[]
}): Fake {
  const style: Record<string, string> = { ...(opts.style || {}) }
  return {
    get: (k: string) => (k === 'traits' ? [] : ''),
    getStyle: () => style,
    addStyle: (s) => Object.assign(style, s),
    removeStyle: (k) => {
      delete style[k]
    },
    getAttributes: () => ({ 'data-field': 'text' }),
    getClasses: () => opts.classes || [],
    ...(opts.children ? { children: opts.children } : {}),
  }
}

describe('imageUrlTrait', () => {
  it('getValue 从 background-image 提取 URL', () => {
    const root = fake({ style: { 'background-image': 'url("https://a.com/x.jpg")' } })
    const trait = imageUrlTrait('img', '图片')
    expect(trait.getValue({ component: root as never })).toBe('https://a.com/x.jpg')
  })

  it('没有背景图时返回空串', () => {
    const root = fake({ style: { background: 'linear-gradient(#fff,#000)' } })
    const trait = imageUrlTrait('img', '图片')
    expect(trait.getValue({ component: root as never })).toBe('')
  })

  it('setValue 写入背景图并保留 cover 定位', () => {
    const root = fake({})
    const trait = imageUrlTrait('img', '图片')
    trait.setValue({ component: root as never, value: 'https://a.com/b.jpg', emitUpdate: () => {} })
    expect(root.getStyle?.()['background-image']).toBe('url("https://a.com/b.jpg")')
    expect(root.getStyle?.()['background-size']).toBe('cover')
  })

  it('setValue 清空后恢复（移除 background-image）', () => {
    const root = fake({ style: { 'background-image': 'url("x")' } })
    const trait = imageUrlTrait('img', '图片')
    trait.setValue({ component: root as never, value: '', emitUpdate: () => {} })
    expect(root.getStyle?.()['background-image']).toBeUndefined()
  })

  it('cssUrl 安全转义引号与换行，防止样式逃逸', () => {
    expect(cssUrl('https://a.com/x"y\nz.png')).toBe('url("https://a.com/x\\"yz.png")')
  })
})

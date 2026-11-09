import { describe, expect, it } from 'vitest'
import { cssFromStyle, parseCssDeclarations } from './CssInputPanel'

describe('parseCssDeclarations', () => {
  it('解析基础声明', () => {
    expect(parseCssDeclarations('color: red; background: #fff; margin: 0 auto;')).toEqual({
      color: 'red',
      background: '#fff',
      margin: '0 auto',
    })
  })

  it('去掉注释', () => {
    expect(parseCssDeclarations('color: red; /* 注释 */ padding: 8px;')).toEqual({
      color: 'red',
      padding: '8px',
    })
  })

  it('容忍外层大括号（粘贴选择器片段）', () => {
    expect(parseCssDeclarations('.foo { color: red; }')).toEqual({ color: 'red' })
  })

  it('保留 !important', () => {
    expect(parseCssDeclarations('color: red !important;')).toEqual({ color: 'red !important' })
  })

  it('跳过无冒号或空值的行', () => {
    expect(parseCssDeclarations('color: red; not-a-declaration; padding: ;')).toEqual({
      color: 'red',
    })
  })

  it('属性名小写化，值原样保留', () => {
    expect(parseCssDeclarations('COLOR: #FF0000;')).toEqual({ color: '#FF0000' })
  })
})

describe('cssFromStyle', () => {
  it('格式化为逐行声明', () => {
    expect(cssFromStyle({ color: 'red', background: '#fff' })).toBe('color: red;\nbackground: #fff;')
  })

  it('跳过空值', () => {
    expect(cssFromStyle({ color: '', padding: '8px' })).toBe('padding: 8px;')
  })
})

describe('往返一致性', () => {
  it('parse(cssFromStyle(style)) 还原样式', () => {
    const style = { color: 'red', 'font-size': '14px' }
    expect(parseCssDeclarations(cssFromStyle(style))).toEqual(style)
  })
})

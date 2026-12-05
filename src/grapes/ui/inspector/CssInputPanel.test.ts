import { describe, expect, it } from 'vitest'
import { EditorState } from '@uiw/react-codemirror'
import type { CompletionContext } from '@codemirror/autocomplete'
import {
  countStylesheetStats,
  createCssCompletionSource,
  cssDeclarationCompletionSource,
  cssFromStyle,
  formatCssText,
  getCssCompletions,
  parseCssDeclarations,
} from './cssUtils'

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

  it('保留包含分号的 data URL（引号与括号内分号不截断）', () => {
    const dataUrl = 'url("data:image/svg+xml;charset=utf-8,<svg></svg>")'
    expect(
      parseCssDeclarations(`background-image: ${dataUrl}; background-size: cover;`),
    ).toEqual({
      'background-image': dataUrl,
      'background-size': 'cover',
    })
  })
})

describe('formatCssText', () => {
  it('格式化元素声明为多行', () => {
    expect(formatCssText('color:red;padding: 12px;', 'element')).toBe(
      'color: red;\npadding: 12px;',
    )
  })

  it('格式化整页单行样式表为多行缩进格式', () => {
    const raw = '* { box-sizing: border-box; }body {margin: 0;padding: 0;}'
    expect(formatCssText(raw, 'page')).toBe(
      '* {\n  box-sizing: border-box;\n}\n\nbody {\n  margin: 0;\n  padding: 0;\n}',
    )
  })
})

describe('getCssCompletions', () => {
  it('在属性输入阶段提供属性智能补全', () => {
    const { items } = getCssCompletions('disp')
    expect(items.some((item) => item.label === 'display')).toBe(true)
  })

  it('在属性值输入阶段提供对应属性的可选值补全', () => {
    const { items } = getCssCompletions('display: fl')
    expect(items.some((item) => item.label === 'flex')).toBe(true)
  })
})

describe('countStylesheetStats', () => {
  it('准确统计多条 CSS 规则与声明总数', () => {
    const css = `
      .a { color: red; font-size: 14px; }
      .b { background: url("data:image/png;base64,abc"); margin: 0; }
    `
    expect(countStylesheetStats(css)).toEqual({ rules: 2, declarations: 4 })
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

describe('cssDeclarationCompletionSource', () => {
  function makeMockContext(docText: string, pos: number, explicit = false): CompletionContext {
    const state = EditorState.create({ doc: docText })
    return {
      state,
      pos,
      explicit,
      matchBefore(re: RegExp) {
        const line = state.doc.lineAt(pos)
        const col = pos - line.from
        const before = line.text.slice(0, col)
        const m = before.match(re)
        if (!m) return null
        return { from: pos - m[0].length, to: pos, text: m[0] }
      },
    } as unknown as CompletionContext
  }

  it('在选中元素模式下，输入属性名提供 CSS 属性提示', () => {
    const ctx = makeMockContext('dis', 3)
    const result = cssDeclarationCompletionSource(ctx)
    expect(result).not.toBeNull()
    expect(result?.options.some((o: { label: string }) => o.label === 'display')).toBe(true)
  })

  it('在选中元素模式下，输入冒号后提供对应属性的高频值候选', () => {
    const ctx = makeMockContext('display: fl', 11)
    const result = cssDeclarationCompletionSource(ctx)
    expect(result).not.toBeNull()
    expect(result?.options.some((o: { label: string }) => o.label === 'flex')).toBe(true)
  })

  it('createCssCompletionSource 在 element 模式下始终返回属性补全', () => {
    const source = createCssCompletionSource('element')
    const ctx = makeMockContext('col', 3)
    const result = source(ctx) as { options: { label: string }[] } | null
    expect(result).not.toBeNull()
    expect(result?.options.some((o: { label: string }) => o.label === 'color')).toBe(true)
  })
})

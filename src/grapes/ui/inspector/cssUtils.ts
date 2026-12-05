import type { Completion, CompletionContext, CompletionResult, CompletionSource } from '@codemirror/autocomplete'

/**
 * 安全拆分 CSS 声明（忽略引号内和括号内的分号，如 url("data:image/svg+xml;charset=utf-8,...")）。
 */
export function splitDeclarations(css: string): string[] {
  const result: string[] = []
  let current = ''
  let quote: '"' | "'" | null = null
  let parenDepth = 0

  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    const prev = i > 0 ? css[i - 1] : ''

    if (quote) {
      if (ch === quote && prev !== '\\') {
        quote = null
      }
      current += ch
      continue
    }

    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }

    if (ch === '(') {
      parenDepth++
      current += ch
      continue
    }

    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1)
      current += ch
      continue
    }

    if (ch === ';' && parenDepth === 0) {
      result.push(current)
      current = ''
      continue
    }

    current += ch
  }

  if (current.trim()) {
    result.push(current)
  }

  return result
}

/**
 * 解析 CSS 声明文本为 { 属性: 值 }。
 * 支持注释、外层大括号（粘贴 { ... } 片段）、!important 保留、包含分号的 data URL、无效行跳过。
 */
export function parseCssDeclarations(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  const cleaned = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^[^{]*\{/, '') // 去掉前面的选择器与 {
    .replace(/\}[^}]*$/, '') // 去掉结尾的 }
  for (const decl of splitDeclarations(cleaned)) {
    const idx = decl.indexOf(':')
    if (idx <= 0) continue
    const prop = decl.slice(0, idx).trim().toLowerCase()
    const value = decl.slice(idx + 1).trim()
    if (!prop || !value || !/^[a-z-]+$/.test(prop)) continue
    out[prop] = value
  }
  return out
}

/**
 * 统计整页样式表中的规则数与声明总数。
 */
export function countStylesheetStats(css: string): { rules: number; declarations: number } {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const blocks = noComments.match(/[^{}]+\{[^}]*\}/g) || []
  let declarations = 0
  for (const block of blocks) {
    declarations += Object.keys(parseCssDeclarations(block)).length
  }
  if (blocks.length === 0) {
    declarations = Object.keys(parseCssDeclarations(noComments)).length
  }
  return { rules: blocks.length, declarations }
}

/** 把样式对象格式化成 CSS 声明文本（每行一条，便于编辑）。 */
export function cssFromStyle(style: Record<string, string>): string {
  return Object.entries(style)
    .filter(([, v]) => v != null && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v};`)
    .join('\n')
}

/**
 * 自动格式化 CSS：
 * - 声明模式（element）：规范化每行 `prop: value;`
 * - 样式表模式（page）：把压缩在一行的 `* { box-sizing: border-box; } body { margin: 0; }`
 *   展开为清晰的多行缩进格式。
 */
export function formatCssText(css: string, mode: 'element' | 'page' = 'page'): string {
  const trimmed = css.trim()
  if (!trimmed) return ''

  if (mode === 'element' && !trimmed.includes('{')) {
    const parsed = parseCssDeclarations(trimmed)
    const formatted = cssFromStyle(parsed)
    return formatted || trimmed
  }

  // 样式表美化（保护引号与括号内的内容不被误拆）
  let out = ''
  let quote: '"' | "'" | null = null
  let parenDepth = 0
  let braceDepth = 0
  let inComment = false

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    const next = i + 1 < trimmed.length ? trimmed[i + 1] : ''
    const prev = i > 0 ? trimmed[i - 1] : ''

    if (inComment) {
      out += ch
      if (prev === '*' && ch === '/') {
        inComment = false
        out += '\n' + '  '.repeat(braceDepth)
      }
      continue
    }

    if (!quote && ch === '/' && next === '*') {
      inComment = true
      out += ch
      continue
    }

    if (quote) {
      if (ch === quote && prev !== '\\') quote = null
      out += ch
      continue
    }

    if (ch === '"' || ch === "'") {
      quote = ch
      out += ch
      continue
    }

    if (ch === '(') {
      parenDepth++
      out += ch
      continue
    }

    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1)
      out += ch
      continue
    }

    if (parenDepth === 0) {
      if (ch === '{') {
        out = out.trimEnd() + ' {\n'
        braceDepth++
        out += '  '.repeat(braceDepth)
        continue
      }
      if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1)
        out = out.trimEnd() + '\n' + '  '.repeat(braceDepth) + '}\n'
        if (braceDepth === 0) out += '\n'
        else out += '  '.repeat(braceDepth)
        continue
      }
      if (ch === ';') {
        out = out.trimEnd() + ';\n' + '  '.repeat(braceDepth)
        continue
      }
      if (ch === ':' && braceDepth > 0) {
        // 仅对属性名后的第一个冒号加空格（伪类如 :hover 在 braceDepth 0 或选择器内）
        const currentLine = out.slice(out.lastIndexOf('\n') + 1)
        if (!currentLine.includes(':')) {
          out = out.trimEnd() + ': '
          while (i + 1 < trimmed.length && (trimmed[i + 1] === ' ' || trimmed[i + 1] === '\t')) {
            i++
          }
          continue
        }
      }
    }

    if ((ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') && out.endsWith('\n' + '  '.repeat(braceDepth))) {
      continue
    }

    out += ch
  }

  return out
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export type CssCompletionItem = {
  label: string
  insertText: string
  detail: string
}

/** 常用 CSS 属性与候选值词典，用于输入时自动联想补全 */
export const CSS_COMPLETIONS: { prop: string; desc: string; values: string[] }[] = [
  // 布局模式与弹性盒 / 网格
  { prop: 'display', desc: '布局显示模式', values: ['flex', 'block', 'inline-flex', 'inline-block', 'grid', 'inline-grid', 'none'] },
  { prop: 'flex-direction', desc: '弹性主轴方向', values: ['row', 'column', 'row-reverse', 'column-reverse'] },
  { prop: 'justify-content', desc: '主轴对齐方式', values: ['center', 'space-between', 'space-around', 'space-evenly', 'flex-start', 'flex-end'] },
  { prop: 'align-items', desc: '交叉轴对齐方式', values: ['center', 'flex-start', 'flex-end', 'stretch', 'baseline'] },
  { prop: 'align-self', desc: '自身交叉轴对齐', values: ['auto', 'center', 'flex-start', 'flex-end', 'stretch', 'baseline'] },
  { prop: 'align-content', desc: '多轴对齐方式', values: ['center', 'space-between', 'space-around', 'flex-start', 'flex-end', 'stretch'] },
  { prop: 'flex-wrap', desc: '弹性换行模式', values: ['nowrap', 'wrap', 'wrap-reverse'] },
  { prop: 'flex', desc: '弹性伸缩简写', values: ['1', '0 0 auto', '1 1 auto', 'none', 'auto'] },
  { prop: 'flex-grow', desc: '弹性放大比例', values: ['0', '1', '2'] },
  { prop: 'flex-shrink', desc: '弹性缩小比例', values: ['0', '1'] },
  { prop: 'flex-basis', desc: '弹性基准尺寸', values: ['auto', '0', '100px', '50%'] },
  { prop: 'gap', desc: '行列间距', values: ['4px', '8px', '12px', '16px', '20px', '24px', '0'] },
  { prop: 'row-gap', desc: '行间距', values: ['4px', '8px', '12px', '16px', '24px'] },
  { prop: 'column-gap', desc: '列间距', values: ['4px', '8px', '12px', '16px', '24px'] },
  { prop: 'order', desc: '排序权重', values: ['0', '1', '-1'] },

  // 尺寸与盒模型
  { prop: 'width', desc: '宽度', values: ['100%', 'auto', '375px', '50%', 'fit-content', 'max-content', 'min-content'] },
  { prop: 'height', desc: '高度', values: ['auto', '100%', '44px', '48px', '160px', '200px', '100vh'] },
  { prop: 'max-width', desc: '最大宽度', values: ['100%', '375px', '100vw', 'none'] },
  { prop: 'min-width', desc: '最小宽度', values: ['0', '100%', 'auto'] },
  { prop: 'max-height', desc: '最大高度', values: ['100%', '100vh', 'none'] },
  { prop: 'min-height', desc: '最小高度', values: ['0', '44px', '48px', '100%', '100vh'] },
  { prop: 'box-sizing', desc: '盒模型计算方式', values: ['border-box', 'content-box'] },

  // 内外边距
  { prop: 'padding', desc: '内边距', values: ['8px 12px', '12px', '16px', '12px 16px', '20px 16px', '0'] },
  { prop: 'padding-top', desc: '上内边距', values: ['0', '8px', '12px', '16px', '20px'] },
  { prop: 'padding-bottom', desc: '下内边距', values: ['0', '8px', '12px', '16px', '20px'] },
  { prop: 'padding-left', desc: '左内边距', values: ['0', '8px', '12px', '16px', '20px'] },
  { prop: 'padding-right', desc: '右内边距', values: ['0', '8px', '12px', '16px', '20px'] },
  { prop: 'margin', desc: '外边距', values: ['0', '0 auto', '8px 0', '12px 0', '16px 12px', 'auto'] },
  { prop: 'margin-top', desc: '上外边距', values: ['0', '8px', '12px', '16px', '20px', 'auto'] },
  { prop: 'margin-bottom', desc: '下外边距', values: ['0', '8px', '12px', '16px', '20px', 'auto'] },
  { prop: 'margin-left', desc: '左外边距', values: ['0', '8px', '12px', '16px', 'auto'] },
  { prop: 'margin-right', desc: '右外边距', values: ['0', '8px', '12px', '16px', 'auto'] },

  // 颜色与背景
  { prop: 'color', desc: '文字颜色', values: ['#1D2129', '#4E5969', '#86909C', '#165DFF', '#F53F3F', '#00B42A', '#ffffff', 'transparent'] },
  { prop: 'background', desc: '背景简写', values: ['#ffffff', '#F7F8FA', '#165DFF', 'linear-gradient(135deg, #94BFFF, #165DFF)', 'transparent'] },
  { prop: 'background-color', desc: '背景颜色', values: ['#ffffff', '#F7F8FA', '#E8F3FF', '#165DFF', '#000000', 'transparent'] },
  { prop: 'background-image', desc: '背景图片/渐变', values: ['url("")', 'linear-gradient(180deg, #ffffff, #f7f8fa)', 'none'] },
  { prop: 'background-size', desc: '背景缩放', values: ['cover', 'contain', '100% 100%', 'auto'] },
  { prop: 'background-position', desc: '背景定位', values: ['center', 'top center', 'center center', 'bottom center'] },
  { prop: 'background-repeat', desc: '背景重复', values: ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'] },

  // 字体与排版
  { prop: 'font-size', desc: '文字字号', values: ['11px', '12px', '13px', '14px', '16px', '18px', '20px', '24px', '28px', '32px'] },
  { prop: 'font-weight', desc: '字体粗细', values: ['400', '500', '600', '700', 'bold', 'normal'] },
  { prop: 'font-family', desc: '字体族', values: ['-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', 'inherit', 'ui-monospace, monospace'] },
  { prop: 'line-height', desc: '行高', values: ['1', '1.2', '1.4', '1.5', '1.6', '20px', '24px'] },
  { prop: 'text-align', desc: '文本对齐', values: ['left', 'center', 'right', 'justify'] },
  { prop: 'text-decoration', desc: '文本装饰线', values: ['none', 'underline', 'line-through'] },
  { prop: 'text-overflow', desc: '文本溢出处理', values: ['ellipsis', 'clip'] },
  { prop: 'white-space', desc: '换行空白处理', values: ['nowrap', 'normal', 'pre-wrap', 'pre-line'] },
  { prop: 'word-break', desc: '单词折行', values: ['break-all', 'break-word', 'normal'] },
  { prop: 'letter-spacing', desc: '字符间距', values: ['normal', '0.5px', '1px', '2px'] },

  // 边框与圆角
  { prop: 'border', desc: '边框简写', values: ['1px solid #E5E6EB', '1px solid #165DFF', '1px solid transparent', 'none', '0'] },
  { prop: 'border-radius', desc: '圆角半径', values: ['4px', '6px', '8px', '12px', '16px', '24px', '999px', '50%'] },
  { prop: 'border-width', desc: '边框粗细', values: ['1px', '2px', '0'] },
  { prop: 'border-style', desc: '边框样式', values: ['solid', 'dashed', 'dotted', 'none'] },
  { prop: 'border-color', desc: '边框颜色', values: ['#E5E6EB', '#C9CDD4', '#165DFF', 'transparent'] },
  { prop: 'border-top', desc: '上边框', values: ['1px solid #E5E6EB', 'none'] },
  { prop: 'border-bottom', desc: '下边框', values: ['1px solid #E5E6EB', 'none'] },
  { prop: 'border-left', desc: '左边框', values: ['1px solid #E5E6EB', 'none'] },
  { prop: 'border-right', desc: '右边框', values: ['1px solid #E5E6EB', 'none'] },
  { prop: 'outline', desc: '外轮廓', values: ['none', '1px solid #165DFF', '2px solid rgba(22, 93, 255, 0.2)'] },

  // 定位与层级
  { prop: 'position', desc: '定位模式', values: ['relative', 'absolute', 'fixed', 'sticky', 'static'] },
  { prop: 'top', desc: '顶部偏移', values: ['0', '8px', '12px', '50%', 'auto'] },
  { prop: 'bottom', desc: '底部偏移', values: ['0', '8px', '12px', 'auto'] },
  { prop: 'left', desc: '左侧偏移', values: ['0', '8px', '12px', '50%', 'auto'] },
  { prop: 'right', desc: '右侧偏移', values: ['0', '8px', '12px', 'auto'] },
  { prop: 'z-index', desc: '层叠顺序', values: ['1', '2', '5', '10', '100', '999'] },

  // 溢出与视觉效果
  { prop: 'overflow', desc: '溢出处理', values: ['hidden', 'auto', 'scroll', 'visible'] },
  { prop: 'overflow-x', desc: '水平溢出处理', values: ['hidden', 'auto', 'scroll'] },
  { prop: 'overflow-y', desc: '垂直溢出处理', values: ['hidden', 'auto', 'scroll'] },
  { prop: 'opacity', desc: '透明度', values: ['1', '0.85', '0.6', '0.3', '0'] },
  { prop: 'box-shadow', desc: '阴影效果', values: ['0 2px 8px rgba(0, 0, 0, 0.06)', '0 4px 16px rgba(0, 0, 0, 0.1)', '0 2px 6px rgba(22, 93, 255, 0.15)', 'none'] },
  { prop: 'visibility', desc: '可见性', values: ['visible', 'hidden', 'collapse'] },
  { prop: 'cursor', desc: '鼠标光标', values: ['pointer', 'default', 'not-allowed', 'grab', 'grabbing', 'text'] },
  { prop: 'pointer-events', desc: '指针交互事件', values: ['auto', 'none'] },
  { prop: 'user-select', desc: '用户选中文本', values: ['none', 'auto', 'text'] },

  // 动画与变换
  { prop: 'transition', desc: '过渡动画', values: ['all 0.2s ease', 'transform 0.15s ease', 'opacity 0.2s ease', 'none'] },
  { prop: 'transform', desc: '2D/3D变换', values: ['translateY(-2px)', 'translateX(-50%)', 'scale(1.02)', 'none'] },
  { prop: 'transform-origin', desc: '变换基准原点', values: ['center', 'top left', '0 0'] },
]

/**
 * 判断当前光标之前是否处于大括号 `{ ... }` 内部（用于整页样式表模式）。
 */
export function isInsideBraces(text: string): boolean {
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}') depth = Math.max(0, depth - 1)
  }
  return depth > 0
}

/**
 * 专业 CSS 声明自动补全源（用于「选中元素」的行内声明编辑，以及「整页样式」的大括号内部）：
 * 1. 冒号前：输入首字母即自动提示 CSS 属性名（如输入 d 提示 display、输入 c 提示 color），回车自动补齐并加上 `: `
 * 2. 冒号后：根据当前属性名自动提示对应的高频属性值候选（如 display 提示 flex/block/none，color 提示常用色），回车自动补齐并加上 `;`
 */
export function cssDeclarationCompletionSource(context: CompletionContext): CompletionResult | null {
  const doc = context.state.doc
  // 获取光标前最多 500 字符文本，确定当前声明上下文
  const textBefore = doc.sliceString(Math.max(0, context.pos - 500), context.pos)

  // 找最近的分号或左大括号
  const lastBoundary = Math.max(textBefore.lastIndexOf(';'), textBefore.lastIndexOf('{'))
  const currentSegment = lastBoundary === -1 ? textBefore : textBefore.slice(lastBoundary + 1)

  const colonIdx = currentSegment.indexOf(':')

  if (colonIdx === -1) {
    // 正在输入属性名
    const word = context.matchBefore(/[-a-zA-Z]*$/)
    if (!word && !context.explicit) return null

    const from = word ? word.from : context.pos
    const query = (word ? word.text : '').toLowerCase()

    const options: Completion[] = CSS_COMPLETIONS.map((item, idx) => ({
      label: item.prop,
      type: 'property',
      detail: item.desc,
      apply: `${item.prop}: `,
      boost: item.prop.startsWith(query) ? 100 - Math.min(idx, 50) : 10,
    }))

    return {
      from,
      options,
      validFor: /^[-a-zA-Z]*$/,
    }
  } else {
    // 正在输入属性值（在冒号之后）
    const propName = currentSegment.slice(0, colonIdx).trim().toLowerCase()
    const word = context.matchBefore(/[#!%.\w-]*$/)
    if (!word && !context.explicit) return null

    const from = word ? word.from : context.pos
    const query = (word ? word.text : '').toLowerCase()

    const spec = CSS_COMPLETIONS.find((c) => c.prop === propName)
    const propValues = spec?.values || []
    const globalValues = ['inherit', 'initial', 'unset', 'none', 'auto', 'transparent', '!important']
    const candidates = Array.from(new Set([...propValues, ...globalValues]))

    const options: Completion[] = candidates.map((val, idx) => ({
      label: val,
      type: val.startsWith('#') ? 'color' : 'keyword',
      detail: `${propName} 属性值`,
      apply: val.endsWith(';') ? val : `${val};`,
      boost: val.toLowerCase().startsWith(query) ? 90 - Math.min(idx, 40) : 10,
    }))

    return {
      from,
      options,
      validFor: /^[#!%.\w-]*$/,
    }
  }
}

/**
 * 工厂函数：创建适合当前模式的 CSS 补全源。
 * - 选中元素模式（element）：文本均为行内声明，100% 由 cssDeclarationCompletionSource 接管，属性与值均有智能联想
 * - 整页样式模式（page）：在大括号内部提供属性与值补全，在大括号外部回退到标准的选择器/规则补全
 */
export function createCssCompletionSource(
  mode: 'element' | 'page' = 'element',
  fallbackSource?: CompletionSource
): CompletionSource {
  return (context: CompletionContext) => {
    if (mode === 'element') {
      return cssDeclarationCompletionSource(context)
    }

    // mode === 'page':
    const textBefore = context.state.doc.sliceString(0, context.pos)
    if (isInsideBraces(textBefore)) {
      return cssDeclarationCompletionSource(context)
    }

    if (fallbackSource) {
      return fallbackSource(context)
    }

    return null
  }
}

/**
 * 历史纯文本补全辅助方法（保留兼容测试与外部调用）。
 */
export function getCssCompletions(textBeforeCursor: string): {
  items: CssCompletionItem[]
  replaceLength: number
} {
  const lastNewline = textBeforeCursor.lastIndexOf('\n')
  const currentLine = textBeforeCursor.slice(lastNewline + 1)
  const afterBrace = currentLine.includes('{')
    ? currentLine.slice(currentLine.lastIndexOf('{') + 1)
    : currentLine
  const activeSegment = afterBrace.includes(';')
    ? afterBrace.slice(afterBrace.lastIndexOf(';') + 1)
    : afterBrace

  const colonIdx = activeSegment.indexOf(':')
  if (colonIdx === -1) {
    const token = activeSegment.trimStart()
    if (!token || !/^[a-zA-Z-]+$/.test(token)) {
      return { items: [], replaceLength: 0 }
    }
    const q = token.toLowerCase()
    const items = CSS_COMPLETIONS.filter((c) => c.prop.includes(q))
      .sort((a, b) => (a.prop.startsWith(q) ? -1 : 1) - (b.prop.startsWith(q) ? -1 : 1))
      .slice(0, 8)
      .map((c) => ({
        label: c.prop,
        insertText: `${c.prop}: `,
        detail: c.desc,
      }))
    return { items, replaceLength: token.length }
  } else {
    const propName = activeSegment.slice(0, colonIdx).trim().toLowerCase()
    const valSegment = activeSegment.slice(colonIdx + 1)
    const token = valSegment.trimStart()
    const spec = CSS_COMPLETIONS.find((c) => c.prop === propName)
    if (!spec) return { items: [], replaceLength: 0 }
    const q = token.toLowerCase()
    const items = spec.values
      .filter((v) => !q || v.toLowerCase().includes(q))
      .slice(0, 8)
      .map((v) => ({
        label: v,
        insertText: `${v};`,
        detail: `${propName} 常用值`,
      }))
    return { items, replaceLength: token.length }
  }
}

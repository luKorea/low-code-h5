import { useEffect, useRef, useState } from 'react'
import type { Editor } from 'grapesjs'
import { Button, Message, Radio } from '@arco-design/web-react'

/**
 * 解析 CSS 声明文本为 { 属性: 值 }。
 * 支持注释、外层大括号（粘贴 { ... } 片段）、!important 保留、无效行跳过。
 */
export function parseCssDeclarations(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  const cleaned = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^[^{]*\{/, '') // 去掉前面的选择器与 {
    .replace(/\}[^}]*$/, '') // 去掉结尾的 }
  for (const decl of cleaned.split(';')) {
    const idx = decl.indexOf(':')
    if (idx <= 0) continue
    const prop = decl.slice(0, idx).trim().toLowerCase()
    const value = decl.slice(idx + 1).trim()
    if (!prop || !value || !/^[a-z-]+$/.test(prop)) continue
    out[prop] = value
  }
  return out
}

/** 把样式对象格式化成 CSS 声明文本（每行一条，便于编辑）。 */
export function cssFromStyle(style: Record<string, string>): string {
  return Object.entries(style)
    .filter(([, v]) => v != null && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v};`)
    .join('\n')
}

type Props = {
  editor: Editor | null
  ready: boolean
}

/**
 * 直接 CSS 输入面板：
 *  - 选中元素：编辑该元素的 inline style，应用后 addStyle 合并写入
 *  - 整页：编辑整页样式表（editor.setStyle 会替换当前样式表）
 */
export function CssInputPanel({ editor, ready }: Props) {
  const [mode, setMode] = useState<'element' | 'page'>('element')
  const [text, setText] = useState('')
  const taRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (!editor || !ready) return
    const sync = () => {
      // 正在输入时不覆盖用户内容
      if (document.activeElement === taRef.current) return
      if (mode === 'element') {
        const sel = editor.getSelected()
        setText(sel ? cssFromStyle((sel.getStyle() || {}) as Record<string, string>) : '')
      } else {
        setText(editor.getCss() || '')
      }
    }
    sync()
    editor.on('component:selected', sync)
    editor.on('component:deselected', sync)
    editor.on('component:styleUpdate', sync)
    editor.on('style:change', sync)
    editor.on('update', sync)
    return () => {
      editor.off('component:selected', sync)
      editor.off('component:deselected', sync)
      editor.off('component:styleUpdate', sync)
      editor.off('style:change', sync)
      editor.off('update', sync)
    }
  }, [editor, ready, mode])

  const onApply = () => {
    if (!editor) return
    if (mode === 'element') {
      const sel = editor.getSelected()
      if (!sel) {
        Message.warning('请先在画布中选择一个元素')
        return
      }
      sel.addStyle(parseCssDeclarations(text))
      Message.success('已应用到选中元素')
    } else {
      editor.setStyle(text)
      Message.success('已应用整页 CSS')
    }
  }

  const hasSelection = !!editor?.getSelected()

  return (
    <div className="css-input">
      <div className="css-input__head">
        <Radio.Group
          type="button"
          size="mini"
          value={mode}
          onChange={(v) => setMode(v as 'element' | 'page')}
        >
          <Radio value="element">选中元素</Radio>
          <Radio value="page">整页</Radio>
        </Radio.Group>
        <Button size="mini" type="primary" disabled={!ready} onClick={onApply}>
          应用
        </Button>
      </div>
      <textarea
        ref={taRef}
        className="css-input__ta"
        value={text}
        spellCheck={false}
        disabled={mode === 'element' && !hasSelection}
        placeholder={
          mode === 'element'
            ? '选中元素后输入 CSS，例如：\ncolor: #ff0000;\nbackground: #fff;\npadding: 12px;'
            : '整页 CSS（应用后将替换当前样式表）'
        }
        onChange={(e) => setText(e.target.value)}
      />
      <div className="css-input__hint">
        {mode === 'element'
          ? '每行一条「属性: 值」，点击应用后写入选中元素'
          : '编辑整个页面的 <style> 内容，应用后整体替换'}
      </div>
    </div>
  )
}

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
 *  - 选中元素：编辑该元素的 inline style，应用后 addStyle 合并写入；
 *    可「清空自定义样式」回到默认
 *  - 整页：编辑整页样式表（editor.setStyle 会替换当前样式表）
 */
export function CssInputPanel({ editor, ready }: Props) {
  const [mode, setMode] = useState<'element' | 'page'>('element')
  const [text, setText] = useState('')
  const [targetLabel, setTargetLabel] = useState('')
  const taRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (!editor || !ready) return
    const sync = () => {
      // 正在输入时不覆盖用户内容
      if (document.activeElement === taRef.current) return
      if (mode === 'element') {
        const sel = editor.getSelected()
        if (sel) {
          setTargetLabel(String(sel.get('name') || sel.get('tagName') || '选中元素'))
          setText(cssFromStyle((sel.getStyle() || {}) as Record<string, string>))
        } else {
          setTargetLabel('')
          setText('')
        }
      } else {
        setTargetLabel('整页样式表')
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
      const parsed = parseCssDeclarations(text)
      const count = Object.keys(parsed).length
      if (count === 0) {
        Message.warning('没有解析到有效的「属性: 值」，请检查格式')
        return
      }
      sel.addStyle(parsed)
      Message.success(`已应用 ${count} 条样式`)
    } else {
      const count = parseCssDeclarations(text)
      const rules = (text.match(/[^{}]+\{[^}]*\}/g) || []).length
      editor.setStyle(text)
      Message.success(`已应用整页样式（${rules} 条规则，${Object.keys(count).length} 条声明）`)
    }
  }

  const onClearElement = () => {
    const sel = editor?.getSelected()
    if (!sel) return
    sel.setStyle({} as never)
    setText('')
    Message.success('已清空自定义样式（保留组件默认）')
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
        <div className="css-input__actions">
          {mode === 'element' && hasSelection && (
            <Button size="mini" onClick={onClearElement}>
              清空
            </Button>
          )}
          <Button size="mini" type="primary" disabled={!ready} onClick={onApply}>
            应用
          </Button>
        </div>
      </div>
      <div className="css-input__target">
        {mode === 'element'
          ? hasSelection
            ? `正在编辑：${targetLabel}`
            : '未选中元素，请先在画布中选择一个组件'
          : `整页样式 · ${text ? text.split('\n').length : 0} 行`}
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
          ? '每行一条「属性: 值」，点击应用后写入选中元素；「清空」恢复默认样式'
          : '编辑整个页面的 <style> 内容，应用后整体替换'}
      </div>
    </div>
  )
}

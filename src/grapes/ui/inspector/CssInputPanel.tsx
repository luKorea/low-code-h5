import { useEffect, useMemo, useRef, useState } from 'react'
import type { Editor } from 'grapesjs'
import CodeMirror, { EditorView, type ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { css, cssCompletionSource } from '@codemirror/lang-css'
import { autocompletion } from '@codemirror/autocomplete'
import { Button, Input, Message, Select, Tag, Tooltip } from '@arco-design/web-react'
import {
  IconCode,
  IconCheck,
  IconEye,
  IconPlus,
  IconBrush,
  IconDelete,
} from '@arco-design/web-react/icon'
import { VisualStyleControls } from './VisualStyleControls'
import {
  countStylesheetStats,
  createCssCompletionSource,
  cssFromStyle,
  formatCssText,
  parseCssDeclarations,
} from './cssUtils'

type Props = {
  editor: Editor | null
  ready: boolean
}

type Mode = 'element' | 'page'

const STATE_OPTIONS = [
  { label: '默认（正常态）', value: '' },
  { label: ':hover（悬停态）', value: 'hover' },
  { label: ':active（按下态）', value: 'active' },
  { label: ':nth-of-type(2n)（偶数项）', value: 'nth-of-type(2n)' },
]

const QUICK_SNIPPETS: { label: string; title: string; styles: Record<string, string> }[] = [
  {
    label: '弹性横排',
    title: '设为水平弹性布局（display: flex; align-items: center）',
    styles: { display: 'flex', 'flex-direction': 'row', 'align-items': 'center', gap: '8px' },
  },
  {
    label: '弹性竖排',
    title: '设为垂直弹性布局（display: flex; flex-direction: column）',
    styles: { display: 'flex', 'flex-direction': 'column', gap: '8px' },
  },
  {
    label: '水平居中',
    title: '内容水平垂直居中（justify-content: center; align-items: center）',
    styles: { display: 'flex', 'justify-content': 'center', 'align-items': 'center' },
  },
  {
    label: '两端对齐',
    title: '主轴两端分布（justify-content: space-between）',
    styles: { display: 'flex', 'justify-content': 'space-between', 'align-items': 'center' },
  },
  {
    label: '撑满宽度',
    title: '宽度 100% 块级展示',
    styles: { display: 'block', width: '100%', 'box-sizing': 'border-box' },
  },
  {
    label: '卡片圆角',
    title: '添加圆角与轻微阴影',
    styles: { 'border-radius': '12px', overflow: 'hidden', 'box-shadow': '0 2px 8px rgba(0,0,0,0.06)' },
  },
]

/**
 * 仅读取选中组件已显式设置的内联样式。
 * 严禁回退读取 getComputedStyle，避免用户删除了样式或清空时浏览器默认样式又被反向注入。
 */
function readElementStyle(editor: Editor | null): Record<string, string> {
  const sel = editor?.getSelected()
  if (!sel) return {}
  const own = (sel.getStyle() || {}) as Record<string, string>
  return own
}

/**
 * 专业 CSS 编辑器面板（基于 CodeMirror 6）：
 * - 解决“删除样式后点击应用又回显”的核心 Bug：彻底使用 sel.setStyle 完全覆盖，删掉的样式真实移除
 * - 单行头部严丝合缝排版：分段切换 + 格式化 + 应用在 320px 栏内两端从容对齐，彻底告别裁断与滚动条
 * - CodeMirror 6 开启 EditorView.lineWrapping，长代码与占位符自动折行
 */
export function CssInputPanel({ editor, ready }: Props) {
  const [mode, setMode] = useState<Mode>('element')
  const [text, setText] = useState('')
  const [targetLabel, setTargetLabel] = useState('')
  const [classes, setClasses] = useState<string[]>([])
  const [newClass, setNewClass] = useState('')
  const [addingClass, setAddingClass] = useState(false)
  const [pseudoState, setPseudoState] = useState('')
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.studioTheme === 'dark',
  )

  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return
    const syncTheme = () => {
      setIsDark(document.documentElement.dataset.studioTheme === 'dark')
    }
    syncTheme()
    const mo = new MutationObserver(syncTheme)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-studio-theme'],
    })
    return () => mo.disconnect()
  }, [])

  const cmRef = useRef<ReactCodeMirrorRef | null>(null)
  const isFocusedRef = useRef(false)
  const applyingRef = useRef(false)

  const syncFromEditor = (forceFormatPage = false) => {
    if (!editor || !ready) return
    if (applyingRef.current) return
    if (isFocusedRef.current && !forceFormatPage) return

    const sel = editor.getSelected()
    if (sel) {
      const clsList = (sel.getClasses?.() || []).map((c: unknown) => String(c)).filter(Boolean)
      setClasses(clsList)
    } else {
      setClasses([])
    }
    try {
      setPseudoState(String(editor.SelectorManager?.getState?.() || ''))
    } catch {
      setPseudoState('')
    }

    if (mode === 'element') {
      if (sel) {
        const name = String(sel.get('name') || sel.get('tagName') || '选中元素')
        setTargetLabel(name)
        const styleObj = readElementStyle(editor)
        setText(cssFromStyle(styleObj))
      } else {
        setTargetLabel('')
        setText('')
      }
    } else {
      setTargetLabel('整页样式表')
      const rawCss = editor.getCss() || ''
      setText(formatCssText(rawCss, 'page'))
    }
  }

  useEffect(() => {
    if (!editor || !ready) return
    const sync = () => syncFromEditor(false)
    syncFromEditor(true)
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
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, ready, mode])

  const onStateChange = (val: string) => {
    const next = String(val || '')
    setPseudoState(next)
    try {
      editor?.SelectorManager?.setState?.(next)
    } catch {
      /* ignore */
    }
  }

  const handleAddClass = () => {
    const cls = newClass.trim().replace(/^\.+/, '')
    setNewClass('')
    setAddingClass(false)
    if (!cls || !editor) return
    const sel = editor.getSelected()
    if (!sel) {
      Message.warning('请先在画布中选择一个组件')
      return
    }
    sel.addClass(cls)
    setClasses((sel.getClasses?.() || []).map(String))
  }

  const handleRemoveClass = (cls: string) => {
    const sel = editor?.getSelected()
    if (!sel) return
    sel.removeClass(cls)
    setClasses((sel.getClasses?.() || []).map(String))
  }

  const handleQuickSnippet = (styles: Record<string, string>) => {
    if (!editor) return
    const sel = editor.getSelected()
    if (!sel) {
      Message.warning('请先在画布中选择一个组件')
      return
    }
    applyingRef.current = true
    try {
      const current = parseCssDeclarations(text)
      const merged = { ...current, ...styles }
      const nextCss = cssFromStyle(merged)
      setMode('element')
      setText(nextCss)
      sel.setStyle(merged as never)
      Message.success('已填入并应用布局样式')
    } finally {
      window.setTimeout(() => {
        applyingRef.current = false
      }, 100)
    }
  }

  const onFormat = () => {
    const formatted = formatCssText(text, mode)
    setText(formatted)
    Message.success('CSS 已格式化')
  }

  const onClearElement = () => {
    const sel = editor?.getSelected()
    if (!sel) return
    sel.setStyle({} as never)
    setText('')
    Message.success('已清空自定义样式（恢复组件默认）')
  }

  const onApply = () => {
    if (!editor) return
    applyingRef.current = true
    try {
      if (mode === 'element') {
        const sel = editor.getSelected()
        if (!sel) {
          Message.warning('请先在画布中选择一个元素')
          return
        }
        const parsed = parseCssDeclarations(text)
        const count = Object.keys(parsed).length
        sel.setStyle(parsed as never)
        if (count === 0) {
          setText('')
          Message.success('已清空自定义样式（恢复组件默认）')
        } else {
          const formatted = cssFromStyle(parsed)
          setText(formatted)
          Message.success(`已应用 ${count} 条样式`)
        }
      } else {
        const trimmed = text.trim()
        const formatted = trimmed ? formatCssText(trimmed, 'page') : ''
        setText(formatted)
        const { rules, declarations } = countStylesheetStats(formatted)
        editor.setStyle(formatted)
        Message.success(`已应用整页样式（${rules} 条规则，${declarations} 条声明）`)
      }
    } finally {
      window.setTimeout(() => {
        applyingRef.current = false
      }, 150)
    }
  }

  const extensions = useMemo(() => {
    return [
      css(),
      EditorView.lineWrapping,
      autocompletion({
        override: [createCssCompletionSource(mode, cssCompletionSource)],
        activateOnTyping: true,
        maxRenderedOptions: 30,
        defaultKeymap: true,
      }),
    ]
  }, [mode])
  const hasSelection = !!editor?.getSelected()

  return (
    <div className="css-studio-root">
      {/* 1. 类名与状态卡片 */}
      <div className="css-studio-card">
        <div className="css-studio-card__header">
          <span className="css-studio-card__title">类名与状态</span>
          {hasSelection && targetLabel ? (
            <span className="css-studio-target-tag">{targetLabel}</span>
          ) : (
            <span className="css-studio-target-muted">未选中组件</span>
          )}
        </div>

        <div className="css-studio-tag-list">
          {classes.map((cls) => (
            <Tag
              key={cls}
              className="css-studio-class-tag"
              closable
              onClose={() => handleRemoveClass(cls)}
            >
              .{cls}
            </Tag>
          ))}
          {addingClass ? (
            <Input
              size="mini"
              autoFocus
              style={{ width: 110 }}
              placeholder="类名回车添加"
              value={newClass}
              onChange={setNewClass}
              onPressEnter={handleAddClass}
              onBlur={handleAddClass}
            />
          ) : (
            <Button
              size="mini"
              type="dashed"
              icon={<IconPlus />}
              disabled={!hasSelection}
              className="css-studio-add-tag-btn"
              onClick={() => setAddingClass(true)}
            >
              添加类名
            </Button>
          )}
        </div>

        <div className="css-studio-state-row">
          <span className="css-studio-state-label">伪类状态</span>
          <Select
            size="mini"
            value={pseudoState}
            options={STATE_OPTIONS}
            onChange={(v) => onStateChange(String(v ?? ''))}
            style={{ flex: 1 }}
            getPopupContainer={() => document.body}
          />
        </div>
      </div>

      {/* 2. 快捷布局预设卡片 */}
      <div className="css-studio-card">
        <div className="css-studio-card__header">
          <span className="css-studio-card__title">快捷布局</span>
          <span className="css-studio-card__sub">点击填入并生效</span>
        </div>
        <div className="css-studio-presets-grid">
          {QUICK_SNIPPETS.map((item) => (
            <Tooltip key={item.label} content={item.title} mini>
              <span className="css-studio-preset-cell">
                <button
                  type="button"
                  className="css-studio-preset-chip"
                  disabled={!hasSelection}
                  onClick={() => handleQuickSnippet(item.styles)}
                >
                  {item.label}
                </button>
              </span>
            </Tooltip>
          ))}
        </div>
      </div>

      {/* 2.5 零代码可视化样式微调面板（内外边距 / 圆角 / 渐变 / 阴影 / 字重对齐） */}
      <VisualStyleControls editor={editor} ready={ready} />

      {/* 3. 专业 CodeMirror 6 CSS 编辑器卡片 */}
      <div className="css-studio-card css-studio-card--editor">
        {/* 第一行：模式切换胶囊 + 应用主按钮，两端对齐分布，留白充裕绝对不溢出 */}
        <div className="css-studio-editor-head">
          <div className="css-input__segmented" role="tablist" aria-label="编辑模式">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'element'}
              className={`css-input__seg-btn${mode === 'element' ? ' is-active' : ''}`}
              onClick={() => setMode('element')}
            >
              <IconEye className="css-input__seg-icon" />
              <span>选中元素</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'page'}
              className={`css-input__seg-btn${mode === 'page' ? ' is-active' : ''}`}
              onClick={() => setMode('page')}
            >
              <IconCode className="css-input__seg-icon" />
              <span>整页样式</span>
            </button>
          </div>

          <Button
            size="mini"
            type="primary"
            className="css-studio-apply-btn"
            disabled={!ready || (mode === 'element' && !hasSelection)}
            icon={<IconCheck />}
            onClick={onApply}
          >
            应用
          </Button>
        </div>

        {/* 第二行：左侧目标提示与统计，右侧格式化与清空辅助操作 */}
        <div className="css-studio-editor-subbar">
          <div className="css-studio-editor-target">
            {mode === 'element' ? (
              hasSelection && targetLabel ? (
                <span className="css-studio-target-label" title={targetLabel}>
                  编辑：<strong>{targetLabel}</strong>
                </span>
              ) : (
                <span className="css-studio-target-muted">未在画布中选中组件</span>
              )
            ) : (
              <span className="css-studio-target-label">
                整页全局样式 · {text ? text.split('\n').length : 0} 行
              </span>
            )}
          </div>

          <div className="css-studio-editor-tools">
            <Tooltip content="自动格式化并缩进 CSS" mini>
              <Button
                size="mini"
                type="secondary"
                className="css-studio-tool-btn"
                icon={<IconBrush />}
                disabled={!text.trim()}
                onClick={onFormat}
              >
                格式化
              </Button>
            </Tooltip>
            {mode === 'element' && hasSelection && (
              <Tooltip content="清空选中元素的自定义样式（恢复默认）" mini>
                <Button
                  size="mini"
                  type="secondary"
                  status="danger"
                  className="css-studio-tool-btn css-studio-tool-btn--danger"
                  icon={<IconDelete />}
                  onClick={onClearElement}
                >
                  清空
                </Button>
              </Tooltip>
            )}
          </div>
        </div>

        {/* 代码编辑区 */}
        <div
          className="css-codemirror-wrap"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault()
              onApply()
            }
          }}
        >
          <CodeMirror
            ref={cmRef}
            value={text}
            height="180px"
            theme={isDark ? 'dark' : 'light'}
            extensions={extensions}
            editable={mode === 'page' || hasSelection}
            placeholder={
              mode === 'element'
                ? hasSelection
                  ? '在此输入 CSS，删除某行点击「应用」即可移除该样式\n例如：\ndisplay: flex;\ncolor: #165DFF;'
                  : '请先在画布中点击选中一个组件'
                : '输入整页全局 CSS 规则，支持多行格式化与代码补全'
            }
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightSpecialChars: true,
              history: true,
              foldGutter: false,
              drawSelection: true,
              dropCursor: true,
              allowMultipleSelections: false,
              indentOnInput: true,
              syntaxHighlighting: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: false,
              rectangularSelection: false,
              crosshairCursor: false,
              highlightActiveLine: true,
              highlightSelectionMatches: true,
              closeBracketsKeymap: true,
              defaultKeymap: true,
              searchKeymap: true,
              historyKeymap: true,
              foldKeymap: false,
              completionKeymap: true,
              lintKeymap: false,
            }}
            onChange={(val) => setText(val)}
            onFocus={() => {
              isFocusedRef.current = true
            }}
            onBlur={() => {
              isFocusedRef.current = false
            }}
          />
        </div>

        <div className="css-studio-editor-footer">
          <span className="css-studio-tip">
            支持 CSS 语法高亮与智能提示补全，按 <code>Cmd/Ctrl+Enter</code> 立即应用
          </span>
        </div>
      </div>
    </div>
  )
}

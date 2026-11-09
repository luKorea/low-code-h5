import { useEffect, useReducer, type ReactNode } from 'react'
import type { Editor } from 'grapesjs'
import { Tooltip } from '@arco-design/web-react'

type Props = {
  editor: Editor | null
  ready: boolean
}

type Opt = { value: string; label: string; icon: ReactNode }

function Ico({ children }: { children: ReactNode }) {
  return (
    <svg className="flex-tools__svg" viewBox="0 0 16 16" width="14" height="14" aria-hidden>
      {children}
    </svg>
  )
}

const DISPLAY: Opt[] = [
  {
    value: 'block',
    label: '块级',
    icon: (
      <Ico>
        <rect x="3" y="3" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </Ico>
    ),
  },
  {
    value: 'flex',
    label: '弹性',
    icon: (
      <Ico>
        <rect x="2" y="4" width="4" height="8" rx="0.5" fill="currentColor" opacity="0.85" />
        <rect x="7" y="4" width="4" height="8" rx="0.5" fill="currentColor" opacity="0.55" />
        <rect x="12" y="4" width="2" height="8" rx="0.5" fill="currentColor" opacity="0.35" />
      </Ico>
    ),
  },
  {
    value: 'inline-flex',
    label: '行内弹性',
    icon: (
      <Ico>
        <rect x="1" y="5" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.35" />
        <rect x="5" y="5" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.85" />
        <rect x="9" y="5" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.55" />
        <rect x="13" y="5" width="2" height="6" rx="0.5" fill="currentColor" opacity="0.35" />
      </Ico>
    ),
  },
  {
    value: 'inline-block',
    label: '行内块',
    icon: (
      <Ico>
        <rect x="4" y="4" width="8" height="8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 1.5" />
      </Ico>
    ),
  },
  {
    value: 'none',
    label: '隐藏',
    icon: (
      <Ico>
        <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 12 L12 4" stroke="currentColor" strokeWidth="1.5" />
      </Ico>
    ),
  },
]

const DIRECTION: Opt[] = [
  {
    value: 'row',
    label: '水平',
    icon: (
      <Ico>
        <path d="M2 8h10M9 5l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </Ico>
    ),
  },
  {
    value: 'row-reverse',
    label: '逆水平',
    icon: (
      <Ico>
        <path d="M14 8H4M7 5L4 8l3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </Ico>
    ),
  },
  {
    value: 'column',
    label: '垂直',
    icon: (
      <Ico>
        <path d="M8 2v10M5 9l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </Ico>
    ),
  },
  {
    value: 'column-reverse',
    label: '逆垂直',
    icon: (
      <Ico>
        <path d="M8 14V4M5 7l3-3 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </Ico>
    ),
  },
]

const JUSTIFY: Opt[] = [
  {
    value: 'flex-start',
    label: '起点',
    icon: (
      <Ico>
        <path d="M2 3v10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="4" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
        <rect x="8" y="5" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.45" />
      </Ico>
    ),
  },
  {
    value: 'center',
    label: '居中',
    icon: (
      <Ico>
        <path d="M8 3v10" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
        <rect x="3" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
        <rect x="10" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'flex-end',
    label: '终点',
    icon: (
      <Ico>
        <path d="M14 3v10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="5" y="5" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.45" />
        <rect x="9" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'space-between',
    label: '两端',
    icon: (
      <Ico>
        <rect x="2" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
        <rect x="11" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'space-around',
    label: '环绕',
    icon: (
      <Ico>
        <rect x="3" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
        <rect x="10" y="5" width="3" height="6" rx="0.5" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'space-evenly',
    label: '均分',
    icon: (
      <Ico>
        <rect x="2" y="5" width="2.5" height="6" rx="0.5" fill="currentColor" />
        <rect x="6.75" y="5" width="2.5" height="6" rx="0.5" fill="currentColor" />
        <rect x="11.5" y="5" width="2.5" height="6" rx="0.5" fill="currentColor" />
      </Ico>
    ),
  },
]

const ALIGN: Opt[] = [
  {
    value: 'stretch',
    label: '拉伸',
    icon: (
      <Ico>
        <path d="M3 3h10M3 13h10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="5" y="5" width="2.5" height="6" rx="0.4" fill="currentColor" />
        <rect x="9" y="5" width="2.5" height="6" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'flex-start',
    label: '起点',
    icon: (
      <Ico>
        <path d="M3 3h10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="5" y="4.5" width="2.5" height="4" rx="0.4" fill="currentColor" />
        <rect x="9" y="4.5" width="2.5" height="5" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'center',
    label: '居中',
    icon: (
      <Ico>
        <path d="M3 8h10" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
        <rect x="5" y="5" width="2.5" height="6" rx="0.4" fill="currentColor" />
        <rect x="9" y="6" width="2.5" height="4" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'flex-end',
    label: '终点',
    icon: (
      <Ico>
        <path d="M3 13h10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="5" y="7" width="2.5" height="5" rx="0.4" fill="currentColor" />
        <rect x="9" y="8" width="2.5" height="4" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'baseline',
    label: '基线',
    icon: (
      <Ico>
        <path d="M2 11h12" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 11V6h2.5v5M9 11V4.5H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </Ico>
    ),
  },
]

const WRAP: Opt[] = [
  {
    value: 'nowrap',
    label: '不换行',
    icon: (
      <Ico>
        <rect x="2" y="6" width="3" height="4" rx="0.4" fill="currentColor" />
        <rect x="6.5" y="6" width="3" height="4" rx="0.4" fill="currentColor" />
        <rect x="11" y="6" width="3" height="4" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'wrap',
    label: '正换行',
    icon: (
      <Ico>
        <rect x="2" y="3" width="5" height="4" rx="0.4" fill="currentColor" />
        <rect x="9" y="3" width="5" height="4" rx="0.4" fill="currentColor" />
        <rect x="2" y="9" width="5" height="4" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
  {
    value: 'wrap-reverse',
    label: '逆换行',
    icon: (
      <Ico>
        <rect x="2" y="9" width="5" height="4" rx="0.4" fill="currentColor" />
        <rect x="9" y="9" width="5" height="4" rx="0.4" fill="currentColor" />
        <rect x="2" y="3" width="5" height="4" rx="0.4" fill="currentColor" />
      </Ico>
    ),
  },
]

type StyleModel = {
  getName?: () => string
  get?: (key: string) => unknown
  upValue?: (value: string) => void
  getProperties?: () => unknown
}

function eachModel(coll: unknown, visit: (item: StyleModel) => void) {
  if (!coll) return
  const eachFn = (coll as { each?: (fn: (item: StyleModel) => void) => void }).each
  if (typeof eachFn === 'function') {
    eachFn.call(coll, visit)
    return
  }
  if (Array.isArray(coll)) {
    coll.forEach((item) => visit(item as StyleModel))
    return
  }
  const models = (coll as { models?: StyleModel[] }).models
  if (Array.isArray(models)) models.forEach(visit)
}

/** 读画布上的计算样式，类规则和 inline 都能对上图标状态。 */
function readComputed(editor: Editor | null, prop: string): string {
  try {
    const el = editor?.getSelected()?.getEl()
    const view = el?.ownerDocument?.defaultView
    if (!el || !view) return ''
    const raw = view.getComputedStyle(el).getPropertyValue(prop).trim()
    if (prop === 'justify-content' && (raw === 'normal' || raw === 'start')) return 'flex-start'
    if (prop === 'justify-content' && raw === 'end') return 'flex-end'
    if (prop === 'align-items' && raw === 'normal') return 'stretch'
    if (raw === 'start') return 'flex-start'
    if (raw === 'end') return 'flex-end'
    return raw
  } catch {
    return ''
  }
}

/**
 * 走样式管理器写回当前选择器，避免另写一套 inline 把面板和画布拆开。
 * 找不到对应属性时再退回组件 inline。
 */
function applyStyle(editor: Editor | null, prop: string, value: string) {
  const selected = editor?.getSelected()
  if (!editor || !selected) return
  let applied = false
  const visit = (item: StyleModel) => {
    if (applied) return
    const name = item.getName?.() || String(item.get?.('property') || '')
    if (name === prop && item.upValue) {
      item.upValue(value)
      applied = true
      return
    }
    eachModel(item.get?.('properties') ?? item.getProperties?.(), visit)
  }
  eachModel(editor.StyleManager.getSectors(), (sector) => {
    eachModel(sector.getProperties?.() ?? sector.get?.('properties'), visit)
  })
  if (!applied) selected.addStyle({ [prop]: value })
}

function IconGroup({
  title,
  options,
  value,
  onChange,
  disabled,
}: {
  title: string
  options: Opt[]
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <div className="flex-tools__row">
      <div className="flex-tools__label">{title}</div>
      <div className="flex-tools__group" role="group" aria-label={title}>
        {options.map((o) => (
          <Tooltip
            key={o.value}
            content={o.label}
            position="top"
            mini
            triggerProps={{ popupAlign: { top: 4 } }}
          >
            <button
              type="button"
              className={`flex-tools__btn${value === o.value ? ' is-active' : ''}`}
              disabled={disabled}
              aria-label={o.label}
              aria-pressed={value === o.value}
              onClick={() => onChange(o.value)}
            >
              {o.icon}
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}

export function LayoutFlexTools({ editor, ready }: Props) {
  // 选中/样式变化时强制重渲染以刷新图标状态
  const [, bump] = useReducer((n: number) => n + 1, 0)
  const disabled = !ready || !editor?.getSelected()

  useEffect(() => {
    if (!editor) return
    editor.on('component:selected', bump)
    editor.on('component:deselected', bump)
    editor.on('component:styleUpdate', bump)
    editor.on('style:change', bump)
    return () => {
      editor.off('component:selected', bump)
      editor.off('component:deselected', bump)
      editor.off('component:styleUpdate', bump)
      editor.off('style:change', bump)
    }
  }, [editor])

  const display = readComputed(editor, 'display') || 'block'
  const direction = readComputed(editor, 'flex-direction') || 'row'
  const justify = readComputed(editor, 'justify-content') || 'flex-start'
  const align = readComputed(editor, 'align-items') || 'stretch'
  const wrap = readComputed(editor, 'flex-wrap') || 'nowrap'
  const isFlex = display === 'flex' || display === 'inline-flex'

  return (
    <div className="flex-tools">
      <div className="flex-tools__title">布局</div>
      <IconGroup title="布局模式" options={DISPLAY} value={display} disabled={disabled} onChange={(v) => applyStyle(editor, 'display', v)} />
      <IconGroup title="主轴方向" options={DIRECTION} value={direction} disabled={disabled || !isFlex} onChange={(v) => applyStyle(editor, 'flex-direction', v)} />
      <IconGroup title="主轴对齐" options={JUSTIFY} value={justify} disabled={disabled || !isFlex} onChange={(v) => applyStyle(editor, 'justify-content', v)} />
      <IconGroup title="辅轴对齐" options={ALIGN} value={align} disabled={disabled || !isFlex} onChange={(v) => applyStyle(editor, 'align-items', v)} />
      <IconGroup title="换行" options={WRAP} value={wrap} disabled={disabled || !isFlex} onChange={(v) => applyStyle(editor, 'flex-wrap', v)} />
    </div>
  )
}

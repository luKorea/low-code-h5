import { useEffect, useRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { Select } from '@arco-design/web-react'
import type { Editor } from 'grapesjs'

type Bridge = {
  select: HTMLSelectElement
  host: HTMLElement
  root: Root
  field: HTMLElement
  intField?: HTMLElement | null
  mo?: MutationObserver
  onNative?: () => void
  isUnit: boolean
}

type Props = {
  editor: Editor | null
  ready: boolean
}

const UNIT_VALUES = new Set([
  '',
  'px',
  '%',
  'em',
  'rem',
  'vh',
  'vw',
  'pt',
  'cm',
  'mm',
  'in',
  'ex',
  'ch',
  'vmin',
  'vmax',
  's',
  'ms',
  'deg',
  'rad',
  'turn',
])

function isUnitSelect(sel: HTMLSelectElement): boolean {
  if (sel.classList.contains('gjs-input-unit')) return true
  if (sel.closest('.gjs-field-units')) return true
  const opts = [...sel.options].map((o) => o.value)
  return opts.length > 0 && opts.length <= 12 && opts.every((v) => UNIT_VALUES.has(v))
}

const OPTION_LABEL: Record<string, Record<string, string>> = {
  display: {
    block: '块级',
    flex: '弹性',
    'inline-flex': '行内弹性',
    'inline-block': '行内块',
    inline: '行内',
    none: '隐藏',
  },
  float: { none: '无', left: '左', right: '右' },
  position: { static: '静态', relative: '相对', absolute: '绝对', fixed: '固定' },
  'flex-direction': {
    row: '水平',
    'row-reverse': '逆水平',
    column: '垂直',
    'column-reverse': '逆垂直',
  },
  'flex-wrap': { nowrap: '不换行', wrap: '换行', 'wrap-reverse': '逆换行' },
  'justify-content': {
    'flex-start': '起点',
    'flex-end': '终点',
    center: '居中',
    'space-between': '两端',
    'space-around': '环绕',
    'space-evenly': '均分',
  },
  'align-items': {
    stretch: '拉伸',
    'flex-start': '起点',
    center: '居中',
    'flex-end': '终点',
    baseline: '基线',
  },
  'align-content': {
    stretch: '拉伸',
    'flex-start': '起点',
    center: '居中',
    'flex-end': '终点',
    'space-between': '两端',
    'space-around': '环绕',
    'space-evenly': '均分',
  },
  'align-self': {
    auto: '自动',
    stretch: '拉伸',
    'flex-start': '起点',
    center: '居中',
    'flex-end': '终点',
    baseline: '基线',
  },
  'text-align': { left: '左', center: '居中', right: '右', justify: '两端' },
}

function propertyId(el: Element | null): string {
  const prop = el?.closest('.gjs-sm-property')
  const matched = prop?.className.match(/gjs-sm-property__([a-z0-9-]+)/)
  return matched?.[1] ?? ''
}

function optionLabel(sel: Element, value: string, raw: string): string {
  return OPTION_LABEL[propertyId(sel)]?.[value] || raw
}

function readOptions(sel: HTMLSelectElement) {
  return [...sel.options].map((o) => {
    const raw = (o.textContent || o.value || '—').trim() || '—'
    return {
      value: o.value,
      label: optionLabel(sel, o.value, raw),
      disabled: o.disabled,
    }
  })
}

/** Grapes radio chips keep the CSS keyword. Show the same Chinese labels as the selects. */
function translateRadios(panel: ParentNode) {
  panel.querySelectorAll('.gjs-radio-item').forEach((item) => {
    if (item.closest('.is-hidden-mount')) return
    const input = item.querySelector('input')
    const label = item.querySelector('.gjs-radio-item-label')
    if (!input || !label) return
    const zh = optionLabel(item, input.value, '')
    if (!zh || label.textContent?.trim() === zh) return
    label.textContent = zh
  })
}

type SmProp = {
  getName?: () => string
  id?: string
  get?: (k: string) => string
  upValue?: (v: string) => void
  setValue?: (v: string) => void
}

function asModels<T>(coll: unknown): T[] {
  if (!coll) return []
  if (Array.isArray(coll)) return coll as T[]
  const models = (coll as { models?: T[] }).models
  if (Array.isArray(models)) return models
  try {
    return [...(coll as Iterable<T>)]
  } catch {
    return []
  }
}

function upStyleProperty(editor: Editor | null, sel: HTMLSelectElement, value: string) {
  if (!editor) return false
  const propEl = sel.closest('.gjs-sm-property') as HTMLElement | null
  const m = propEl?.className.match(/gjs-sm-property__([\w-]+)/)
  const name = m?.[1]
  if (!name) return false
  try {
    const sectors = asModels<{ getProperties: () => unknown }>(editor.StyleManager.getSectors())
    for (const sector of sectors) {
      const props = asModels<SmProp>(sector.getProperties?.())
      for (const p of props) {
        const pname = p.getName?.() || p.get?.('property') || p.id
        if (pname === name) {
          if (typeof p.upValue === 'function') {
            p.upValue(value)
            return true
          }
          if (typeof p.setValue === 'function') {
            p.setValue(value)
            return true
          }
        }
      }
    }
  } catch {
    /* 属性模型未就绪时交给原生 change 事件兜底 */
  }
  return false
}

function applySelectValue(editor: Editor | null, sel: HTMLSelectElement, value: string, isUnit: boolean) {
  if (sel.value !== value) sel.value = value

  if (sel.id === 'gjs-clm-states') {
    try {
      editor?.SelectorManager?.setState?.(value)
    } catch {
      /* 状态切换失败不影响下拉框本身 */
    }
    sel.dispatchEvent(new Event('change', { bubbles: true }))
    return
  }

  if (isUnit) {
    // Unit selects: Grapes listens to change on the unit <select>
    sel.dispatchEvent(new Event('input', { bubbles: true }))
    sel.dispatchEvent(new Event('change', { bubbles: true }))
    return
  }

  const applied = upStyleProperty(editor, sel, value)
  if (!applied) {
    sel.dispatchEvent(new Event('input', { bubbles: true }))
    sel.dispatchEvent(new Event('change', { bubbles: true }))
  }
}

function ensureSelectorChrome() {
  const root = document.querySelector('.gjs-mount--selectors .gjs-clm-tags')
  if (!root) return

  root.classList.add('gjs-arco-clm')

  const statusC = document.getElementById('gjs-clm-status-c')
  if (statusC && !statusC.querySelector('.gjs-arco-state-label')) {
    const lab = document.createElement('div')
    lab.className = 'gjs-arco-state-label'
    lab.textContent = '状态'
    statusC.insertBefore(lab, statusC.firstChild)
  }

  const label = document.getElementById('gjs-clm-label')
  if (label) {
    if (label.textContent !== '类名') label.textContent = '类名'
    label.classList.add('gjs-arco-class-label')
  }

  // Caption before tag chips (类名 first visually)
  if (!root.querySelector('.gjs-arco-tags-caption')) {
    const chips = root.querySelector('#gjs-clm-tags-field, .gjs-clm-sels') as HTMLElement | null
    const caption = document.createElement('div')
    caption.className = 'gjs-arco-tags-caption'
    caption.textContent = '类名'
    if (chips) {
      chips.parentElement?.insertBefore(caption, chips)
    } else {
      const header = root.querySelector('.gjs-clm-header')
      header?.insertAdjacentElement('afterend', caption)
    }
  }

  // DOM order: class caption + tags first, then status header (CSS order also set)
  const header = root.querySelector('.gjs-clm-header') as HTMLElement | null
  if (header && header.parentElement === root && header.nextElementSibling) {
    root.appendChild(header)
  }
}

function detachBridge(b: Bridge, bridged: WeakSet<HTMLSelectElement>) {
  try {
    b.mo?.disconnect()
    if (b.onNative) b.select.removeEventListener('change', b.onNative)
    b.root.unmount()
    b.host.remove()
    b.select.classList.remove('gjs-arco-select-native')
    b.select.removeAttribute('aria-hidden')
    b.select.tabIndex = 0
    b.field.classList.remove('gjs-arco-select-field')
    b.field.classList.remove('gjs-arco-select-field--unit')
    b.intField?.classList.remove('gjs-arco-has-unit')
  } catch {
    /* 清理时元素可能已被 Grapes 移除，忽略 */
  }
  bridged.delete(b.select)
}

function createBridge(
  sel: HTMLSelectElement,
  editor: Editor | null,
  bridged: WeakSet<HTMLSelectElement>,
): Bridge | null {
  // 跳过已隐藏的挂载点（如隐藏的 StyleManager），避免无意义的 React Root 创建
  if (bridged.has(sel) || !sel.isConnected || sel.closest('.is-hidden-mount')) return null
  const unit = isUnitSelect(sel)
  // Unit selects live under .gjs-field-units — never tag the whole integer field
  // (that zeroed its border and forced width:56px on the number+unit row).
  const unitsEl = sel.closest('.gjs-field-units') as HTMLElement | null
  const field = unit
    ? unitsEl || (sel.parentElement as HTMLElement | null)
    : (sel.closest('.gjs-field') as HTMLElement | null) ||
      (sel.parentElement as HTMLElement | null)
  if (!field) return null

  field.classList.add('gjs-arco-select-field')
  if (unit) field.classList.add('gjs-arco-select-field--unit')
  sel.classList.add('gjs-arco-select-native')
  sel.setAttribute('aria-hidden', 'true')
  sel.tabIndex = -1

  field.querySelectorAll('.gjs-sel-arrow').forEach((el) => {
    ;(el as HTMLElement).style.display = 'none'
  })

  let intField: HTMLElement | null = null
  if (unit) {
    intField = sel.closest('.gjs-field') as HTMLElement | null
    intField?.classList.add('gjs-arco-has-unit')
    intField?.querySelectorAll('.gjs-field-arrows').forEach((el) => {
      ;(el as HTMLElement).style.display = 'none'
    })
  }

  const host = document.createElement('div')
  host.className = unit ? 'gjs-arco-select-host gjs-arco-select-host--unit' : 'gjs-arco-select-host'
  const holder = sel.parentElement
  if (holder && holder !== field) holder.insertAdjacentElement('afterend', host)
  else field.appendChild(host)

  const root = createRoot(host)
  const bridge: Bridge = { select: sel, host, root, field, intField, isUnit: unit }

  const rollback = () => {
    bridge.mo?.disconnect()
    if (bridge.onNative) sel.removeEventListener('change', bridge.onNative)
    try {
      root.unmount()
    } catch {
      // render 抛错时 root 可能还没挂上
    }
    host.remove()
    sel.classList.remove('gjs-arco-select-native')
    sel.removeAttribute('aria-hidden')
    sel.tabIndex = 0
    field.classList.remove('gjs-arco-select-field', 'gjs-arco-select-field--unit')
    intField?.classList.remove('gjs-arco-has-unit')
    bridged.delete(sel)
  }

  try {
    const paint = () => {
      if (!sel.isConnected) return
      const options = readOptions(sel)
      const value = sel.value
      const isStates = sel.id === 'gjs-clm-states'
      root.render(
        <Select
          size="mini"
          allowClear={isStates}
          placeholder={isStates ? '默认' : unit ? '-' : undefined}
          value={value === '' && (isStates || unit) ? undefined : value}
          options={options
            .filter((o) => !(isStates && o.value === '') && !(unit && o.value === '' && o.label === '-'))
            .map((o) => ({
              value: o.value === '' && unit ? '__none__' : o.value,
              label: o.label,
              disabled: o.disabled,
            }))}
          onChange={(v) => {
            let next = v == null ? '' : String(v)
            if (next === '__none__') next = ''
            applySelectValue(editor, sel, next, unit)
            paint()
          }}
          getPopupContainer={() => document.body}
          triggerProps={{
            autoAlignPopupWidth: false,
            autoAlignPopupMinWidth: true,
            style: { zIndex: 10050 },
          }}
          style={{ width: '100%' }}
          dropdownMenuStyle={{ maxHeight: 260 }}
          className={unit ? 'gjs-arco-select gjs-arco-select--unit' : 'gjs-arco-select'}
          arrowIcon={unit ? <span className="gjs-arco-unit-chevron" aria-hidden /> : undefined}
        />,
      )
    }

    paint()
    const onNative = () => paint()
    sel.addEventListener('change', onNative)
    bridge.onNative = onNative
    const mo = new MutationObserver(() => paint())
    mo.observe(sel, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['value', 'disabled'],
    })
    bridge.mo = mo
    bridged.add(sel)
    return bridge
  } catch {
    rollback()
    return null
  }
}

/**
 * Replace Grapes native &lt;select&gt; in Style / Selector / Trait panels with Arco Select.
 * Also covers unit selects (px/%/…) with a compact Arco Select.
 */
export function ArcoSelectBridge({ editor, ready }: Props) {
  const bridgesRef = useRef<Map<HTMLSelectElement, Bridge>>(new Map())
  const bridgedRef = useRef<WeakSet<HTMLSelectElement>>(new WeakSet())

  useEffect(() => {
    if (!ready) return
    const bridged = bridgedRef.current
    const bridges = bridgesRef.current

    const prune = () => {
      for (const [sel, b] of [...bridges.entries()]) {
        if (!sel.isConnected) {
          detachBridge(b, bridged)
          bridges.delete(sel)
        }
      }
    }

    const scan = () => {
      prune()
      ensureSelectorChrome()
      const panel = document.querySelector('.editor-right')
      if (!panel) return
      translateRadios(panel)
      const selects = [...panel.querySelectorAll('select')] as HTMLSelectElement[]
      for (const sel of selects) {
        if (bridges.has(sel) || sel.closest('.is-hidden-mount')) continue
        const b = createBridge(sel, editor, bridged)
        if (b) bridges.set(sel, b)
      }
    }

    // 面板里任何子节点变化（如输入样式值）都会触发 MutationObserver，
    // 用 120ms 防抖合并扫描，避免每个按键都全量 querySelectorAll 一遍。
    let debounce = 0
    const schedule = () => {
      window.clearTimeout(debounce)
      debounce = window.setTimeout(scan, 120)
    }

    scan()
    const timers = [50, 250, 900].map((ms) => window.setTimeout(scan, ms))

    const mo = new MutationObserver(schedule)
    const panel = document.querySelector('.editor-right')
    if (panel) mo.observe(panel, { childList: true, subtree: true })

    return () => {
      window.clearTimeout(debounce)
      timers.forEach((t) => window.clearTimeout(t))
      mo.disconnect()
      for (const [sel, b] of [...bridges.entries()]) {
        detachBridge(b, bridged)
        bridges.delete(sel)
      }
    }
  }, [editor, ready])

  return null
}

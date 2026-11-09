import type { Editor } from 'grapesjs'
import { SECTOR_ZH, STYLE_PROP_ZH, ZH_SELECTOR_MANAGER, ZH_STYLE_MANAGER } from './zh'

type SectorLike = {
  getId?: () => string
  getName?: () => string
  get?: (k: string) => string
  set?: (k: string, v: unknown) => void
  setName?: (v: string) => void
  getProperties?: () => unknown
}

type PropLike = {
  getId?: () => string
  getName?: () => string
  get?: (k: string) => string
  set: (k: string, v: unknown) => void
}

function asPropList(raw: unknown): PropLike[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as PropLike[]
  const coll = raw as { models?: unknown[]; each?: (fn: (p: unknown) => void) => void }
  if (Array.isArray(coll.models)) return coll.models as PropLike[]
  if (typeof coll.each === 'function') {
    const out: PropLike[] = []
    coll.each((p) => out.push(p as PropLike))
    return out
  }
  try {
    return [...(raw as Iterable<PropLike>)]
  } catch {
    return []
  }
}

function renameSectors(editor: Editor) {
  editor.StyleManager.getSectors().each((s: SectorLike) => {
    const name = s.get?.('name') || ''
    const id = s.get?.('id') || s.getId?.() || ''
    const zhName = SECTOR_ZH[name] || SECTOR_ZH[id]
    if (zhName) {
      try {
        s.set?.('name', zhName)
      } catch {
        /* sector 模型可能未就绪，跳过该次重命名 */
      }
    }
  })
}

function renameProperties(editor: Editor) {
  const visit = (p: PropLike) => {
    const id = p.getId?.() || p.get?.('property') || p.getName?.() || ''
    const prop = p.get?.('property') || ''
    const zh = STYLE_PROP_ZH[id] || STYLE_PROP_ZH[prop]
    if (zh) {
      try {
        p.set('name', zh)
      } catch {
        /* property 模型可能未就绪，跳过该次重命名 */
      }
    }
    const nested = p.get?.('properties')
    for (const child of asPropList(nested)) visit(child)
  }
  const sectors = editor.StyleManager.getSectors()
  const walkSectors = () => {
    if (typeof (sectors as { each?: (fn: (s: unknown) => void) => void }).each === 'function') {
      ;(sectors as { each: (fn: (s: unknown) => void) => void }).each((s) => {
        for (const p of asPropList((s as { getProperties?: () => unknown }).getProperties?.())) {
          visit(p)
        }
      })
      return
    }
    for (const s of asPropList(sectors)) {
      for (const p of asPropList((s as { getProperties?: () => unknown }).getProperties?.())) {
        visit(p)
      }
    }
  }
  walkSectors()
}

function applySectorZh(editor: Editor) {
  renameSectors(editor)
  renameProperties(editor)
  editor.StyleManager.getSectors().each((s: SectorLike) => {
    const zhName = s.getId ? SECTOR_ZH[s.getId()] : ''
    if (zhName && s.getName && s.getName() !== zhName) {
      try {
        s.setName?.(zhName)
      } catch {
        /* 某些 sector 名称不可写，忽略 */
      }
    }
  })
}

/**
 * 固定 zh locale 并补一层运行时文案（覆盖 select 状态、样式属性中文名），
 * 然后按共享映射把 sector / property 名称重写为中文。
 */
export function installZhI18n(editor: Editor) {
  try {
    editor.I18n.setLocale('zh')
    editor.I18n.addMessages({
      zh: {
        selectorManager: ZH_SELECTOR_MANAGER,
        styleManager: ZH_STYLE_MANAGER,
      },
      en: {
        selectorManager: {
          label: '类名',
          selected: '已选',
          emptyState: '- 状态 -',
        },
        styleManager: {
          sectors: {
            general: '间距',
            layout: '定位',
            typography: '字体',
            decorations: '边框',
            extra: '其他',
            flex: '弹性布局',
            dimension: '尺寸',
          },
        },
      },
    })
  } catch {
    /* 多语言注册失败不影响编辑 */
  }
  applySectorZh(editor)
  // Only 间距 starts open. The flex sector repeats 布局模式 and used to fill the pane.
  editor.StyleManager.getSectors().each((s: SectorLike, i: number) => {
    s.set?.('open', i === 0)
  })
}

export function applySectorZhOnAdd(editor: Editor) {
  editor.on('sector:add', () => applySectorZh(editor))
}

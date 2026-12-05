import { useEffect, useMemo, useReducer, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Input, Message, Tooltip } from '@arco-design/web-react'
import {
  IconArrowDown,
  IconArrowUp,
  IconCopy,
  IconDelete,
  IconDown,
  IconEye,
  IconEyeInvisible,
  IconRight,
  IconSearch,
} from '@arco-design/web-react/icon'

type Props = {
  editor: Editor | null
  ready: boolean
}

type LayerNode = {
  id: string
  name: string
  kindBadge: string
  depth: number
  selected: boolean
  hidden: boolean
  hasChildren: boolean
  comp: Component
  children: LayerNode[]
}

function resolveNodeName(comp: Component): string {
  const custom = String(comp.get('name') || '').trim()
  if (custom) return custom
  const type = String(comp.get('type') || '')
  if (type === 'wrapper') return '页面根节点'
  const tag = String(comp.get('tagName') || 'div').toLowerCase()
  const classes = comp.getClasses?.() || []
  if (classes.includes('h5-page')) return '页面主画布'
  return type && type !== 'default' ? type : `<${tag}>`
}

function resolveKindBadge(comp: Component): string {
  const type = String(comp.get('type') || '')
  const tag = String(comp.get('tagName') || '').toLowerCase()
  if (type === 'wrapper' || (comp.getClasses?.() || []).includes('h5-page')) return '页'
  if (type === 'image' || tag === 'img' || comp.getAttributes?.()?.['data-img-target'] === 'bg') return '图'
  if (type.includes('form') || type.includes('field') || tag === 'form') return '表'
  if (type === 'h5-button' || type === 'link' || tag === 'a' || tag === 'button') return '钮'
  if (type === 'text' || /^h[1-6]$/.test(tag) || tag === 'p') return '文'
  if (type.startsWith('chart-')) return '数'
  if (type.startsWith('h5-')) return '块'
  return '盒'
}

function isLayerVisibleInTree(comp: Component): boolean {
  const type = String(comp.get('type') || '')
  if (type === 'textnode' || type === 'comment') return false
  if (type === 'wrapper') return true
  if ((comp.getClasses?.() || []).includes('h5-page')) return true
  return comp.get('layerable') !== false
}

function buildTree(comp: Component, selectedId: string, depth = 0): LayerNode | null {
  if (!isLayerVisibleInTree(comp)) return null
  const rawChildren: Component[] = []
  comp.components?.().forEach?.((c: Component) => rawChildren.push(c))
  const children = rawChildren
    .map((c) => buildTree(c, selectedId, depth + 1))
    .filter((n): n is LayerNode => n !== null)

  const style = (comp.getStyle?.() || {}) as Record<string, string>
  const cid = comp.getId()
  return {
    id: cid,
    name: resolveNodeName(comp),
    kindBadge: resolveKindBadge(comp),
    depth,
    selected: cid === selectedId,
    hidden: style.display === 'none',
    hasChildren: children.length > 0,
    comp,
    children,
  }
}

export function LayerTreePanel({ editor, ready }: Props) {
  const [rev, bump] = useReducer((n: number) => n + 1, 0)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!editor || !ready) return
    const events = [
      'component:add',
      'component:remove',
      'component:update',
      'component:selected',
      'component:deselected',
      'component:styleUpdate',
      'storage:load',
      'load',
    ]
    events.forEach((ev) => editor.on(ev, bump))
    // 兼容首屏 60ms 异步恢复示例页快照后的二次同步
    const t1 = window.setTimeout(bump, 120)
    const t2 = window.setTimeout(bump, 400)
    return () => {
      events.forEach((ev) => editor.off(ev, bump))
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [editor, ready])

  const selectedId = editor?.getSelected()?.getId?.() || ''

  const flatRows = useMemo(() => {
    void rev
    if (!editor || !ready) return []
    const wrapper = editor.getWrapper()
    if (!wrapper) return []
    const root = buildTree(wrapper, selectedId, 0)
    if (!root) return []

    const q = query.trim().toLowerCase()
    const out: LayerNode[] = []
    const walk = (node: LayerNode) => {
      if (!q || node.name.toLowerCase().includes(q)) {
        out.push(node)
      }
      if (!q && collapsedIds.has(node.id)) return
      node.children.forEach(walk)
    }
    walk(root)
    return out
  }, [editor, ready, selectedId, collapsedIds, query, rev])

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSelect = (node: LayerNode) => {
    if (!editor) return
    editor.select(node.comp)
    node.comp.getEl?.()?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }

  const toggleHidden = (node: LayerNode, e: React.MouseEvent) => {
    e.stopPropagation()
    if (node.hidden) {
      node.comp.removeStyle('display')
    } else {
      node.comp.addStyle({ display: 'none' })
    }
    bump()
  }

  const moveStep = (node: LayerNode, delta: -1 | 1, e: React.MouseEvent) => {
    e.stopPropagation()
    const parent = node.comp.parent?.()
    if (!parent) return
    const siblings: Component[] = []
    parent.components().forEach((c: Component) => siblings.push(c))
    const idx = siblings.indexOf(node.comp)
    const targetIdx = idx + delta
    if (idx < 0 || targetIdx < 0 || targetIdx >= siblings.length) return
    node.comp.move(parent, { at: delta > 0 ? targetIdx + 1 : targetIdx })
    bump()
  }

  const handleClone = (node: LayerNode, e: React.MouseEvent) => {
    e.stopPropagation()
    const parent = node.comp.parent?.()
    if (!parent || !editor) return
    const siblings: Component[] = []
    parent.components().forEach((c: Component) => siblings.push(c))
    const idx = siblings.indexOf(node.comp)
    const cloned = node.comp.clone()
    parent.append(cloned, { at: idx >= 0 ? idx + 1 : undefined })
    editor.select(cloned)
    Message.success(`已克隆「${node.name}」`)
    bump()
  }

  const handleDelete = (node: LayerNode, e: React.MouseEvent) => {
    e.stopPropagation()
    const type = String(node.comp.get('type') || '')
    if (type === 'wrapper' || (node.comp.getClasses?.() || []).includes('h5-page')) {
      Message.warning('画布根容器不可删除')
      return
    }
    node.comp.remove()
    bump()
  }

  const commitRename = (node: LayerNode) => {
    const trimmed = draftName.trim()
    if (trimmed) {
      node.comp.set('name', trimmed)
    }
    setEditingId(null)
    bump()
  }

  return (
    <div className="layer-tree">
      <div className="layer-tree__search">
        <Input
          size="small"
          allowClear
          prefix={<IconSearch />}
          placeholder="筛选图层名称..."
          value={query}
          onChange={setQuery}
        />
      </div>

      <div className="layer-tree__list" role="tree" aria-label="页面组件图层树">
        {flatRows.map((node) => {
          const isRoot =
            node.depth === 0 || (node.comp.getClasses?.() || []).includes('h5-page')
          const isCollapsed = collapsedIds.has(node.id)

          return (
            <div
              key={node.id}
              role="treeitem"
              aria-selected={node.selected}
              className={`layer-tree__row${node.selected ? ' is-selected' : ''}${node.hidden ? ' is-hidden-node' : ''}`}
              style={{ paddingLeft: `${8 + node.depth * 14}px` }}
              onClick={() => handleSelect(node)}
              onDoubleClick={() => {
                setEditingId(node.id)
                setDraftName(node.name)
              }}
            >
              {node.hasChildren ? (
                <button
                  type="button"
                  className="layer-tree__caret"
                  aria-label={isCollapsed ? '展开子级' : '折叠子级'}
                  onClick={(e) => toggleCollapse(node.id, e)}
                >
                  {isCollapsed ? <IconRight /> : <IconDown />}
                </button>
              ) : (
                <span className="layer-tree__caret-spacer" />
              )}

              <span className="layer-tree__badge">{node.kindBadge}</span>

              {editingId === node.id ? (
                <input
                  type="text"
                  className="layer-tree__rename-input"
                  value={draftName}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={() => commitRename(node)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename(node)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                />
              ) : (
                <span className="layer-tree__name" title={`${node.name}（双击重命名）`}>
                  {node.name}
                </span>
              )}

              <div className="layer-tree__actions" onClick={(e) => e.stopPropagation()}>
                {!isRoot && (
                  <>
                    <Tooltip content="上移" mini>
                      <button
                        type="button"
                        className="layer-tree__act-btn"
                        aria-label="上移图层"
                        onClick={(e) => moveStep(node, -1, e)}
                      >
                        <IconArrowUp />
                      </button>
                    </Tooltip>
                    <Tooltip content="下移" mini>
                      <button
                        type="button"
                        className="layer-tree__act-btn"
                        aria-label="下移图层"
                        onClick={(e) => moveStep(node, 1, e)}
                      >
                        <IconArrowDown />
                      </button>
                    </Tooltip>
                    <Tooltip content="克隆" mini>
                      <button
                        type="button"
                        className="layer-tree__act-btn"
                        aria-label="克隆图层"
                        onClick={(e) => handleClone(node, e)}
                      >
                        <IconCopy />
                      </button>
                    </Tooltip>
                  </>
                )}
                <Tooltip content={node.hidden ? '显示组件' : '隐藏组件'} mini>
                  <button
                    type="button"
                    className="layer-tree__act-btn"
                    aria-label="切换可见性"
                    onClick={(e) => toggleHidden(node, e)}
                  >
                    {node.hidden ? <IconEyeInvisible /> : <IconEye />}
                  </button>
                </Tooltip>
                {!isRoot && (
                  <Tooltip content="删除" mini>
                    <button
                      type="button"
                      className="layer-tree__act-btn is-danger"
                      aria-label="删除图层"
                      onClick={(e) => handleDelete(node, e)}
                    >
                      <IconDelete />
                    </button>
                  </Tooltip>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

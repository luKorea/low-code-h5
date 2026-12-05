import { useEffect, useReducer, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Button, Input, Message } from '@arco-design/web-react'
import { IconDelete, IconPlus, IconStar } from '@arco-design/web-react/icon'
import {
  addSavedBlock,
  deleteSavedBlock,
  loadSavedBlocks,
  type SavedBlockRecord,
} from '@/grapes/persistence/savedBlocks'

type Props = {
  editor: Editor | null
  ready: boolean
  refreshKey?: number
}

const SELECTION_EVENTS = ['component:selected', 'component:deselected', 'load'] as const

function readSelectedBlockName(editor: Editor | null): string | null {
  const sel = editor?.getSelected()
  if (!sel) return null
  const type = String(sel.get('type') || '')
  if (type === 'wrapper' || (sel.getClasses?.() || []).includes('h5-page')) return null
  return String(sel.get('name') || sel.get('tagName') || '组件')
}

function insertHtmlIntoPage(editor: Editor, html: string, css?: string) {
  if (css?.trim()) {
    const existing = editor.getCss() || ''
    if (!existing.includes(css.trim())) {
      editor.addStyle(css)
    }
  }
  const wrapper = editor.getWrapper()
  let page: Component | undefined
  wrapper?.components().forEach((c: Component) => {
    if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
  })
  const host = page || wrapper
  if (!host) return
  const added = host.append(html)
  const comp = Array.isArray(added) ? added[0] : added
  if (comp) {
    editor.select(comp)
    comp.getEl?.()?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
  }
}

export function SavedBlocksPanel({ editor, ready, refreshKey }: Props) {
  const [blocks, setBlocks] = useState<SavedBlockRecord[]>([])
  const [customName, setCustomName] = useState('')
  const [, bumpSelection] = useReducer((n: number) => n + 1, 0)

  useEffect(() => {
    if (!editor || !ready) return
    SELECTION_EVENTS.forEach((ev) => editor.on(ev, bumpSelection))
    return () => {
      SELECTION_EVENTS.forEach((ev) => editor.off(ev, bumpSelection))
    }
  }, [editor, ready])

  useEffect(() => {
    let active = true
    void loadSavedBlocks().then((list) => {
      if (active) setBlocks(list)
    })
    const onRefresh = () => {
      void loadSavedBlocks().then((list) => {
        if (active) setBlocks(list)
      })
    }
    window.addEventListener('h5:saved-blocks-updated', onRefresh)
    return () => {
      active = false
      window.removeEventListener('h5:saved-blocks-updated', onRefresh)
    }
  }, [refreshKey])

  const selectedName = readSelectedBlockName(editor)

  const handleSaveSelected = async () => {
    if (!editor || !ready) return
    const sel = editor.getSelected()
    if (!sel || String(sel.get('type') || '') === 'wrapper' || (sel.getClasses?.() || []).includes('h5-page')) {
      Message.warning('请先在画布中点选一个具体组件再收藏')
      return
    }
    const html = sel.toHTML()
    const fallbackName = String(sel.get('name') || sel.get('tagName') || '自定义区块')
    const record = await addSavedBlock({
      name: customName.trim() || `${fallbackName} 预设`,
      html,
    })
    if (!record) {
      Message.error('收藏失败，存储空间可能已满')
      return
    }
    setCustomName('')
    setBlocks(await loadSavedBlocks())
    Message.success(`已收藏「${record.name}」到我的区块`)
  }

  const handleInsert = (item: SavedBlockRecord) => {
    if (!editor) return
    insertHtmlIntoPage(editor, item.html, item.css)
    Message.success(`已插入收藏区块「${item.name}」`)
  }

  const handleRemove = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const next = await deleteSavedBlock(id)
    setBlocks(next)
    Message.success('已移除该收藏区块')
  }

  return (
    <div className="saved-blocks-panel">
      <div className="saved-blocks-panel__card">
        <div className="saved-blocks-panel__head">
          <div className="saved-blocks-panel__title">
            <span className="saved-blocks-panel__star-badge">
              <IconStar />
            </span>
            <span>收藏当前组件</span>
          </div>
          <span className={`saved-blocks-panel__status${selectedName ? ' is-ready' : ''}`}>
            {selectedName ? `已选：${selectedName}` : '待选组件'}
          </span>
        </div>

        <div className="saved-blocks-panel__desc">
          将调好配色与文案的组件存为个人模块，跨页面随时一键插入复用。
        </div>

        <div className="saved-blocks-panel__form">
          <Input
            size="small"
            value={customName}
            onChange={setCustomName}
            placeholder={selectedName ? `如：${selectedName} 预设` : '自定义模块名称（可选）'}
            onPressEnter={() => void handleSaveSelected()}
          />
          <Button
            size="small"
            type="primary"
            icon={<IconPlus />}
            onClick={() => void handleSaveSelected()}
            className="saved-blocks-panel__save-btn"
          >
            收藏
          </Button>
        </div>
      </div>

      <div className="asset-lib__section-head saved-blocks-panel__sec-head">
        <span className="asset-lib__section-title">
          我的收藏
          <span className="asset-lib__count-badge">{blocks.length}</span>
        </span>
        <span className="asset-lib__section-tip">单击插入画布</span>
      </div>

      {blocks.length === 0 ? (
        <div className="asset-lib__empty saved-blocks-panel__empty">
          <div className="asset-lib__empty-icon saved-blocks-panel__empty-icon">
            <IconStar />
          </div>
          <div className="asset-lib__empty-title">暂无收藏的模块</div>
          <div className="asset-lib__empty-desc">
            画布点选组件或右键菜单选择「收藏区块」即可沉淀复用
          </div>
        </div>
      ) : (
        <div className="saved-blocks-list">
          {blocks.map((item) => (
            <div
              key={item.id}
              className="saved-block-card"
              onClick={() => handleInsert(item)}
              title="点击将此模块插入到当前页面"
            >
              <div className="saved-block-card__main">
                <strong className="saved-block-card__name">{item.name}</strong>
                <span className="saved-block-card__date">
                  {item.createdAt.slice(0, 10)} · 点击插入
                </span>
              </div>
              <button
                type="button"
                className="asset-lib__del"
                aria-label={`删除 ${item.name}`}
                onClick={(e) => void handleRemove(item.id, e)}
              >
                <IconDelete />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

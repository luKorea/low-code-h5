import { useEffect, useReducer, useState } from 'react'
import type { Editor } from 'grapesjs'
import { Button, Input, Message } from '@arco-design/web-react'
import {
  IconDelete,
  IconPlus,
  IconUpload,
  IconImage,
  IconLink,
  IconRight,
} from '@arco-design/web-react/icon'
import { cssUrl, fileToDataUrl } from '@/grapes/blocks/shared'
import { applyImageToComponent } from '@/grapes/blocks/assetHelpers'
import { uploadDataUrlToLowcodeServer } from '@/grapes/persistence/cloudAdapter'

type Props = {
  editor: Editor | null
  ready: boolean
  onOpenGallery?: () => void
}

type AssetRecord = {
  src: string
  name: string
}

const ASSET_EVENTS = [
  'asset:add',
  'asset:remove',
  'asset:update',
  'component:selected',
  'component:deselected',
  'load',
] as const

function readAssetsFromEditor(editor: Editor | null): AssetRecord[] {
  if (!editor) return []
  try {
    const all = editor.AssetManager.getAll() as unknown as {
      models?: { get: (k: string) => unknown }[]
      forEach?: (fn: (m: { get: (k: string) => unknown }) => void) => void
    }
    const list: AssetRecord[] = []
    const pushModel = (m: { get: (k: string) => unknown }) => {
      const src = String(m.get('src') || '')
      if (!src) return
      const rawName = String(m.get('name') || '')
      const name =
        rawName && !rawName.startsWith('data:')
          ? rawName
          : src.startsWith('data:image/')
            ? `本地图片 ${list.length + 1}`
            : src.split('/').pop()?.slice(0, 24) || `图片 ${list.length + 1}`
      list.push({ src, name })
    }
    if (Array.isArray(all?.models)) {
      all.models.forEach(pushModel)
    } else if (typeof all?.forEach === 'function') {
      all.forEach(pushModel)
    }
    return list
  } catch {
    return []
  }
}

function describeSelectionTarget(editor: Editor | null): { text: string; active: boolean } {
  const sel = editor?.getSelected()
  if (!sel || String(sel.get('type') || '') === 'wrapper' || (sel.getClasses?.() || []).includes('h5-page')) {
    return { text: '未选组件 · 点击图片将插入页面底部', active: false }
  }
  const type = String(sel.get('type') || '')
  const name = String(sel.get('name') || sel.get('tagName') || '选中组件')
  if (type === 'image' || sel.get('tagName') === 'img') {
    return { text: `将直接替换「${name}」图片`, active: true }
  }
  if (type === 'h5-carousel') {
    return { text: '将填入当前轮播图首帧背景', active: true }
  }
  const hasBg =
    (sel.getAttributes?.() || {})['data-img-target'] === 'bg' ||
    ['h5-product', 'h5-product-grid', 'h5-banner', 'h5-hero', 'h5-media', 'h5-list-item', 'h5-qrcode-card'].includes(
      type,
    )
  if (hasBg) {
    return { text: `将替换「${name}」配图`, active: true }
  }
  return { text: '点击缩略图将插入新图片到页面', active: false }
}

/**
 * 左侧「素材库」面板：
 * - 支持点击或拖拽多张图片上传（WebP 自动压缩）
 * - 支持粘贴外链图片 URL 一键入库
 * - 统一走 applyImageToComponent（保留轮播富文本结构，消除重复插入 Bug）
 */
export function AssetLibraryPanel({ editor, ready, onOpenGallery }: Props) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  const [urlInput, setUrlInput] = useState('')
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!editor || !ready) return
    ASSET_EVENTS.forEach((ev) => editor.on(ev, bump))
    return () => {
      ASSET_EVENTS.forEach((ev) => editor.off(ev, bump))
    }
  }, [editor, ready])

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length || !editor) return
    let addedCount = 0
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      try {
        const rawDataUrl = await fileToDataUrl(file)
        const finalUrl = await uploadDataUrlToLowcodeServer(rawDataUrl)
        editor.AssetManager.add({ src: finalUrl, name: file.name })
        addedCount++
      } catch {
        /* ignore */
      }
    }
    if (addedCount > 0) {
      bump()
      Message.success(`已上传 ${addedCount} 张图片到素材库`)
    }
  }

  const handleAddUrl = () => {
    const url = urlInput.trim()
    if (!url || !editor) return
    editor.AssetManager.add({ src: url, name: url.split('/').pop() || '外链图片' })
    setUrlInput('')
    bump()
    Message.success('已添加外链图片')
  }

  const handleRemove = (src: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!editor) return
    try {
      editor.AssetManager.remove(src)
      bump()
    } catch {
      /* ignore */
    }
  }

  const assets = readAssetsFromEditor(editor)
  const targetInfo = describeSelectionTarget(editor)

  return (
    <div className="asset-lib">
      <div className="asset-lib__upload-card">
        <label
          className={`asset-lib__dropzone${dragging ? ' is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            void handleFiles(e.dataTransfer.files)
          }}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              void handleFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <div className="asset-lib__drop-icon">
            <IconUpload />
          </div>
          <div className="asset-lib__drop-title">点击或拖拽上传图片</div>
          <div className="asset-lib__drop-sub">PNG · JPG · SVG · WebP 智能压缩</div>
        </label>

        {onOpenGallery && (
          <button type="button" className="asset-lib__gallery-trigger" onClick={onOpenGallery}>
            <span className="asset-lib__gallery-trigger-left">
              <IconImage className="asset-lib__gallery-icon" />
              <span>浏览精选高清预设图库</span>
            </span>
            <IconRight className="asset-lib__gallery-arrow" />
          </button>
        )}
      </div>

      <div className="asset-lib__url-bar">
        <Input
          size="small"
          prefix={<IconLink />}
          placeholder="粘贴图片 URL 直链"
          value={urlInput}
          onChange={setUrlInput}
          onPressEnter={handleAddUrl}
        />
        <Button
          size="small"
          type="primary"
          icon={<IconPlus />}
          onClick={handleAddUrl}
          className="asset-lib__add-btn"
        >
          入库
        </Button>
      </div>

      <div className={`asset-lib__target-tip${targetInfo.active ? ' is-targeted' : ''}`}>
        <span className="asset-lib__target-dot" />
        <span>{targetInfo.text}</span>
      </div>

      <div className="asset-lib__section-head">
        <span className="asset-lib__section-title">
          已存素材
          <span className="asset-lib__count-badge">{assets.length}</span>
        </span>
        <span className="asset-lib__section-tip">单击直接应用</span>
      </div>

      {assets.length === 0 ? (
        <div className="asset-lib__empty">
          <div className="asset-lib__empty-icon">
            <IconImage />
          </div>
          <div className="asset-lib__empty-title">暂无已存图片素材</div>
          <div className="asset-lib__empty-desc">上传本地图片或从精选图库挑选配图</div>
        </div>
      ) : (
        <div className="asset-lib__grid">
          {assets.map((item, idx) => (
            <div
              key={`${item.src.slice(0, 48)}-${idx}`}
              className="asset-lib__card gjs-am-asset-image"
              onClick={() => editor && applyImageToComponent(editor, item.src)}
              title={targetInfo.text}
            >
              <div className="asset-lib__thumb-wrap">
                <div
                  className="asset-lib__thumb gjs-am-preview"
                  style={{ backgroundImage: cssUrl(item.src) }}
                />
                <span className="asset-lib__hover-mask">点击应用</span>
              </div>
              <div className="asset-lib__meta">
                <span className="asset-lib__name">{item.name}</span>
                <button
                  type="button"
                  className="asset-lib__del gjs-am-close"
                  title="删除素材"
                  aria-label={`删除 ${item.name}`}
                  onClick={(e) => handleRemove(item.src, e)}
                >
                  <IconDelete />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

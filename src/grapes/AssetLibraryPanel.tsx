import { useEffect, useReducer, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Button, Input, Message } from '@arco-design/web-react'
import { IconDelete, IconPlus, IconUpload } from '@arco-design/web-react/icon'
import { fileToDataUrl } from './components/shared'
import { readSlideImages, setSlides, slideTexts } from './components/display'
import { findAllByClass } from './components/text'

type Props = {
  editor: Editor | null
  ready: boolean
}

type AssetRecord = {
  src: string
  name: string
}

const IMG_FIT_STYLE = { width: '100%', 'max-width': '100%', display: 'block', height: 'auto' }

function findBgTarget(comp: Component): Component | undefined {
  if ((comp.getAttributes?.() || {})['data-img-target'] === 'bg') return comp
  let hit: Component | undefined
  comp.components()?.forEach?.((c: Component) => {
    if (!hit) hit = findBgTarget(c)
  })
  return hit
}

function applyBg(target: Component, src: string) {
  target.addStyle({
    'background-image': `url("${src}")`,
    'background-size': 'cover',
    'background-position': 'center',
  })
}

function applyAssetToEditor(editor: Editor, src: string) {
  const sel = editor.getSelected()
  if (sel && String(sel.get('type')) === 'image') {
    sel.addAttributes({ src })
    sel.addStyle(IMG_FIT_STYLE)
    editor.trigger('component:toggled')
    Message.success('已替换选中图片')
    return
  }
  if (sel) {
    const bgTarget = findBgTarget(sel)
    if (bgTarget) {
      applyBg(bgTarget, src)
      editor.trigger('component:toggled')
      Message.success('已替换组件背景图')
      return
    }
  }
  if (sel && String(sel.get('type')) === 'h5-carousel') {
    const slides = findAllByClass(sel, 'h5-carousel__slide')
    if (slides.length > 0) {
      const images = readSlideImages(sel)
      const texts = slideTexts(sel)
      const firstEmpty = images.findIndex((u) => !u)
      const targetIdx = firstEmpty >= 0 ? Math.min(firstEmpty, slides.length - 1) : 0
      const next = [...images]
      while (next.length < slides.length) next.push('')
      next[targetIdx] = src
      setSlides(sel, texts, next)
      editor.trigger('component:toggled')
      Message.success(`已应用到轮播第 ${targetIdx + 1} 帧`)
      return
    }
  }
  const wrapper = editor.getWrapper()
  if (!wrapper) {
    editor.addComponents({ type: 'image', attributes: { src }, style: IMG_FIT_STYLE })
    Message.success('图片已插入页面')
    return
  }
  let page: Component | undefined
  wrapper.components().forEach((c: Component) => {
    if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
  })
  const target: Component = page || wrapper
  const added = target.append({ type: 'image', attributes: { src }, style: IMG_FIT_STYLE })
  const imgComp = Array.isArray(added) ? added[0] : added
  if (imgComp && typeof imgComp.addStyle === 'function') {
    imgComp.addStyle(IMG_FIT_STYLE)
  }
  Message.success('图片已插入页面')
}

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

/**
 * 全新重构的左侧「资源库」面板（替代容易被弹框抢走 DOM 的 Grapes 原生 AssetManager）：
 * - 支持点击或拖拽多张图片上传
 * - 支持粘贴外链图片 URL 一键入库
 * - 清晰展示缩略图网格，点击缩略图即刻替换当前选中图片/背景图/轮播帧，或插入到画布末尾
 */
export function AssetLibraryPanel({ editor, ready }: Props) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  const [urlInput, setUrlInput] = useState('')
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!editor || !ready) return
    editor.on('asset:add asset:remove asset:update load', bump)
    return () => {
      editor.off('asset:add asset:remove asset:update load', bump)
    }
  }, [editor, ready])

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length || !editor) return
    let addedCount = 0
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      try {
        const dataUrl = await fileToDataUrl(file)
        editor.AssetManager.add({ src: dataUrl, name: file.name })
        addedCount++
      } catch {
        /* ignore */
      }
    }
    if (addedCount > 0) {
      bump()
      Message.success(`已上传 ${addedCount} 张图片到资源库`)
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

  return (
    <div className="asset-lib">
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
        <div className="asset-lib__drop-title">点击或拖拽图片到此处上传</div>
        <div className="asset-lib__drop-sub">支持 PNG / JPG / SVG / WebP，点击下方缩略图即可应用</div>
      </label>

      <div className="asset-lib__url-bar">
        <Input
          size="small"
          placeholder="粘贴图片 URL（https://...）"
          value={urlInput}
          onChange={setUrlInput}
          onPressEnter={handleAddUrl}
        />
        <Button size="small" type="primary" icon={<IconPlus />} onClick={handleAddUrl}>
          添加
        </Button>
      </div>

      <div className="asset-lib__section-head">
        <span>已上传资源（{assets.length}）</span>
        <span className="asset-lib__section-tip">点击即可插入或替换选中组件</span>
      </div>

      {assets.length === 0 ? (
        <div className="asset-lib__empty">
          <div className="asset-lib__empty-title">暂无图片资源</div>
          <div className="asset-lib__empty-desc">上传后点击任意缩略图即可插入页面或替换选中组件配图</div>
        </div>
      ) : (
        <div className="asset-lib__grid">
          {assets.map((item, idx) => (
            <div
              key={`${item.src.slice(0, 48)}-${idx}`}
              className="asset-lib__card gjs-am-asset-image"
              onClick={() => editor && applyAssetToEditor(editor, item.src)}
              title="点击插入页面或替换选中组件图片"
            >
              <div
                className="asset-lib__thumb gjs-am-preview"
                style={{ backgroundImage: `url("${item.src}")` }}
              />
              <div className="asset-lib__meta">
                <span className="asset-lib__name">{item.name}</span>
                <button
                  type="button"
                  className="asset-lib__del gjs-am-close"
                  title="删除资源"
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

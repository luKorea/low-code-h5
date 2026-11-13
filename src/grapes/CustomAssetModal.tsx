import { useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Modal, Tabs, Button, Input, Message, Spin, Empty } from '@arco-design/web-react'
import {
  IconUpload,
  IconImage,
  IconLink,
  IconDelete,
  IconHistory,
  IconCheck,
} from '@arco-design/web-react/icon'
import { fileToDataUrl } from './components/shared'
import { applyImageToComponent } from './components/assetHelpers'

const TabPane = Tabs.TabPane

type Props = {
  visible: boolean
  onClose: () => void
  editor: Editor | null
  target: Component | null
}

type PresetItem = {
  title: string
  category: string
  url: string
}

const PRESET_GALLERY: PresetItem[] = [
  {
    title: '春季焕新 · 电商大促横幅',
    category: '横幅海报',
    url: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '极简科技 · 渐变光影',
    category: '横幅海报',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '头戴式降噪耳机',
    category: '数码数显',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '智能运动腕表',
    category: '数码数显',
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '天然植物护肤套装',
    category: '美妆个护',
    url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '夏日特饮鲜果汁',
    category: '美食生鲜',
    url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '休闲服饰穿搭',
    category: '服饰鞋包',
    url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: '原木质感极简空间',
    category: '家居生活',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  },
]

function readEditorAssets(editor: Editor | null): { src: string; name: string }[] {
  if (!editor) return []
  try {
    const all = editor.AssetManager.getAll() as unknown as {
      models?: { get: (k: string) => unknown }[]
      forEach?: (fn: (m: { get: (k: string) => unknown }) => void) => void
    }
    const list: { src: string; name: string }[] = []
    const pushItem = (m: { get: (k: string) => unknown }) => {
      const src = String(m.get('src') || '')
      if (!src) return
      const rawName = String(m.get('name') || '')
      list.push({ src, name: rawName || '图片素材' })
    }
    if (Array.isArray(all?.models)) all.models.forEach(pushItem)
    else if (typeof all?.forEach === 'function') all.forEach(pushItem)
    return list
  } catch {
    return []
  }
}

export function CustomAssetModal(props: Props) {
  if (!props.visible) return null
  const targetKey = props.target?.getId?.() ?? 'none'
  return <CustomAssetModalInner key={targetKey} {...props} />
}

function CustomAssetModalInner({ visible, onClose, editor, target }: Props) {
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery' | 'url' | 'history'>('upload')
  const [uploading, setUploading] = useState(false)
  const [previewSrc, setPreviewSrc] = useState(() => {
    if (target && String(target.get('type')) === 'image') {
      const curSrc = String(target.getAttributes()?.src || '')
      if (curSrc && !curSrc.startsWith('data:image/svg')) return curSrc
    }
    return ''
  })
  const [urlInput, setUrlInput] = useState('')
  const [dragging, setDragging] = useState(false)
  const [historyAssets, setHistoryAssets] = useState<{ src: string; name: string }[]>(() =>
    readEditorAssets(editor),
  )

  const handleFileProcess = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      Message.warning('请选择图片类型文件（JPG / PNG / WebP / SVG / GIF）')
      return
    }
    setUploading(true)
    try {
      const dataUrl = await fileToDataUrl(file)
      setPreviewSrc(dataUrl)
      if (editor) {
        try {
          editor.AssetManager.add({ src: dataUrl, name: file.name })
        } catch {
          /* ignore */
        }
      }
    } catch {
      Message.error('图片读取处理失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  const handleApply = (src: string) => {
    if (!editor || !src) return
    applyImageToComponent(editor, src, target)
    onClose()
  }

  const handleDeleteHistory = (src: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!editor) return
    try {
      editor.AssetManager.remove(src)
      setHistoryAssets((prev) => prev.filter((item) => item.src !== src))
      if (previewSrc === src) setPreviewSrc('')
      Message.success('已从素材库删除')
    } catch {
      /* ignore */
    }
  }

  const targetTitle = target
    ? target.get('name') || target.get('tagName') || '选中图片组件'
    : '插入新图片'

  return (
    <Modal
      title={
        <div className="custom-asset-modal__header">
          <span className="custom-asset-modal__title">图片管理与更换</span>
          <span className="custom-asset-modal__sub">目标：{targetTitle}</span>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 720, maxWidth: '90vw' }}
      className="custom-asset-modal"
      unmountOnExit
      alignCenter
      maskClosable
      autoFocus={false}
      focusLock={false}
    >
      <Tabs activeTab={activeTab} onChange={(k) => setActiveTab(k as typeof activeTab)} type="card-gutter">
        {/* 1. 本地上传 Tab */}
        <TabPane
          key="upload"
          title={
            <span>
              <IconUpload /> 本地上传
            </span>
          }
        >
          <div className="custom-asset-tab-upload">
            <label
              className={`custom-asset-dropzone${dragging ? ' is-dragover' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                const file = e.dataTransfer.files?.[0]
                if (file) void handleFileProcess(file)
              }}
            >
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void handleFileProcess(file)
                  e.target.value = ''
                }}
              />
              <Spin loading={uploading} tip="正在优化压缩图片...">
                <div className="custom-asset-dropzone__body">
                  <div className="custom-asset-dropzone__icon">
                    <IconUpload />
                  </div>
                  <div className="custom-asset-dropzone__text">
                    <strong>点击此处浏览文件</strong> 或将图片拖拽至此区域
                  </div>
                  <div className="custom-asset-dropzone__hint">
                    支持 JPG、PNG、WebP、SVG、GIF 格式，客户端自动优化压缩
                  </div>
                </div>
              </Spin>
            </label>

            {previewSrc && (
              <div className="custom-asset-preview-bar">
                <div className="custom-asset-preview-bar__thumb">
                  <img src={previewSrc} alt="已选图片预览" />
                </div>
                <div className="custom-asset-preview-bar__info">
                  <span className="custom-asset-preview-bar__name">已就绪预览图片</span>
                  <span className="custom-asset-preview-bar__desc">点击下方按钮立即写入画布组件</span>
                </div>
                <Button type="primary" icon={<IconCheck />} onClick={() => handleApply(previewSrc)}>
                  应用此图片
                </Button>
              </div>
            )}
          </div>
        </TabPane>

        {/* 2. 精选图库预设 Tab */}
        <TabPane
          key="gallery"
          title={
            <span>
              <IconImage /> 高清预设图库
            </span>
          }
        >
          <div className="custom-asset-tab-gallery">
            <div className="custom-asset-grid">
              {PRESET_GALLERY.map((item) => (
                <div
                  key={item.url}
                  className="custom-asset-card"
                  onClick={() => handleApply(item.url)}
                  title="点击应用此图片"
                >
                  <div
                    className="custom-asset-card__cover"
                    style={{ backgroundImage: `url("${item.url}")` }}
                  >
                    <span className="custom-asset-card__apply-tag">点击应用</span>
                  </div>
                  <div className="custom-asset-card__meta">
                    <span className="custom-asset-card__title">{item.title}</span>
                    <span className="custom-asset-card__tag">{item.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabPane>

        {/* 3. 网络外链 Tab */}
        <TabPane
          key="url"
          title={
            <span>
              <IconLink /> 网络外链
            </span>
          }
        >
          <div className="custom-asset-tab-url">
            <div className="custom-asset-url-row">
              <Input
                size="large"
                allowClear
                placeholder="请输入图片完整网络地址（如 https://example.com/banner.jpg）"
                value={urlInput}
                onChange={setUrlInput}
                onPressEnter={() => urlInput && handleApply(urlInput)}
              />
              <Button
                size="large"
                type="primary"
                icon={<IconCheck />}
                disabled={!urlInput.trim()}
                onClick={() => handleApply(urlInput.trim())}
              >
                确认应用
              </Button>
            </div>
            {urlInput.trim() && (
              <div className="custom-asset-url-preview">
                <div className="custom-asset-url-preview__label">外链预览：</div>
                <img
                  src={urlInput.trim()}
                  alt="外链预览"
                  onError={() => Message.warning('图片地址无法加载，请检查 URL 是否正确或防盗链设置')}
                />
              </div>
            )}
          </div>
        </TabPane>

        {/* 4. 历史已传素材 Tab */}
        <TabPane
          key="history"
          title={
            <span>
              <IconHistory /> 历史素材（{historyAssets.length}）
            </span>
          }
        >
          <div className="custom-asset-tab-history">
            {historyAssets.length === 0 ? (
              <Empty description="暂无历史素材，可在「本地上传」中添加图片" />
            ) : (
              <div className="custom-asset-grid">
                {historyAssets.map((item, idx) => (
                  <div
                    key={`${item.src.slice(0, 32)}-${idx}`}
                    className="custom-asset-card"
                    onClick={() => handleApply(item.src)}
                    title="点击应用此图片"
                  >
                    <div
                      className="custom-asset-card__cover"
                      style={{ backgroundImage: `url("${item.src}")` }}
                    >
                      <button
                        type="button"
                        className="custom-asset-card__del-btn"
                        title="删除素材"
                        onClick={(e) => handleDeleteHistory(item.src, e)}
                      >
                        <IconDelete />
                      </button>
                    </div>
                    <div className="custom-asset-card__meta">
                      <span className="custom-asset-card__title">{item.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  )
}

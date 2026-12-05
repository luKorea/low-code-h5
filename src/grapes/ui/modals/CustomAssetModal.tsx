import { useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Modal, Button, Input, Message, Spin } from '@arco-design/web-react'
import {
  IconUpload,
  IconImage,
  IconLink,
  IconDelete,
  IconHistory,
  IconCheck,
  IconExclamationCircle,
} from '@arco-design/web-react/icon'
import { fileToDataUrl } from '@/grapes/blocks/shared'
import { applyImageToComponent } from '@/grapes/blocks/assetHelpers'
import { uploadDataUrlToLowcodeServer } from '@/grapes/persistence/cloudAdapter'

type Props = {
  visible: boolean
  onClose: () => void
  editor: Editor | null
  target: Component | null
}

type AssetTabKey = 'upload' | 'gallery' | 'url' | 'history'

type PresetItem = {
  title: string
  category: string
  url: string
}

function makePresetSvgDataUrl(bgA: string, bgB: string, accent: string, title: string, badge: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgA}"/>
        <stop offset="100%" stop-color="${bgB}"/>
      </linearGradient>
      <radialGradient id="r" cx="82%" cy="22%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    <rect width="640" height="400" fill="url(#r)"/>
    <circle cx="530" cy="88" r="118" fill="#ffffff" fill-opacity="0.08"/>
    <circle cx="96" cy="340" r="140" fill="#ffffff" fill-opacity="0.06"/>
    <rect x="44" y="48" width="148" height="32" rx="16" fill="#ffffff" fill-opacity="0.18"/>
    <text x="118" y="69" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="14" font-weight="700" letter-spacing="1">${badge}</text>
    <text x="44" y="218" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="36" font-weight="800">${title}</text>
    <rect x="44" y="248" width="92" height="5" rx="2.5" fill="${accent}"/>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const PRESET_GALLERY: PresetItem[] = [
  {
    title: '春季焕新 · 电商大促横幅',
    category: '横幅海报',
    url: makePresetSvgDataUrl('#0F3CC9', '#38BDF8', '#93C5FD', '2026 春季焕新大赏', 'SPRING SALE'),
  },
  {
    title: '极简科技 · AI 峰会主视觉',
    category: '横幅海报',
    url: makePresetSvgDataUrl('#0F172A', '#4F46E5', '#818CF8', '多智能体工程峰会', 'TECH SUMMIT'),
  },
  {
    title: '黑金秒杀 · 旗舰数码尖货',
    category: '数码数显',
    url: makePresetSvgDataUrl('#18181B', '#9A3412', '#FBBF24', '超级品牌 5 折秒杀', 'FLASH DEAL'),
  },
  {
    title: '深空流光 · 数据驾驶舱底图',
    category: '数据大屏',
    url: makePresetSvgDataUrl('#040B1A', '#0284C7', '#22D3EE', '全域实时数据中枢', 'LIVE COCKPIT'),
  },
  {
    title: '圣诞暖冬 · 节日礼盒主图',
    category: '节日氛围',
    url: makePresetSvgDataUrl('#7F1D1D', '#DC2626', '#FDE047', '暖冬限定心愿礼盒', 'WINTER GIFT'),
  },
  {
    title: '森系鲜果 · 本地茶饮团购',
    category: '美食生鲜',
    url: makePresetSvgDataUrl('#14532D', '#22C55E', '#BBF7D0', '鲜果手捣双杯团购', 'FRESH TEA'),
  },
  {
    title: '柔雾珊瑚 · 美妆个护专场',
    category: '美妆个护',
    url: makePresetSvgDataUrl('#831843', '#EC4899', '#FBCFE8', '高定香氛礼遇季', 'BEAUTY VIP'),
  },
  {
    title: '流金岁月 · 会员尊享黑卡',
    category: '私域会员',
    url: makePresetSvgDataUrl('#1C1917', '#57534E', '#F59E0B', 'PLUS 黑金会员礼遇', 'BLACK CARD'),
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
  const [activeTab, setActiveTab] = useState<AssetTabKey>('upload')
  const [uploading, setUploading] = useState(false)
  const [previewSrc, setPreviewSrc] = useState(() => {
    if (target && String(target.get('type')) === 'image') {
      const curSrc = String(target.getAttributes()?.src || '')
      if (curSrc && !curSrc.startsWith('data:image/svg')) return curSrc
    }
    return ''
  })
  const [urlInput, setUrlInput] = useState('')
  const [urlFailed, setUrlFailed] = useState(false)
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
      const rawDataUrl = await fileToDataUrl(file)
      const finalUrl = await uploadDataUrlToLowcodeServer(rawDataUrl)
      setPreviewSrc(finalUrl)
      if (editor) {
        try {
          editor.AssetManager.add({ src: finalUrl, name: file.name })
          setHistoryAssets(readEditorAssets(editor))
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
    const clean = src.trim()
    if (!editor || !clean) return
    applyImageToComponent(editor, clean, target)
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
    ? String(target.get('name') || target.get('tagName') || '选中图片组件')
    : '插入新图片'

  const trimmedUrl = urlInput.trim()
  const looksLikeUrl = /^https?:\/\/\S+\.\S+/i.test(trimmedUrl) || trimmedUrl.startsWith('data:image/')

  const tabs: { key: AssetTabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'upload', label: '本地上传', icon: <IconUpload /> },
    { key: 'gallery', label: '高清预设图库', icon: <IconImage /> },
    { key: 'url', label: '网络外链', icon: <IconLink /> },
    { key: 'history', label: '历史素材', icon: <IconHistory />, badge: historyAssets.length },
  ]

  return (
    <Modal
      title={
        <div className="custom-asset-modal__header">
          <span className="custom-asset-modal__head-icon">
            <IconImage />
          </span>
          <span className="custom-asset-modal__title">图片管理与更换</span>
          <span className="custom-asset-modal__sub">目标：{targetTitle}</span>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 720, maxWidth: '92vw' }}
      className="custom-asset-modal"
      unmountOnExit
      alignCenter
      maskClosable
      autoFocus={false}
      focusLock={false}
    >
      <div className="custom-asset-nav" role="tablist" aria-label="图片素材来源切换">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`custom-asset-nav__btn${isActive ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="custom-asset-nav__icon">{tab.icon}</span>
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span className="custom-asset-nav__badge">{tab.badge}</span>
              )}
            </button>
          )
        })}
      </div>

      <div className="custom-asset-stage">
        {/* 1. 本地上传 */}
        {activeTab === 'upload' && (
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
                    <strong>点击浏览本地文件</strong> 或将图片拖拽至此区域
                  </div>
                  <div className="custom-asset-dropzone__hint">
                    支持 JPG · PNG · WebP · SVG · GIF 格式，客户端自动无损压缩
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
                  <span className="custom-asset-preview-bar__desc">点击右侧按钮立即应用到当前组件</span>
                </div>
                <Button type="primary" icon={<IconCheck />} onClick={() => handleApply(previewSrc)}>
                  应用此图片
                </Button>
              </div>
            )}
          </div>
        )}

        {/* 2. 高清预设图库 */}
        {activeTab === 'gallery' && (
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
        )}

        {/* 3. 网络外链 */}
        {activeTab === 'url' && (
          <div className="custom-asset-url-panel">
            <div className="custom-asset-url-card">
              <div className="custom-asset-url-card__head">
                <div className="custom-asset-url-card__title">输入公网图片直链 (HTTPS / CDN)</div>
                <div className="custom-asset-url-card__sub">
                  支持 JPG、PNG、WebP、SVG、GIF 直链地址，输入后下方自动实时预览画面
                </div>
              </div>

              <div className="custom-asset-url-row">
                <Input
                  allowClear
                  prefix={<IconLink />}
                  placeholder="https://example.com/banner.jpg"
                  value={urlInput}
                  onChange={(val) => {
                    setUrlInput(val)
                    setUrlFailed(false)
                  }}
                  onPressEnter={() => trimmedUrl && handleApply(trimmedUrl)}
                  className="custom-asset-url-input"
                />
                <Button
                  type="primary"
                  icon={<IconCheck />}
                  disabled={!trimmedUrl}
                  onClick={() => handleApply(trimmedUrl)}
                  className="custom-asset-url-btn"
                >
                  确认应用
                </Button>
              </div>

              <div className="custom-asset-url-preview-stage">
                {!trimmedUrl ? (
                  <div className="custom-asset-url-placeholder">
                    <span className="custom-asset-url-placeholder__icon">
                      <IconImage />
                    </span>
                    <span className="custom-asset-url-placeholder__title">实时画面预览区</span>
                    <span className="custom-asset-url-placeholder__desc">
                      粘贴图片 URL 后将在此校验可访问性并展示预览图
                    </span>
                  </div>
                ) : !looksLikeUrl ? (
                  <div className="custom-asset-url-placeholder">
                    <span className="custom-asset-url-placeholder__desc">
                      请输入以 https:// 或 http:// 开头的完整图片链接…
                    </span>
                  </div>
                ) : urlFailed ? (
                  <div className="custom-asset-url-placeholder is-error">
                    <span className="custom-asset-url-placeholder__icon is-error">
                      <IconExclamationCircle />
                    </span>
                    <span className="custom-asset-url-placeholder__title">图片预览加载失败</span>
                    <span className="custom-asset-url-placeholder__desc">
                      请检查链接是否为图片直链，或目标站点是否开启了防盗链限制
                    </span>
                  </div>
                ) : (
                  <div className="custom-asset-url-preview">
                    <img
                      src={trimmedUrl}
                      alt="外链实时预览"
                      onLoad={() => setUrlFailed(false)}
                      onError={() => setUrlFailed(true)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. 历史素材 */}
        {activeTab === 'history' && (
          <div className="custom-asset-tab-history">
            {historyAssets.length === 0 ? (
              <div className="custom-asset-history-empty">
                <span className="custom-asset-url-placeholder__icon">
                  <IconHistory />
                </span>
                <div className="custom-asset-url-placeholder__title">暂无历史上传素材</div>
                <div className="custom-asset-url-placeholder__desc">
                  在「本地上传」或左侧素材库上传过的图片都会自动沉淀在此，方便随时复用
                </div>
                <Button
                  size="small"
                  type="secondary"
                  icon={<IconUpload />}
                  onClick={() => setActiveTab('upload')}
                  style={{ marginTop: 6 }}
                >
                  去上传本地图片
                </Button>
              </div>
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
                      <span className="custom-asset-card__apply-tag">点击应用</span>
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
        )}
      </div>
    </Modal>
  )
}

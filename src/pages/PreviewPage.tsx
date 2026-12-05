import { Link } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Tag, Message } from '@arco-design/web-react'
import {
  IconLeft,
  IconRefresh,
  IconMobile,
  IconDownload,
  IconDesktop,
  IconLaunch,
} from '@arco-design/web-react/icon'
import {
  downloadText,
  loadSavedExport,
  loadSavedExportAsync,
  savePageSettings,
  type PageSettings,
  type SavedExport,
} from '@/grapes/persistence/storage'
import { fetchServerPageById, LOWCODE_BASE_PREFIX } from '@/grapes/persistence/serverPages'
import { buildPageDocument } from '@/grapes/delivery/pageDocument'
import { registerFormFrame } from '@/grapes/delivery/formSubmissionBridge'
import { SAMPLE_CSS, SAMPLE_HTML } from '@/grapes/templates/sampleContent'
import { PhoneStatusBar } from '@/grapes/ui/overlays/PhoneStatusBar'
import { QrCodePreviewModal } from '@/grapes/ui/modals/QrCodePreviewModal'
import { decodeShareSnapshot } from '@/grapes/delivery/shareCodec'
import { appPath } from '@/appPath'

type ViewportPreset = 'iphone' | 'max' | 'tablet' | 'screen'

const VIEWPORTS: Record<
  ViewportPreset,
  { label: string; width: number; height: number; isPhone: boolean }
> = {
  iphone: { label: '标准屏 375', width: 375, height: 812, isPhone: true },
  max: { label: '大屏 430', width: 430, height: 932, isPhone: true },
  tablet: { label: '平板 768', width: 768, height: 1024, isPhone: false },
  screen: { label: '数据大屏 1024', width: 1024, height: 768, isPhone: false },
}

type BridgePayload = SavedExport & {
  settings?: PageSettings
}

function formatSavedAt(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function detectInitialViewport(html: string, title: string): ViewportPreset {
  if (title.includes('大屏') || html.includes('dp-screen') || html.includes('iot-screen')) {
    return 'screen'
  }
  return 'iphone'
}

export function PreviewPage() {
  const [doc, setDoc] = useState<SavedExport>(() => {
    const saved = loadSavedExport()
    if (saved) return saved
    return {
      html: SAMPLE_HTML,
      css: SAMPLE_CSS,
      title: '圣诞狂欢活动页',
      updatedAt: '',
    }
  })
  const [sourceKind, setSourceKind] = useState<'server' | 'snap' | 'bridge' | 'local' | 'sample'>(
    () => (loadSavedExport() ? 'local' : 'sample'),
  )
  const [serverPageId, setServerPageId] = useState<string>(() => {
    const q = new URLSearchParams(window.location.search).get('id')?.trim().toLowerCase() || ''
    return /^[a-z0-9]{6,16}$/.test(q) ? q : ''
  })
  const [vp, setVp] = useState<ViewportPreset>(() => {
    const saved = loadSavedExport()
    return saved ? detectInitialViewport(saved.html, saved.title) : 'iphone'
  })
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    let active = true

    const loadBestSnapshot = async () => {
      // 0. 最高优先级：云端短链 ID `?id=xxxxxxxx`（支持外网跨设备访问）
      const qId = new URLSearchParams(window.location.search).get('id')?.trim().toLowerCase() || ''
      if (/^[a-z0-9]{6,16}$/.test(qId)) {
        const remote = await fetchServerPageById(qId)
        if (!active) return
        if (remote) {
          if (remote.settings && typeof remote.settings === 'object') {
            savePageSettings(remote.title, remote.settings)
          }
          setDoc({
            html: remote.html,
            css: remote.css,
            title: remote.title,
            updatedAt: remote.updatedAt,
          })
          setVp(detectInitialViewport(remote.html, remote.title))
          setServerPageId(remote.id)
          setSourceKind('server')
          return
        }
        setServerPageId('')
        Message.warning('未找到该云端短链页面，已回退本地草稿')
      }

      // 1. 次高优先级：URL Hash `#snap=...` 免后端 Gzip 跨端分享快照
      const hash = window.location.hash || ''
      if (hash.startsWith('#snap=')) {
        const decoded = await decodeShareSnapshot(hash)
        if (active && decoded) {
          if (decoded.s) savePageSettings(decoded.t, decoded.s)
          setDoc({
            html: decoded.h,
            css: decoded.c,
            title: decoded.t,
            updatedAt: new Date().toISOString(),
          })
          setVp(detectInitialViewport(decoded.h, decoded.t))
          setSourceKind('snap')
          return
        }
      }

      const localSnap = (await loadSavedExportAsync()) ?? loadSavedExport()

      // 2. 次优先级：开发/预览局域网内存桥接 `/__lowcode_bridge`
      let bridgeSnap: BridgePayload | null = null
      try {
        const res = await fetch(appPath('/__lowcode_bridge'), { cache: 'no-store' })
        if (res.ok) {
          const json = (await res.json()) as Partial<BridgePayload>
          if (json && typeof json.html === 'string' && json.html.trim()) {
            bridgeSnap = {
              html: json.html,
              css: typeof json.css === 'string' ? json.css : '',
              title: typeof json.title === 'string' && json.title ? json.title : 'H5 页面',
              updatedAt: typeof json.updatedAt === 'string' ? json.updatedAt : '',
              settings: json.settings,
            }
          }
        }
      } catch {
        /* 静态托管无桥接接口 */
      }

      if (!active) return

      if (
        bridgeSnap &&
        (!localSnap?.html || (bridgeSnap.updatedAt && bridgeSnap.updatedAt >= localSnap.updatedAt))
      ) {
        if (bridgeSnap.settings && typeof bridgeSnap.settings === 'object') {
          savePageSettings(bridgeSnap.title, bridgeSnap.settings)
        }
        setDoc(bridgeSnap)
        setVp(detectInitialViewport(bridgeSnap.html, bridgeSnap.title))
        setSourceKind('bridge')
        return
      }

      if (localSnap?.html) {
        setDoc(localSnap)
        setVp(detectInitialViewport(localSnap.html, localSnap.title))
        setSourceKind('local')
      }
    }

    const onHash = () => {
      void loadBestSnapshot()
    }
    void loadBestSnapshot()
    window.addEventListener('hashchange', onHash)
    return () => {
      active = false
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  const frameRef = useRef<HTMLIFrameElement>(null)
  const releaseFrameRef = useRef<(() => void) | null>(null)

  const srcDoc = useMemo(
    () =>
      buildPageDocument(
        { html: doc.html, css: doc.css, title: doc.title },
        {
          parentOrigin: window.location.origin,
          includeFrameChrome: true,
          serverPageId: serverPageId || undefined,
        },
      ),
    [doc, serverPageId],
  )

  const exportDoc = useMemo(
    () =>
      buildPageDocument(
        { html: doc.html, css: doc.css, title: doc.title },
        { includeFrameChrome: false, serverPageId: serverPageId || undefined },
      ),
    [doc, serverPageId],
  )

  const onFrameLoad = () => {
    releaseFrameRef.current?.()
    releaseFrameRef.current = null
    const frame = frameRef.current?.contentWindow
    if (!frame) return
    releaseFrameRef.current = registerFormFrame(frame)
  }

  useEffect(() => () => releaseFrameRef.current?.(), [])

  const handleDownloadHtml = () => {
    downloadText(`${doc.title || 'h5-page'}.html`, exportDoc, 'text/html')
    Message.success('已下载可独立部署的单文件 HTML')
  }

  const savedLabel = formatSavedAt(doc.updatedAt)
  const preset = VIEWPORTS[vp]
  const pad = preset.isPhone ? 24 : 16
  const shellW = preset.width + pad
  const shellH = preset.height + pad

  const sourceBadge =
    sourceKind === 'server'
      ? { text: `云端短链 · ID ${serverPageId}`, color: 'green' as const }
      : sourceKind === 'snap'
        ? { text: '免后端快照直连', color: 'green' as const }
        : sourceKind === 'bridge'
          ? { text: '局域网实时同步', color: 'green' as const }
          : sourceKind === 'local'
            ? { text: '本机草稿快照', color: 'arcoblue' as const }
            : { text: '默认演示页', color: 'gray' as const }

  return (
    <div className="preview-studio">
      <header className="preview-studio__bar">
        <div className="preview-studio__left">
          <Link to="/" className="preview-studio__back">
            <Button className="editor-btn-ghost" size="small" icon={<IconLeft />}>
              返回工作台
            </Button>
          </Link>
          <div className="preview-studio__identity">
            <span className="preview-studio__kicker">多端预览</span>
            <h1>{doc.title}</h1>
            <Tag size="small" color={sourceBadge.color}>
              {sourceBadge.text}
            </Tag>
          </div>
        </div>

        <div className="preview-studio__vp-switch" role="tablist" aria-label="预览设备规格">
          {(Object.keys(VIEWPORTS) as ViewportPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={vp === key}
              className={`preview-studio__vp-btn${vp === key ? ' is-active' : ''}`}
              onClick={() => setVp(key)}
            >
              {VIEWPORTS[key].isPhone ? <IconMobile /> : <IconDesktop />}
              <span>{VIEWPORTS[key].label}</span>
            </button>
          ))}
        </div>

        <div className="preview-studio__actions">
          {serverPageId && (
            <Button
              className="editor-btn-ghost"
              size="small"
              icon={<IconLaunch />}
              onClick={() =>
                window.open(`${LOWCODE_BASE_PREFIX}/p/${serverPageId}`, '_blank', 'noopener,noreferrer')
              }
            >
              直开纯净页
            </Button>
          )}
          <Button
            className="editor-btn-ghost"
            size="small"
            icon={<IconRefresh />}
            onClick={() => window.location.reload()}
          >
            刷新
          </Button>
          <Button
            className="editor-btn-ghost"
            size="small"
            icon={<IconMobile />}
            onClick={() => setQrOpen(true)}
          >
            真机扫码
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<IconDownload />}
            onClick={handleDownloadHtml}
          >
            下载 HTML
          </Button>
        </div>
      </header>

      <main className="preview-studio__stage">
        <figure className="preview-device">
          <div
            className="preview-device__fit"
            style={
              {
                '--pv-shell-w': `${shellW}px`,
                '--pv-shell-h': `${shellH}px`,
              } as React.CSSProperties
            }
          >
            <div
              className={`preview-device__shell${preset.isPhone ? '' : ' preview-device__shell--screen'}`}
              style={{ width: shellW, height: shellH }}
            >
              <div className="preview-device__screen">
                {preset.isPhone && <PhoneStatusBar />}
                {preset.isPhone && <span className="preview-device__island" aria-hidden />}
                <iframe
                  ref={frameRef}
                  title="H5 Preview"
                  className="preview-device__frame"
                  srcDoc={srcDoc}
                  sandbox="allow-scripts allow-popups allow-forms"
                  onLoad={onFrameLoad}
                />
                {preset.isPhone && <span className="preview-device__home" aria-hidden />}
              </div>
            </div>
          </div>
          <figcaption>
            <span>
              视口尺寸 {preset.width} × {preset.height}
            </span>
            {savedLabel ? <span>· 最近更新于 {savedLabel}</span> : null}
          </figcaption>
        </figure>
      </main>

      <QrCodePreviewModal
        visible={qrOpen}
        onClose={() => setQrOpen(false)}
        pageTitle={doc.title}
        initialServerId={serverPageId || undefined}
        snapshotDoc={doc}
      />
    </div>
  )
}

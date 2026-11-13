import { Link } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@arco-design/web-react'
import { IconLeft, IconRefresh, IconMobile } from '@arco-design/web-react/icon'
import {
  loadSavedExport,
  loadSavedExportAsync,
  type SavedExport,
} from '@/grapes/storage'
import { buildPageDocument } from '@/grapes/pageDocument'
import { registerFormFrame } from '@/grapes/formSubmissionBridge'
import { SAMPLE_CSS, SAMPLE_HTML } from '@/grapes/sampleContent'
import { PhoneStatusBar } from '@/grapes/components/PhoneStatusBar'
import { QrCodePreviewModal } from '@/grapes/QrCodePreviewModal'

const VIEWPORT = { width: 375, height: 812 }

function formatSavedAt(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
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
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    let active = true
    void loadSavedExportAsync().then((asyncSnap) => {
      if (!active) return
      if (asyncSnap?.html) setDoc(asyncSnap)
      else {
        const sync = loadSavedExport()
        if (sync) setDoc(sync)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const frameRef = useRef<HTMLIFrameElement>(null)
  const releaseFrameRef = useRef<(() => void) | null>(null)

  const srcDoc = useMemo(
    () =>
      buildPageDocument(
        { html: doc.html, css: doc.css, title: doc.title },
        { parentOrigin: window.location.origin, includeFrameChrome: true },
      ),
    [doc],
  )

  const onFrameLoad = () => {
    releaseFrameRef.current?.()
    releaseFrameRef.current = null
    const frame = frameRef.current?.contentWindow
    if (!frame) return
    releaseFrameRef.current = registerFormFrame(frame)
  }

  useEffect(() => () => releaseFrameRef.current?.(), [])

  const savedLabel = formatSavedAt(doc.updatedAt)

  return (
    <div className="preview-studio">
      <header className="preview-studio__bar">
        <Link to="/" className="preview-studio__back">
          <Button className="editor-btn-ghost" size="small" icon={<IconLeft />}>
            返回编辑
          </Button>
        </Link>
        <div className="preview-studio__identity">
          <span className="preview-studio__kicker">预览</span>
          <h1>{doc.title}</h1>
        </div>
        <div className="preview-studio__actions">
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
        </div>
      </header>

      <main className="preview-studio__stage">
        <figure className="preview-device">
          <div className="preview-device__fit">
            <div className="preview-device__shell">
              <div className="preview-device__screen">
                <PhoneStatusBar />
                <span className="preview-device__island" aria-hidden />
                <iframe
                  ref={frameRef}
                  title="H5 Preview"
                  className="preview-device__frame"
                  srcDoc={srcDoc}
                  sandbox="allow-scripts allow-popups allow-forms"
                  onLoad={onFrameLoad}
                />
                <span className="preview-device__home" aria-hidden />
              </div>
            </div>
          </div>
          <figcaption>
            手机视口 {VIEWPORT.width} × {VIEWPORT.height}
            {savedLabel ? <span>保存于 {savedLabel}</span> : null}
          </figcaption>
        </figure>
      </main>

      <QrCodePreviewModal
        visible={qrOpen}
        onClose={() => setQrOpen(false)}
        pageTitle={doc.title}
      />
    </div>
  )
}

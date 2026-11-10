import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { Button, Space } from '@arco-design/web-react'
import { IconLeft, IconRefresh } from '@arco-design/web-react/icon'
import { escapeHtml, loadSavedExport, neutralizeStyleBreakout } from '@/grapes/storage'
import { cleanExportHtml } from '@/grapes/exportCleanup'
import { FRAME_CHROME_CSS, SAMPLE_CSS, SAMPLE_HTML } from '@/grapes/sampleContent'

export function PreviewPage() {
  const doc = useMemo(() => {
    const saved = loadSavedExport()
    if (saved) return saved
    return {
      html: SAMPLE_HTML,
      css: SAMPLE_CSS,
      title: '春季焕新活动页',
      updatedAt: '',
    }
  }, [])

  const srcDoc = useMemo(
    () => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>${escapeHtml(doc.title)}</title>
<style>
${neutralizeStyleBreakout(FRAME_CHROME_CSS)}
${neutralizeStyleBreakout(doc.css)}
</style>
</head>
<body>${cleanExportHtml(doc.html)}</body>
</html>`,
    [doc],
  )

  return (
    <div className="preview-page">
      <div className="preview-page__bar">
        <div className="preview-page__bar-meta">
          <span className="preview-page__bar-dot" />
          <span>H5 预览 · {doc.title}</span>
        </div>
        <Space size={8}>
          <Button
            type="text"
            size="small"
            icon={<IconRefresh />}
            onClick={() => window.location.reload()}
          >
            刷新
          </Button>
          <Link to="/">
            <Button type="secondary" size="small" icon={<IconLeft />}>
              返回编辑器
            </Button>
          </Link>
        </Space>
      </div>
      <div className="preview-page__stage">
        <div className="preview-page__phone">
          <iframe
            title="H5 Preview"
            className="preview-page__frame"
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-popups allow-forms"
          />
        </div>
      </div>
    </div>
  )
}

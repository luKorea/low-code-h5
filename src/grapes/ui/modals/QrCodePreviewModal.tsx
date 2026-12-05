import { useEffect, useState } from 'react'
import type { Editor } from 'grapesjs'
import QRCode from 'qrcode'
import {
  Modal,
  Input,
  Button,
  Space,
  Tag,
  Message,
  Typography,
} from '@arco-design/web-react'
import {
  IconQrcode,
  IconCopy,
  IconLaunch,
  IconMobile,
  IconCheck,
  IconShareAlt,
  IconRefresh,
  IconDesktop,
} from '@arco-design/web-react/icon'
import { appPath } from '@/appPath'
import { loadPageSettings, type SavedExport } from '@/grapes/persistence/storage'
import {
  LOWCODE_BASE_PREFIX,
  publishPageToServer,
} from '@/grapes/persistence/serverPages'
import {
  LINK_SAFE_HASH_LIMIT,
  QR_SAFE_HASH_LIMIT,
  encodeShareSnapshot,
} from '@/grapes/delivery/shareCodec'

type Props = {
  visible: boolean
  onClose: () => void
  pageTitle?: string
  editor?: Editor | null
  initialServerId?: string
  snapshotDoc?: Pick<SavedExport, 'html' | 'css' | 'title'>
}

export function QrCodePreviewModal({
  visible,
  onClose,
  pageTitle,
  editor,
  initialServerId,
  snapshotDoc,
}: Props) {
  return (
    <Modal
      title={
        <div className="studio-modal-title">
          <IconMobile className="studio-modal-title__icon" />
          <span>真机扫码与云端短链分享</span>
          {pageTitle && (
            <Tag color="arcoblue" size="small">
              {pageTitle}
            </Tag>
          )}
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 720, maxWidth: '94vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      {visible && (
        <QrCodePreviewBody
          pageTitle={pageTitle}
          editor={editor}
          initialServerId={initialServerId}
          snapshotDoc={snapshotDoc}
        />
      )}
    </Modal>
  )
}

function QrCodePreviewBody({
  pageTitle,
  editor,
  initialServerId,
  snapshotDoc,
}: {
  pageTitle?: string
  editor?: Editor | null
  initialServerId?: string
  snapshotDoc?: Pick<SavedExport, 'html' | 'css' | 'title'>
}) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [serverId, setServerId] = useState<string>(initialServerId || '')
  const [publishing, setPublishing] = useState<boolean>(() => {
    const html = editor ? editor.getHtml() || '' : snapshotDoc?.html || ''
    return Boolean((editor || !initialServerId) && html.trim())
  })
  const [bridgeActive, setBridgeActive] = useState<boolean | null>(null)
  const [snapToken, setSnapToken] = useState<string | null>(null)
  const [hostInput, setHostInput] = useState(() => {
    const loc = window.location
    if (loc.hostname && loc.hostname !== 'localhost' && loc.hostname !== '127.0.0.1') {
      return loc.hostname
    }
    return loc.hostname || 'localhost'
  })
  const [copied, setCopied] = useState(false)

  const isLocalHost =
    hostInput === 'localhost' || hostInput === '127.0.0.1' || hostInput.startsWith('192.168.') || hostInput.startsWith('10.')
  const port = window.location.port ? `:${window.location.port}` : ''
  const protocol = window.location.protocol || 'http:'
  const origin = `${protocol}//${hostInput}${port}`
  const localOrigin = `${protocol}//${window.location.hostname || 'localhost'}${port}`
  const previewPath = appPath('/preview')

  const handleMintNewId = async () => {
    const title = (pageTitle || snapshotDoc?.title || 'H5 页面').trim()
    const html = editor ? editor.getHtml() || '' : snapshotDoc?.html || ''
    const css = editor ? editor.getCss() ?? '' : snapshotDoc?.css || ''
    if (!html.trim()) return
    setPublishing(true)
    try {
      const res = await publishPageToServer({ pageTitle: title, html, css, mode: 'new' })
      if (res?.id) {
        setServerId(res.id)
        Message.success(`已签发全新独立短链 ID：${res.id}`)
      }
    } finally {
      setPublishing(false)
    }
  }

  // 打开弹窗时优先将最新画布同步到 /lowcode/api/pages 生成真实服务端短链 ID
  useEffect(() => {
    if (!editor && initialServerId) return
    const title = (pageTitle || snapshotDoc?.title || 'H5 页面').trim()
    const html = editor ? editor.getHtml() || '' : snapshotDoc?.html || ''
    const css = editor ? editor.getCss() ?? '' : snapshotDoc?.css || ''
    if (!html.trim()) return
    let active = true
    void publishPageToServer({ pageTitle: title, html, css, mode: 'update' })
      .then((res) => {
        if (active && res?.id) setServerId(res.id)
      })
      .finally(() => {
        if (active) setPublishing(false)
      })
    return () => {
      active = false
    }
  }, [editor, initialServerId, pageTitle, snapshotDoc])

  // 兜底：当运行在无 Node 后端的纯静态站点时，生成 #snap=... Gzip 压缩快照串
  useEffect(() => {
    if (serverId || !editor) return
    let active = true
    const title = pageTitle || 'H5 页面'
    void encodeShareSnapshot({
      t: title,
      h: editor.getHtml() || '',
      c: editor.getCss() ?? '',
      s: loadPageSettings(title),
    }).then((tok) => {
      if (active) setSnapToken(tok)
    })
    return () => {
      active = false
    }
  }, [editor, pageTitle, serverId])

  useEffect(() => {
    if (serverId) return
    let active = true
    fetch(appPath('/__lowcode_bridge'), { cache: 'no-store' })
      .then((r) => {
        if (active) setBridgeActive(r.ok)
      })
      .catch(() => {
        if (active) setBridgeActive(false)
      })
    return () => {
      active = false
    }
  }, [serverId])

  // 服务端短链模式 vs 纯静态兜底模式
  const shortDirectUrl = serverId ? `${origin}${LOWCODE_BASE_PREFIX}/p/${serverId}` : ''
  const localDirectUrl = serverId ? `${localOrigin}${LOWCODE_BASE_PREFIX}/p/${serverId}` : ''
  const localSimulatorUrl = serverId
    ? `${localOrigin}${previewPath}?id=${serverId}`
    : `${localOrigin}${previewPath}`

  const baseMobileFallbackUrl = `${origin}${previewPath}`
  const canEmbedInQr = !serverId && !!snapToken && snapToken.length <= QR_SAFE_HASH_LIMIT
  const canShareSnapLink = !serverId && !!snapToken && snapToken.length <= LINK_SAFE_HASH_LIMIT

  const qrTargetUrl = serverId
    ? shortDirectUrl
    : canEmbedInQr
      ? `${baseMobileFallbackUrl}#snap=${snapToken}`
      : baseMobileFallbackUrl

  const primaryShareUrl = serverId
    ? shortDirectUrl
    : canShareSnapLink
      ? `${baseMobileFallbackUrl}#snap=${snapToken}`
      : baseMobileFallbackUrl

  useEffect(() => {
    let active = true
    QRCode.toDataURL(qrTargetUrl, {
      width: 260,
      margin: 1,
      errorCorrectionLevel: serverId ? 'M' : canEmbedInQr ? 'L' : 'M',
      color: {
        dark: '#165DFF',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        void QRCode.toDataURL(baseMobileFallbackUrl, { width: 260, margin: 1 }).then((u) => {
          if (active) setQrDataUrl(u)
        })
      })

    return () => {
      active = false
    }
  }, [qrTargetUrl, baseMobileFallbackUrl, serverId, canEmbedInQr])

  const handleCopy = (text: string, msg = '短链已复制到剪贴板') => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        Message.success(msg)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        Message.error('复制失败，请手动复制')
      })
  }

  return (
    <div className="qr-preview-container">
      <div className="qr-preview-mockup">
        <div className="qr-preview-phone">
          <div className="qr-preview-phone__camera" />
          <div className="qr-preview-phone__body">
            <div className="qr-preview-box">
              {qrDataUrl && !publishing ? (
                <img src={qrDataUrl} alt="手机扫码预览二维码" className="qr-preview-img" />
              ) : (
                <div className="qr-preview-loading">
                  {publishing ? '正在同步服务端短链…' : '正在生成二维码…'}
                </div>
              )}
            </div>
            <div className="qr-preview-phone__hint">
              <IconQrcode style={{ marginRight: 4 }} />
              微信 / 手机相机扫一扫秒开
            </div>
            {serverId && (
              <div
                style={{
                  marginTop: 6,
                  padding: '2px 10px',
                  borderRadius: 999,
                  background: 'rgba(22, 93, 255, 0.08)',
                  color: '#165DFF',
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
              >
                ID: {serverId}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="qr-preview-sidebar">
        <div className="qr-preview-sec">
          <div
            className="qr-preview-sec__title"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{serverId ? '真机云端短链' : '真机预览地址'}</span>
              {serverId ? (
                <Tag color="green" size="small">
                  服务端直出 · 全网可阅
                </Tag>
              ) : canEmbedInQr ? (
                <Tag color="green" size="small">
                  免后端跨网直连二维码
                </Tag>
              ) : bridgeActive === true ? (
                <Tag color="green" size="small">
                  局域网实时同步已就绪
                </Tag>
              ) : (
                <Tag color="orangered" size="small">
                  纯静态降级模式
                </Tag>
              )}
            </span>
            {serverId && (editor || snapshotDoc) && (
              <Button
                type="text"
                size="mini"
                loading={publishing}
                icon={<IconRefresh />}
                onClick={() => void handleMintNewId()}
              >
                换新 ID
              </Button>
            )}
          </div>
          <div className="qr-preview-url-box">
            <span className="qr-preview-url-text" data-testid="qr-short-url">
              {primaryShareUrl}
            </span>
            <Button
              type="text"
              size="mini"
              icon={copied ? <IconCheck /> : <IconCopy />}
              onClick={() =>
                handleCopy(
                  primaryShareUrl,
                  serverId ? '已复制真机云端短链' : '已复制预览链接',
                )
              }
            >
              {copied ? '已复制' : '复制'}
            </Button>
          </div>
        </div>

        <div className="qr-preview-sec">
          <div className="qr-preview-sec__title">服务器域名 / 局域网调试主机</div>
          <Typography.Text
            type="secondary"
            style={{ fontSize: 12, marginBottom: 6, display: 'block', lineHeight: 1.5 }}
          >
            {isLocalHost
              ? '当前为本机环境：手机同 Wi-Fi 扫码请将下方改为电脑局域网 IP（线上部署后会自动识别为你的正式服务器域名）：'
              : '已自动识别当前线上服务器域名，任何网络下的手机扫码或点开链接均可直接访问：'}
          </Typography.Text>
          <Input
            size="small"
            value={hostInput}
            onChange={setHostInput}
            placeholder="例如 your-domain.com 或 192.168.1.100"
          />
          <Space size={6} wrap style={{ marginTop: 6 }}>
            {window.location.hostname && (
              <Tag
                color="arcoblue"
                style={{ cursor: 'pointer', fontSize: 11 }}
                onClick={() => setHostInput(window.location.hostname)}
              >
                当前主机: {window.location.hostname}
              </Tag>
            )}
            {window.location.hostname === 'localhost' && (
              <Tag
                style={{ cursor: 'pointer', fontSize: 11 }}
                onClick={() => setHostInput('192.168.1.100')}
              >
                填入局域网示例 IP
              </Tag>
            )}
          </Space>
        </div>

        <div className="qr-preview-notice">
          <div className="qr-preview-notice__title">
            {serverId ? '服务端短链工作机制：' : '纯前端跨端同步状态：'}
          </div>
          {serverId ? (
            <div className="qr-preview-notice__item">
              页面已持久化至服务端 <code>/lowcode/p/{serverId}</code>，零框架纯净 HTML 直出（不受大图体积限制、支持微信分享卡片），真机填写的报名表单将自动回流至工作台「线索与逻辑」。
            </div>
          ) : canEmbedInQr ? (
            <div className="qr-preview-notice__item">
              未检测到后端 API，已自动降级使用 Gzip 将页面压缩嵌入二维码（{snapToken?.length} 字符）。
            </div>
          ) : (
            <div className="qr-preview-notice__item">
              运行 <code>pnpm start</code> 启动轻量服务端即可解锁永久短链 <code>/lowcode/p/&lt;随机ID&gt;</code>。
            </div>
          )}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', gap: 8 }}>
          <Button
            type="primary"
            size="small"
            icon={<IconShareAlt />}
            onClick={() =>
              handleCopy(
                primaryShareUrl,
                serverId ? `已复制短链 ${primaryShareUrl}` : '分享链接已复制',
              )
            }
            style={{ flex: 1 }}
          >
            {serverId ? '复制真机短链' : '复制分享链接'}
          </Button>
          {serverId && (
            <Button
              type="outline"
              size="small"
              icon={<IconLaunch />}
              onClick={() => window.open(localDirectUrl, '_blank', 'noopener,noreferrer')}
            >
              直开纯净页
            </Button>
          )}
          <Button
            className="editor-btn-ghost"
            size="small"
            icon={<IconDesktop />}
            onClick={() => window.open(localSimulatorUrl, '_blank', 'noopener,noreferrer')}
          >
            多视口审阅台
          </Button>
        </div>
      </div>
    </div>
  )
}

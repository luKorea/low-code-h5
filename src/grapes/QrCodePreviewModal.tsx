import { useEffect, useState } from 'react'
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
} from '@arco-design/web-react/icon'
import { appPath } from '@/appPath'

type Props = {
  visible: boolean
  onClose: () => void
  pageTitle?: string
}

export function QrCodePreviewModal({ visible, onClose, pageTitle }: Props) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [hostInput, setHostInput] = useState(() => {
    const loc = window.location
    if (loc.hostname && loc.hostname !== 'localhost' && loc.hostname !== '127.0.0.1') {
      return loc.hostname
    }
    return '192.168.1.100'
  })
  const [copied, setCopied] = useState(false)

  const port = window.location.port ? `:${window.location.port}` : ''
  const protocol = window.location.protocol || 'http:'

  // 手机真机扫码体验链接（走局域网 IP）
  const previewPath = appPath('/preview')
  const mobileUrl = `${protocol}//${hostInput}${port}${previewPath}`
  const localUrl = `${protocol}//localhost${port}${previewPath}`

  useEffect(() => {
    if (!visible) return
    let active = true
    QRCode.toDataURL(mobileUrl, {
      width: 260,
      margin: 1,
      color: {
        dark: '#165DFF',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        /* ignore */
      })

    return () => {
      active = false
    }
  }, [visible, mobileUrl])

  const handleCopy = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        Message.success('预览链接已复制到剪贴板')
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        Message.error('复制失败，请手动长按复制')
      })
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconMobile style={{ color: '#165DFF', fontSize: 18 }} />
          <span style={{ fontSize: 16, fontWeight: 700, color: '#1D2129' }}>
            真机扫码预览
          </span>
          {pageTitle && <Tag color="arcoblue">{pageTitle}</Tag>}
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 680, maxWidth: '92vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      <div className="qr-preview-container">
        {/* 左侧：手机外框样式中的二维码 */}
        <div className="qr-preview-mockup">
          <div className="qr-preview-phone">
            <div className="qr-preview-phone__camera" />
            <div className="qr-preview-phone__body">
              <div className="qr-preview-box">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="手机扫码预览二维码" className="qr-preview-img" />
                ) : (
                  <div className="qr-preview-loading">正在生成二维码…</div>
                )}
              </div>
              <div className="qr-preview-phone__hint">
                <IconQrcode style={{ marginRight: 4 }} />
                微信 / 手机相机扫一扫
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：连接与参数配置 */}
        <div className="qr-preview-sidebar">
          <div className="qr-preview-sec">
            <div className="qr-preview-sec__title">当前真机访问地址</div>
            <div className="qr-preview-url-box">
              <span className="qr-preview-url-text">{mobileUrl}</span>
              <Button
                type="text"
                size="mini"
                icon={copied ? <IconCheck /> : <IconCopy />}
                onClick={() => handleCopy(mobileUrl)}
              >
                {copied ? '已复制' : '复制'}
              </Button>
            </div>
          </div>

          <div className="qr-preview-sec">
            <div className="qr-preview-sec__title">电脑局域网 IP 配置</div>
            <Typography.Text type="secondary" style={{ fontSize: 12, marginBottom: 6, display: 'block' }}>
              手机与电脑在同个 Wi-Fi 时，填入电脑局域网 IP 即可免部署真机扫码调试：
            </Typography.Text>
            <Input
              size="small"
              value={hostInput}
              onChange={setHostInput}
              placeholder="例如 192.168.1.100"
              style={{ width: '100%', marginBottom: 8 }}
            />
            <Space size={6} wrap>
              {window.location.hostname && window.location.hostname !== 'localhost' && (
                <Tag
                  color="blue"
                  style={{ cursor: 'pointer', fontSize: 11 }}
                  onClick={() => setHostInput(window.location.hostname)}
                >
                  填入当前主机名: {window.location.hostname}
                </Tag>
              )}
              <Tag
                style={{ cursor: 'pointer', fontSize: 11 }}
                onClick={() => setHostInput('localhost')}
              >
                设为 localhost
              </Tag>
            </Space>
            {(hostInput === 'localhost' || hostInput === '127.0.0.1') && (
              <div style={{ marginTop: 6, fontSize: 11, color: '#FF7D00' }}>
                提示：当前地址为 {hostInput}，仅限电脑本机访问；手机扫码请填入上方电脑局域网 IP（如 192.168.x.x）。
              </div>
            )}
          </div>

          <div className="qr-preview-notice">
            <div className="qr-preview-notice__title">💡 手机端扫码建议：</div>
            <div className="qr-preview-notice__item">
              1. 确保手机与电脑连接同一 Wi-Fi 或手机开启的热点。
            </div>
            <div className="qr-preview-notice__item">
              2. 使用微信扫一扫，可直接预览微信内置浏览器环境。
            </div>
            <div className="qr-preview-notice__item">
              3. 在真机上滑动，可排查全面屏底部 Home 键安全区与字体展示。
            </div>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            <Button
              type="outline"
              size="small"
              icon={<IconLaunch />}
              onClick={() => window.open(localUrl, '_blank')}
              style={{ width: '100%' }}
            >
              直接在电脑新标签页打开预览
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

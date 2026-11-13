import { useState } from 'react'
import {
  Modal,
  Tabs,
  Input,
  Switch,
  Tag,
  Message,
} from '@arco-design/web-react'
import {
  IconSettings,
  IconShareAlt,
  IconSound,
} from '@arco-design/web-react/icon'
import {
  discardPageSettings,
  loadPageSettings,
  savePageSettings,
  type PageSettings,
} from './storage'
import { httpEndpoint } from './pageDocument'

const TabPane = Tabs.TabPane

type Props = {
  visible: boolean
  onClose: () => void
  pageTitle: string
  onTitleChange?: (newTitle: string) => Promise<boolean>
}

export function PageSettingsModal(props: Props) {
  if (!props.visible) return null
  return <PageSettingsModalInner key={props.pageTitle} {...props} />
}

function PageSettingsModalInner({ visible, onClose, pageTitle, onTitleChange }: Props) {
  const [activeTab, setActiveTab] = useState<'share' | 'bgm'>('share')
  const [settings, setSettings] = useState<PageSettings>(() => loadPageSettings(pageTitle))

  const handleSave = async () => {
    const next = (settings.title || '').trim()
    if (!next) {
      Message.warning('页面标题不能为空')
      return
    }
    const endpoint = (settings.formEndpoint || '').trim()
    if (endpoint && !httpEndpoint(endpoint)) {
      Message.warning('表单接收地址只接受 http 或 https')
      return
    }
    if (next !== pageTitle) {
      const renamed = await onTitleChange?.(next)
      if (renamed === false) return
    }
    savePageSettings(next, { ...settings, title: next, formEndpoint: endpoint })
    if (next !== pageTitle) discardPageSettings(pageTitle)
    Message.success('页面设置已保存')
    onClose()
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconSettings style={{ color: '#165DFF', fontSize: 18 }} />
          <span style={{ fontSize: 16, fontWeight: 700, color: '#1D2129' }}>
            页面全局设置与营销配置
          </span>
          <Tag color="blue">{pageTitle}</Tag>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      onOk={handleSave}
      okText="保存配置"
      cancelText="取消"
      style={{ width: 680, maxWidth: '92vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      <Tabs activeTab={activeTab} onChange={(k) => setActiveTab(k as typeof activeTab)}>
        {/* Tab 1: 微信与社交分享 */}
        <TabPane
          key="share"
          title={
            <span>
              <IconShareAlt style={{ marginRight: 6 }} />
              微信与社交分享 (SEO)
            </span>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#1D2129' }}>
                页面标题 (Title)
              </div>
              <Input
                value={settings.title || ''}
                placeholder="例如：春季焕新 · 电商限时大促"
                onChange={(v) => setSettings((s) => ({ ...s, title: v }))}
              />
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#1D2129' }}>
                分享摘要描述 (Description / WeChat Subtitle)
              </div>
              <Input.TextArea
                value={settings.description || ''}
                placeholder="用于微信朋友圈/好友卡片下方的一两句简要活动说明"
                rows={2}
                onChange={(v) => setSettings((s) => ({ ...s, description: v }))}
              />
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#1D2129' }}>
                分享卡片缩略图 (Share Thumbnail / OG:Image)
              </div>
              <Input
                value={settings.coverImg || ''}
                placeholder="请输入图片完整网络链接（https://…）"
                onChange={(v) => setSettings((s) => ({ ...s, coverImg: v }))}
                style={{ marginBottom: 8 }}
              />
              {settings.coverImg && (
                <div
                  style={{
                    marginTop: 10,
                    padding: 8,
                    background: '#F7F8FA',
                    borderRadius: 6,
                    border: '1px solid #E5E6EB',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <img
                    src={settings.coverImg}
                    alt="分享卡片预览"
                    style={{ width: 72, height: 50, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2129' }}>
                      {settings.title || '微信分享标题预览'}
                    </div>
                    <div style={{ fontSize: 11, color: '#86909C' }}>
                      {settings.description || '微信分享副标题摘要'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#1D2129' }}>
                表单接收地址
              </div>
              <Input
                value={settings.formEndpoint || ''}
                placeholder="https://… 访问者提交时 POST JSON。留空则只在本站预览里收集。"
                onChange={(v) => setSettings((s) => ({ ...s, formEndpoint: v }))}
              />
            </div>
          </div>
        </TabPane>

        {/* Tab 2: 背景音乐 */}
        <TabPane
          key="bgm"
          title={
            <span>
              <IconSound style={{ marginRight: 6 }} />
              背景音乐 (BGM)
            </span>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#1D2129' }}>
                音频网络地址 (MP3 / OGG 音频链接)
              </div>
              <Input
                allowClear
                value={settings.bgMusicUrl || ''}
                placeholder="如 https://example.com/bgm.mp3 留空则关闭背景音乐"
                onChange={(v) => setSettings((s) => ({ ...s, bgMusicUrl: v }))}
                style={{ marginBottom: 8 }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                background: '#F7F8FA',
                borderRadius: 8,
                border: '1px solid #E5E6EB',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2129' }}>
                  访客第一次点击页面后自动循环播放
                </div>
                <div style={{ fontSize: 11, color: '#86909C', marginTop: 2 }}>
                  微信和 iOS 会拦住未经手势的自动播放。打开后，第一次点击页面才开始循环。
                </div>
              </div>
              <Switch
                checked={!!settings.bgMusicAutoPlay}
                onChange={(checked) => setSettings((s) => ({ ...s, bgMusicAutoPlay: checked }))}
              />
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  )
}

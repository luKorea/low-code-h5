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
  IconCloudDownload,
} from '@arco-design/web-react/icon'
import {
  discardPageSettings,
  loadPageSettings,
  savePageSettings,
  type PageSettings,
} from '@/grapes/persistence/storage'
import { httpEndpoint } from '@/grapes/delivery/pageDocument'
import {
  getCustomUploadEndpoint,
  setCustomUploadEndpoint,
} from '@/grapes/persistence/cloudAdapter'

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

const BG_SWATCHES = [
  { label: '透明默认', val: '' },
  { label: '纯净白', val: '#FFFFFF' },
  { label: '浅云灰', val: '#F8FAFC' },
  { label: '暖杏底', val: '#FFF7E8' },
  { label: '节庆红', val: '#FFF1F0' },
  { label: '大屏深空', val: '#060B19' },
]

function PageSettingsModalInner({ visible, onClose, pageTitle, onTitleChange }: Props) {
  const [activeTab, setActiveTab] = useState<'share' | 'bgm' | 'cloud'>('share')
  const [settings, setSettings] = useState<PageSettings>(() => loadPageSettings(pageTitle))
  const [uploadApi, setUploadApi] = useState(() => getCustomUploadEndpoint())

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
    const trimmedUpload = uploadApi.trim()
    if (trimmedUpload && !httpEndpoint(trimmedUpload)) {
      Message.warning('自定义图床上传接口只接受 http 或 https')
      return
    }
    if (next !== pageTitle) {
      const renamed = await onTitleChange?.(next)
      if (renamed === false) return
    }
    savePageSettings(next, { ...settings, title: next, formEndpoint: endpoint })
    setCustomUploadEndpoint(trimmedUpload)
    if (next !== pageTitle) discardPageSettings(pageTitle)
    Message.success('页面与全局配置已保存')
    onClose()
  }

  const isDataCover = (settings.coverImg || '').startsWith('data:')

  return (
    <Modal
      title={
        <div className="studio-modal-title">
          <IconSettings className="studio-modal-title__icon" />
          <span>页面营销与全局扩展设置</span>
          <Tag color="arcoblue" size="small">{pageTitle}</Tag>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      onOk={handleSave}
      okText="保存配置"
      cancelText="取消"
      style={{ width: 760, maxWidth: '94vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      <Tabs activeTab={activeTab} onChange={(k) => setActiveTab(k as typeof activeTab)}>
        <TabPane
          key="share"
          title={
            <span>
              <IconShareAlt style={{ marginRight: 6 }} />
              微信分享与画布外观
            </span>
          }
        >
          <div className="settings-share-layout">
            <div className="settings-share-form">
              <div className="settings-field">
                <label className="settings-field__label">页面标题 (Title / OG:Title)</label>
                <Input
                  value={settings.title || ''}
                  placeholder="例如：春季焕新 · 电商限时大促"
                  onChange={(v) => setSettings((s) => ({ ...s, title: v }))}
                />
              </div>

              <div className="settings-field">
                <label className="settings-field__label">微信分享副标题摘要 (Description)</label>
                <Input.TextArea
                  value={settings.description || ''}
                  placeholder="用于微信好友/群聊转发卡片下方的两行摘要"
                  rows={2}
                  onChange={(v) => setSettings((s) => ({ ...s, description: v }))}
                />
              </div>

              <div className="settings-field">
                <label className="settings-field__label">分享缩略图公网链接 (OG:Image)</label>
                <Input
                  value={settings.coverImg || ''}
                  placeholder="https://...（微信爬虫仅支持 https 公网图）"
                  onChange={(v) => setSettings((s) => ({ ...s, coverImg: v }))}
                />
                {isDataCover && (
                  <span className="settings-field__warn">
                    注意：Base64 内嵌图无法被微信服务器抓取，建议填写 https 外链。
                  </span>
                )}
              </div>

              <div className="settings-field">
                <label className="settings-field__label">页面全局背景色</label>
                <div className="settings-swatch-bar">
                  {BG_SWATCHES.map((sw) => {
                    const active = (settings.bgColor || '') === sw.val
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        className={`settings-swatch-chip${active ? ' is-active' : ''}`}
                        onClick={() => setSettings((s) => ({ ...s, bgColor: sw.val }))}
                      >
                        <span
                          className="settings-swatch-chip__dot"
                          style={{
                            background:
                              sw.val ||
                              'repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px',
                          }}
                        />
                        {sw.label}
                      </button>
                    )
                  })}
                  <Input
                    size="mini"
                    value={settings.bgColor || ''}
                    placeholder="#060B19"
                    onChange={(v) => setSettings((s) => ({ ...s, bgColor: v }))}
                    style={{ width: 110 }}
                  />
                </div>
              </div>
            </div>

            {/* 右侧：1:1 微信聊天转发卡片实时仿真器 */}
            <div className="wechat-sim">
              <div className="wechat-sim__label">微信群聊转发效果实时仿真</div>
              <div className="wechat-sim__chat">
                <div className="wechat-sim__avatar">运</div>
                <div className="wechat-sim__card">
                  <div className="wechat-sim__card-title">
                    {settings.title || pageTitle || '未命名活动页面'}
                  </div>
                  <div className="wechat-sim__card-body">
                    <div className="wechat-sim__card-desc">
                      {settings.description || '欢迎参与活动，精彩福利等你开启！'}
                    </div>
                    <div className="wechat-sim__card-thumb">
                      {settings.coverImg ? (
                        <img src={settings.coverImg} alt="封面预览" />
                      ) : (
                        <span>H5</span>
                      )}
                    </div>
                  </div>
                  <div className="wechat-sim__card-foot">LowCode H5 活动中心</div>
                </div>
              </div>
            </div>
          </div>
        </TabPane>

        <TabPane
          key="bgm"
          title={
            <span>
              <IconSound style={{ marginRight: 6 }} />
              背景音乐 (BGM)
            </span>
          }
        >
          <div className="settings-stack">
            <div className="settings-field">
              <label className="settings-field__label">音频直链地址 (MP3 / OGG)</label>
              <Input
                allowClear
                value={settings.bgMusicUrl || ''}
                placeholder="https://example.com/bgm.mp3（留空关闭右上角旋转唱片挂件）"
                onChange={(v) => setSettings((s) => ({ ...s, bgMusicUrl: v }))}
              />
            </div>

            <div className="settings-toggle-card">
              <div>
                <div className="settings-toggle-card__title">访客首次触屏后自动循环播放</div>
                <div className="settings-toggle-card__desc">
                  兼容 iOS Safari 与微信内置浏览器策略（包含 WeixinJSBridge 自动唤醒支持）。
                </div>
              </div>
              <Switch
                checked={!!settings.bgMusicAutoPlay}
                onChange={(checked) => setSettings((s) => ({ ...s, bgMusicAutoPlay: checked }))}
              />
            </div>
          </div>
        </TabPane>

        <TabPane
          key="cloud"
          title={
            <span>
              <IconCloudDownload style={{ marginRight: 6 }} />
              数据 Webhook 与云端接口
            </span>
          }
        >
          <div className="settings-stack">
            <div className="settings-field">
              <label className="settings-field__label">表单提交接收 Webhook (POST JSON)</label>
              <Input
                allowClear
                value={settings.formEndpoint || ''}
                placeholder="https://your-api.example.com/collect（留空默认保存在浏览器本地线索池）"
                onChange={(v) => setSettings((s) => ({ ...s, formEndpoint: v }))}
              />
              <span className="settings-field__hint">
                访客在导出的 HTML 中提交表单通过必填校验后，将以 POST JSON 推送至该接口（需目标接口开启 CORS）。
              </span>
            </div>

            <div className="settings-field">
              <label className="settings-field__label">自定义图床上传接口 (可选可插拔扩展)</label>
              <Input
                allowClear
                value={uploadApi}
                placeholder="https://your-oss-api.example.com/upload（留空默认客户端 WebP 智能内嵌）"
                onChange={setUploadApi}
              />
              <span className="settings-field__hint">
                保持留空即可 100% 纯前端免服务器运行；若后续接入自建 OSS/Cloudflare R2（接收 FormData file 字段并返回 <code>{`{"url":"https://..."}`}</code>），填入后全站上传自动切换为 CDN 外链。
              </span>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  )
}

import { useMemo, useRef, useState } from 'react'
import {
  Layout,
  Menu,
  Button,
  Input,
  Space,
  Tooltip,
  Tabs,
  Message,
  Dropdown,
  Typography,
  Select,
} from '@arco-design/web-react'
import {
  IconApps,
  IconUnorderedList,
  IconImage,
  IconUndo,
  IconRedo,
  IconDesktop,
  IconMobile,
  IconEye,
  IconCode,
  IconUpload,
  IconDownload,
  IconStar,
  IconMore,
  IconSettings,
  IconRefresh,
  IconSearch,
  IconLaunch,
} from '@arco-design/web-react/icon'

import { LayoutFlexTools } from './LayoutFlexTools'
import { ArcoSelectBridge } from './ArcoSelectBridge'
import { CssInputPanel } from './CssInputPanel'
import { TITLE_DEFAULT, useGrapesEditor, type DeviceId, type LeftPanel } from './useGrapesEditor'

const { Header, Sider, Content } = Layout
const MenuItem = Menu.Item
const TabPane = Tabs.TabPane

const SITE_TITLE = 'LowCode H5 站点'

const DEVICE_SIZE: Record<DeviceId, string> = {
  mobile: '375 × 812',
  tablet: '768 × 1024',
  desktop: '1024 × 768',
}

export function GrapesEditor() {
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const blocksRef = useRef<HTMLDivElement | null>(null)
  const layersRef = useRef<HTMLDivElement | null>(null)
  const assetsRef = useRef<HTMLDivElement | null>(null)
  const stylesRef = useRef<HTMLDivElement | null>(null)
  const traitsRef = useRef<HTMLDivElement | null>(null)
  const selectorsRef = useRef<HTMLDivElement | null>(null)
  const shellRef = useRef<HTMLDivElement | null>(null)
  const canvasHostRef = useRef<HTMLDivElement | null>(null)

  const [leftPanel, setLeftPanel] = useState<LeftPanel>('blocks')
  const [rightTab, setRightTab] = useState<'style' | 'traits'>('style')
  const [blockQuery, setBlockQuery] = useState('')
  const blocksEmptyRef = useRef<HTMLDivElement | null>(null)

  const {
    ready,
    liveEditor,
    canUndo,
    canRedo,
    device,
    title,
    saveStatus,
    selectedLabel,
    getEditor,
    onDevice,
    switchPage,
    onSave,
    onPublish,
    onPreview,
    onPreviewInTab,
    onExportHtml,
    onExportJson,
    onImportJson,
    onResetSample,
    refreshCanvas,
  } = useGrapesEditor({
    canvasRef,
    blocksRef,
    layersRef,
    assetsRef,
    stylesRef,
    traitsRef,
    selectorsRef,
    shellRef,
    canvasHostRef,
  })

  const leftOpen = leftPanel !== null

  const filterBlocks = (q: string) => {
    setBlockQuery(q)
    const query = q.trim().toLowerCase()
    // DOM filter on rendered dense cards
    const root = blocksRef.current
    if (root) {
      let anyVisible = false
      root.querySelectorAll('.gjs-block').forEach((node) => {
        const el = node as HTMLElement
        const label = (el.textContent || '').toLowerCase()
        const show = !query || label.includes(query)
        if (show) anyVisible = true
        el.style.display = show ? '' : 'none'
      })
      if (blocksEmptyRef.current) {
        blocksEmptyRef.current.style.display = anyVisible ? 'none' : 'flex'
      }
    }
  }

  const toggleLeft = (panel: Exclude<LeftPanel, null>) => {
    setLeftPanel((cur) => (cur === panel ? null : panel))
  }

  const leftTitle = useMemo(() => {
    if (leftPanel === 'blocks') return '组件列表'
    if (leftPanel === 'layers') return '结构'
    if (leftPanel === 'assets') return '资源'
    return ''
  }, [leftPanel])

  const moreMenu = (
    <Menu
      style={{ width: 180 }}
      onClickMenuItem={(key: string) => {
        if (key === 'save') onSave()
        if (key === 'sample') onResetSample()
        if (key === 'import') onImportJson()
        if (key === 'export-json') onExportJson()
        if (key === 'export-html') onExportHtml()
        if (key === 'preview-tab') onPreviewInTab()
      }}
    >
      <MenuItem key="save">
        <IconDownload style={{ marginRight: 8 }} />
        保存到本地
      </MenuItem>
      <MenuItem key="sample">
        <IconStar style={{ marginRight: 8 }} />
        加载示例页
      </MenuItem>
      <MenuItem key="preview-tab">
        <IconEye style={{ marginRight: 8 }} />
        本页打开预览
      </MenuItem>
      <MenuItem key="import">
        <IconUpload style={{ marginRight: 8 }} />
        导入项目 JSON
      </MenuItem>
      <MenuItem key="export-json">
        <IconCode style={{ marginRight: 8 }} />
        导出项目 JSON
      </MenuItem>
      <MenuItem key="export-html">
        <IconDownload style={{ marginRight: 8 }} />
        导出 HTML
      </MenuItem>
    </Menu>
  )

  const saveHint =
    saveStatus === 'saving' ? '保存中...' : saveStatus === 'saved' ? '已保存' : '草稿'

  return (
    <Layout
      ref={shellRef}
      className={`editor-shell editor-shell--light editor-shell--${device}`}
    >
      <Header className="editor-header">
        <div className="editor-header__left">
          <div className="editor-site">
            <span className="editor-logo" aria-hidden>
              H5
            </span>
            <span className="editor-site__title">{SITE_TITLE}</span>
            <Select
              size="mini"
              className="editor-page-switch"
              value={title || TITLE_DEFAULT}
              onChange={(v) => switchPage(String(v || TITLE_DEFAULT))}
              options={[
                { label: '春季焕新活动页', value: '春季焕新活动页' },
                { label: '空白活动页', value: '空白活动页' },
                ...(title &&
                title !== '春季焕新活动页' &&
                title !== '空白活动页'
                  ? [{ label: title, value: title }]
                  : []),
              ]}
              triggerProps={{ autoAlignPopupWidth: false, position: 'bl' }}
              style={{ width: 168 }}
              showSearch={false}
              getPopupContainer={() => document.body}
            />
            <button
              type="button"
              className={`editor-save-hint editor-save-hint--${saveStatus}`}
              onClick={onSave}
              style={{ background: 'transparent', border: 0, cursor: 'pointer', padding: 0 }}
            >
              {saveHint}
            </button>
          </div>
        </div>

        <div className="editor-header__center">
          <Space size={4}>
            <Tooltip content="撤销">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconUndo />}
                disabled={!ready || !canUndo}
                onClick={() => getEditor()?.runCommand('core:undo')}
              />
            </Tooltip>
            <Tooltip content="重做">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconRedo />}
                disabled={!ready || !canRedo}
                onClick={() => getEditor()?.runCommand('core:redo')}
              />
            </Tooltip>
            <Tooltip content="刷新画布">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconRefresh />}
                disabled={!ready}
                onClick={refreshCanvas}
              />
            </Tooltip>
          </Space>

          <div className="editor-header__divider" />

          <div className="editor-device-toggle">
            <Tooltip content="手机 H5">
              <button
                type="button"
                className={`editor-device-toggle__btn${device === 'mobile' ? ' is-active' : ''}`}
                onClick={() => onDevice('mobile')}
              >
                <IconMobile />
                <span>手机</span>
              </button>
            </Tooltip>
            <Tooltip content="平板">
              <button
                type="button"
                className={`editor-device-toggle__btn${device === 'tablet' ? ' is-active' : ''}`}
                onClick={() => onDevice('tablet')}
              >
                <span>平板</span>
              </button>
            </Tooltip>
            <Tooltip content="桌面">
              <button
                type="button"
                className={`editor-device-toggle__btn${device === 'desktop' ? ' is-active' : ''}`}
                onClick={() => onDevice('desktop')}
              >
                <IconDesktop />
                <span>PC</span>
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="editor-header__right">
          <Space size={4}>
            <Dropdown droplist={moreMenu} position="br" trigger="click">
              <Button className="editor-chrome-btn" type="text" size="mini" icon={<IconMore />} />
            </Dropdown>
            <Tooltip content="示例页">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconStar />}
                onClick={onResetSample}
              />
            </Tooltip>
            <Tooltip content="设置">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconSettings />}
                onClick={() => Message.info('设置：本地存储演示版')}
              />
            </Tooltip>
          </Space>
          <div className="editor-header__divider" />
          <Space size={8}>
            <Button
              className="editor-btn-ghost"
              size="small"
              icon={<IconEye />}
              onClick={onPreview}
            >
              预览
            </Button>
            <Button type="primary" size="small" icon={<IconLaunch />} onClick={onPublish}>
              立即发布
            </Button>
          </Space>
        </div>
      </Header>

      <Layout className="editor-body">
        <Sider className="editor-rail" width={64} collapsedWidth={64} collapsible={false}>
          <div className="editor-rail__nav">
            {(
              [
                { key: 'blocks', label: '组件', icon: <IconApps /> },
                { key: 'layers', label: '结构', icon: <IconUnorderedList /> },
                { key: 'assets', label: '资源', icon: <IconImage /> },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                className={`editor-rail__item${leftPanel === item.key ? ' is-active' : ''}`}
                onClick={() => toggleLeft(item.key)}
              >
                <span className="editor-rail__icon">{item.icon}</span>
                <span className="editor-rail__label">{item.label}</span>
              </button>
            ))}
          </div>
        </Sider>

        <Sider
          className="editor-left"
          width={leftOpen ? 280 : 0}
          collapsedWidth={0}
          collapsible={false}
          style={{
            overflow: leftOpen ? 'visible' : 'hidden',
            borderRightWidth: leftOpen ? 1 : 0,
          }}
        >
          <div className="editor-left__head">
            <span className="editor-left__title">{leftTitle}</span>
            {leftPanel === 'assets' && (
              <span className="editor-assets-hint">点击缩略图插入页面</span>
            )}
          </div>
          {leftPanel === 'blocks' && (
            <div className="editor-left__search">
              <Input
                size="small"
                allowClear
                prefix={<IconSearch />}
                placeholder="请输入组件名称"
                value={blockQuery}
                onChange={filterBlocks}
              />
            </div>
          )}
          <div className="editor-left__body">
            <div
              className={`gjs-mount gjs-mount--blocks${leftPanel !== 'blocks' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
              ref={blocksRef}
            />
            {leftPanel === 'blocks' && (
              <div
                ref={blocksEmptyRef}
                className="editor-blocks-empty"
                style={{ display: 'none' }}
              >
                没有匹配的组件，换个关键词试试
              </div>
            )}
            <div
              className={`gjs-mount${leftPanel !== 'layers' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
              ref={layersRef}
            />
            <div
              className={`gjs-mount${leftPanel !== 'assets' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
              ref={assetsRef}
            />
          </div>
        </Sider>

        <Content className="editor-canvas" ref={canvasHostRef}>
          <div ref={canvasRef} className="editor-canvas__host" />
          {!ready && (
            <div className="editor-loading">
              <Typography.Text type="secondary">正在加载编辑器…</Typography.Text>
            </div>
          )}
        </Content>

        <Sider className="editor-right" width={300} collapsible={false}>
          <div className="editor-right__tabs">
            <Tabs
              type="line"
              size="small"
              activeTab={rightTab}
              onChange={(key) => setRightTab(key as 'style' | 'traits')}
            >
              <TabPane key="traits" title="属性" />
              <TabPane key="style" title="样式" />
            </Tabs>
          </div>
          <div className="editor-right__body">
            <ArcoSelectBridge editor={liveEditor} ready={ready} />
            <div
              className={`editor-right__pane editor-right__pane--style${
                rightTab !== 'style' ? ' is-pane-hidden' : ''
              }`}
            >
              <LayoutFlexTools editor={liveEditor} ready={ready} />
              <div
                ref={selectorsRef}
                className="gjs-mount gjs-mount--light gjs-mount--selectors"
                style={{ flex: '0 0 auto' }}
              />
              <CssInputPanel editor={liveEditor} ready={ready} />
              {/* StyleManager 保持挂载以保留内部状态，但不再展示（改用上面的直接 CSS 输入） */}
              <div
                ref={stylesRef}
                className="gjs-mount gjs-mount--light gjs-mount--styles is-hidden-mount"
                style={{ flex: '0 0 auto', minHeight: 0 }}
              />
            </div>
            <div
              className={`editor-right__pane editor-right__pane--traits${
                rightTab !== 'traits' ? ' is-pane-hidden' : ''
              }`}
            >
              <div className="editor-right__section-label">组件属性</div>
              <div className="editor-traits-hint">
                {selectedLabel
                  ? `当前选中：${selectedLabel}（可编辑下方属性）`
                  : '请在画布中选择一个组件'}
              </div>
              <div
                ref={traitsRef}
                className="gjs-mount gjs-mount--light gjs-mount--traits"
                style={{ flex: 1, minHeight: 0 }}
              />
            </div>
          </div>
        </Sider>
      </Layout>

      <div className="editor-footer">
        <div className="editor-footer__left">
          <button
            type="button"
            className="editor-footer__logic"
            onClick={() => Message.info('逻辑面板：H5 演示版暂未接入')}
          >
            逻辑面板
          </button>
          <span className="editor-footer__device">{DEVICE_SIZE[device]}</span>
        </div>
        <div className="editor-footer__crumb">
          给 <strong>{selectedLabel}</strong> 设计样式
        </div>
      </div>
    </Layout>
  )
}

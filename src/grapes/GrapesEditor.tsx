import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Layout,
  Menu,
  Button,
  Input,
  Space,
  Tooltip,
  Tabs,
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
  IconLeft,
  IconRight,
  IconThunderbolt,
  IconPlus,
  IconEdit,
} from '@arco-design/web-react/icon'

import { ArcoSelectBridge } from './ArcoSelectBridge'
import { CssInputPanel } from './CssInputPanel'
import { TraitVisualExtras } from './TraitVisualExtras'
import { AssetLibraryPanel } from './AssetLibraryPanel'
import { CustomAssetModal } from './CustomAssetModal'
import { LogicDataPanel } from './LogicDataPanel'
import { QrCodePreviewModal } from './QrCodePreviewModal'
import { PageSettingsModal } from './PageSettingsModal'
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal'
import { TITLE_DEFAULT, useGrapesEditor, type DeviceId, type LeftPanel } from './useGrapesEditor'

const { Header, Sider, Content } = Layout
const MenuItem = Menu.Item
const TabPane = Tabs.TabPane

const SITE_TITLE = 'LowCode H5 站点'
const BUILTIN_PAGE_NAMES = ['圣诞狂欢活动页', '春季焕新活动页', '空白活动页'] as const

function pageOptions(title: string, customPages: string[]) {
  const builtin = new Set<string>(BUILTIN_PAGE_NAMES)
  const extra = customPages.filter((name) => !builtin.has(name))
  const current =
    title && !builtin.has(title) && !extra.includes(title) ? [title] : []
  return [...BUILTIN_PAGE_NAMES, ...extra, ...current].map((name) => ({
    label: name,
    value: name,
  }))
}

function PageNameField({
  title,
  customPages,
  onSwitch,
  onRename,
}: {
  title: string
  customPages: string[]
  onSwitch: (next: string) => void
  onRename: (next: string) => Promise<boolean>
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const committing = useRef(false)

  useEffect(() => {
    if (!editing) setDraft(title)
  }, [editing, title])

  const commit = async () => {
    if (committing.current) return
    committing.current = true
    try {
      const next = draft.trim()
      if (!next || next === title) {
        setDraft(title)
        setEditing(false)
        return
      }
      const renamed = await onRename(next)
      if (renamed) setEditing(false)
    } finally {
      committing.current = false
    }
  }

  if (editing) {
    return (
      <Input
        className="editor-page-name__input"
        size="mini"
        value={draft}
        autoFocus
        maxLength={40}
        aria-label="页面名称"
        onChange={setDraft}
        onPressEnter={() => void commit()}
        onBlur={() => void commit()}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          committing.current = true
          setDraft(title)
          setEditing(false)
          queueMicrotask(() => {
            committing.current = false
          })
        }}
      />
    )
  }

  return (
    <div className="editor-page-name">
      <Select
        size="mini"
        className="editor-page-switch"
        value={title || TITLE_DEFAULT}
        onChange={(value) => onSwitch(String(value || TITLE_DEFAULT))}
        options={pageOptions(title, customPages)}
        triggerProps={{ autoAlignPopupWidth: false, position: 'bl' }}
        style={{ width: 156 }}
        showSearch={false}
        getPopupContainer={() => document.body}
      />
      <Tooltip content="重命名当前页">
        <Button
          className="editor-chrome-btn"
          type="text"
          size="mini"
          icon={<IconEdit />}
          aria-label="重命名当前页"
          onClick={() => {
            setDraft(title)
            setEditing(true)
          }}
        />
      </Tooltip>
    </div>
  )
}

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
  const [rightOpen, setRightOpen] = useState(true)
  const [rightTab, setRightTab] = useState<'style' | 'traits'>('style')
  const [blockQuery, setBlockQuery] = useState('')
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false)
  const blocksEmptyRef = useRef<HTMLDivElement | null>(null)

  const {
    ready,
    liveEditor,
    canUndo,
    canRedo,
    device,
    title,
    customPages,
    saveStatus,
    selectedLabel,
    getEditor,
    onDevice,
    switchPage,
    createBlankPage,
    onSave,
    onPublish,
    onPreview,
    onPreviewInTab,
    onExportHtml,
    onExportJson,
    onImportJson,
    onResetSample,
    refreshCanvas,
    assetModalOpen,
    assetModalTarget,
    closeAssetModal,
    logicModalOpen,
    openLogicModal,
    closeLogicModal,
    qrModalOpen,
    openQrModal,
    closeQrModal,
    settingsModalOpen,
    openSettingsModal,
    closeSettingsModal,
    onTitleChange,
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

  // 左右侧栏展开/收起时重新自适应画布居中缩放
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 60)
    return () => window.clearTimeout(timer)
  }, [leftOpen, rightOpen])

  // 组件列表分类标题支持点击折叠/展开（修复图 10 点击分类无反应的问题）
  useEffect(() => {
    const root = blocksRef.current
    if (!root) return
    const onBlockRootClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const titleEl = target?.closest('.gjs-block-category .gjs-title') as HTMLElement | null
      if (!titleEl) return
      const catEl = titleEl.closest('.gjs-block-category') as HTMLElement | null
      if (!catEl) return
      const isClosed = catEl.classList.toggle('is-cat-collapsed')
      catEl.classList.toggle('gjs-open', !isClosed)
      const blocksC = catEl.querySelector<HTMLElement>('.gjs-blocks-c')
      if (blocksC) {
        blocksC.style.display = isClosed ? 'none' : ''
      }
    }
    root.addEventListener('click', onBlockRootClick)
    return () => root.removeEventListener('click', onBlockRootClick)
  }, [ready])

  const filterBlocks = (q: string) => {
    setBlockQuery(q)
    const query = q.trim().toLowerCase()
    const root = blocksRef.current
    if (root) {
      let anyVisible = false
      root.querySelectorAll('.gjs-block').forEach((node) => {
        const el = node as HTMLElement
        const label = (el.textContent || '').toLowerCase()
        const show = !query || label.includes(query)
        if (show) anyVisible = true
        el.classList.toggle('is-hidden', !show)
        if (show) el.style.removeProperty('display')
        else el.style.setProperty('display', 'none', 'important')
      })
      root.querySelectorAll('.gjs-block-category').forEach((catNode) => {
        const catEl = catNode as HTMLElement
        const hasVisible = Array.from(catEl.querySelectorAll('.gjs-block')).some(
          (b) => !b.classList.contains('is-hidden'),
        )
        catEl.classList.toggle('is-hidden', !hasVisible)
        if (hasVisible) {
          catEl.style.removeProperty('display')
          if (query) {
            catEl.classList.remove('is-cat-collapsed')
            const blocksC = catEl.querySelector<HTMLElement>('.gjs-blocks-c')
            if (blocksC) blocksC.style.display = ''
          }
        } else {
          catEl.style.setProperty('display', 'none', 'important')
        }
      })
      root.classList.toggle('is-hidden', !anyVisible && !!query)
      if (blocksEmptyRef.current) {
        blocksEmptyRef.current.style.display = anyVisible ? 'none' : 'flex'
      }
    }
  }

  useEffect(() => {
    if (ready && leftPanel === 'blocks' && blockQuery) {
      filterBlocks(blockQuery)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, leftPanel])

  const toggleLeft = (panel: Exclude<LeftPanel, null>) => {
    setLeftPanel((cur) => (cur === panel ? null : panel))
  }

  const leftTitle = useMemo(() => {
    if (leftPanel === 'blocks') return '组件列表'
    if (leftPanel === 'layers') return '页面结构'
    if (leftPanel === 'assets') return '图片资源库'
    return ''
  }, [leftPanel])

  const moreMenu = (
    <Menu
      style={{ width: 180 }}
      onClickMenuItem={(key: string) => {
        if (key === 'save') onSave()
        if (key === 'sample') onResetSample()
        if (key === 'qr') openQrModal()
        if (key === 'logic') openLogicModal()
        if (key === 'settings') openSettingsModal()
        if (key === 'shortcuts') setShortcutsModalOpen(true)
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
      <MenuItem key="qr">
        <IconMobile style={{ marginRight: 8 }} />
        真机扫码预览
      </MenuItem>
      <MenuItem key="logic">
        <IconUnorderedList style={{ marginRight: 8 }} />
        表单与逻辑面板
      </MenuItem>
      <MenuItem key="settings">
        <IconSettings style={{ marginRight: 8 }} />
        页面营销设置
      </MenuItem>
      <MenuItem key="shortcuts">
        <IconThunderbolt style={{ marginRight: 8 }} />
        快捷键秘籍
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
            <PageNameField
              title={title}
              customPages={customPages}
              onSwitch={switchPage}
              onRename={onTitleChange}
            />
            <Tooltip content="新建空白页面">
              <Button
                size="mini"
                type="secondary"
                icon={<IconPlus />}
                onClick={() => createBlankPage()}
              >
                新建空白页
              </Button>
            </Tooltip>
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
            <Tooltip content="预览宽度 375。样式不分端，导出仍是这一套。">
              <button
                type="button"
                className={`editor-device-toggle__btn${device === 'mobile' ? ' is-active' : ''}`}
                onClick={() => onDevice('mobile')}
              >
                <IconMobile />
                <span>手机</span>
              </button>
            </Tooltip>
            <Tooltip content="预览宽度 768。只改画布宽度，不会生成媒体查询。">
              <button
                type="button"
                className={`editor-device-toggle__btn${device === 'tablet' ? ' is-active' : ''}`}
                onClick={() => onDevice('tablet')}
              >
                <span>平板</span>
              </button>
            </Tooltip>
            <Tooltip content="预览宽度 1024。只改画布宽度，不会生成媒体查询。">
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
            <Tooltip content="快捷键秘籍">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconThunderbolt />}
                onClick={() => setShortcutsModalOpen(true)}
              />
            </Tooltip>
            <Tooltip content="设置">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconSettings />}
                onClick={openSettingsModal}
              />
            </Tooltip>
          </Space>
          <div className="editor-header__divider" />
          <Space size={8}>
            <Button
              className="editor-btn-ghost"
              size="small"
              icon={<IconMobile />}
              onClick={openQrModal}
            >
              真机扫码
            </Button>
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
            <Tooltip content="收起左侧面板" mini>
              <button
                type="button"
                className="editor-pane-collapse-btn"
                aria-label="收起左侧面板"
                onClick={() => setLeftPanel(null)}
              >
                <IconLeft />
              </button>
            </Tooltip>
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
            {/* 重构后的现代化 React 资源库面板 */}
            <div
              className={`gjs-mount gjs-mount--assets-custom${leftPanel !== 'assets' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <AssetLibraryPanel editor={liveEditor} ready={ready} />
            </div>
            {/* 保留原生挂载点隐藏供底层 API 兼容 */}
            <div ref={assetsRef} className="is-hidden-mount" style={{ display: 'none' }} />
          </div>
        </Sider>

        <Content className="editor-canvas" ref={canvasHostRef}>
          {/* 左右侧栏悬浮快捷折叠/展开把手 */}
          {!leftOpen && (
            <Tooltip content="展开左侧面板" position="right" mini>
              <button
                type="button"
                className="editor-edge-toggle editor-edge-toggle--left"
                aria-label="展开左侧面板"
                onClick={() => setLeftPanel('blocks')}
              >
                <IconRight />
              </button>
            </Tooltip>
          )}
          {!rightOpen && (
            <Tooltip content="展开右侧属性/样式面板" position="left" mini>
              <button
                type="button"
                className="editor-edge-toggle editor-edge-toggle--right"
                aria-label="展开右侧面板"
                onClick={() => setRightOpen(true)}
              >
                <IconLeft />
              </button>
            </Tooltip>
          )}
          <div ref={canvasRef} className="editor-canvas__host" />
          {!ready && (
            <div className="editor-loading">
              <Typography.Text type="secondary">正在加载编辑器…</Typography.Text>
            </div>
          )}
        </Content>

        <Sider
          className="editor-right"
          width={rightOpen ? 320 : 0}
          collapsedWidth={0}
          collapsible={false}
          style={{
            overflow: rightOpen ? 'visible' : 'hidden',
            borderLeftWidth: rightOpen ? 1 : 0,
          }}
        >
          <div className="editor-right__head-bar">
            <div className="editor-right__tabs">
              <Tabs
                type="line"
                size="small"
                activeTab={rightTab}
                onChange={(key) => setRightTab(key as 'style' | 'traits')}
              >
                <TabPane key="traits" title="属性" />
                <TabPane key="style" title="样式 (CSS)" />
              </Tabs>
            </div>
            <Tooltip content="收起右侧面板" position="left" mini>
              <button
                type="button"
                className="editor-pane-collapse-btn editor-right__collapse-btn"
                aria-label="收起右侧面板"
                onClick={() => setRightOpen(false)}
              >
                <IconRight />
              </button>
            </Tooltip>
          </div>
          <div className="editor-right__body">
            <ArcoSelectBridge editor={liveEditor} ready={ready} />
            <div
              className={`editor-right__pane editor-right__pane--style${
                rightTab !== 'style' ? ' is-pane-hidden' : ''
              }`}
            >
              {/* 统一的一体化智能 CSS 样式编辑器（内含类名、伪类状态、快捷布局预设、自动格式化、代码补全） */}
              <CssInputPanel editor={liveEditor} ready={ready} />
              {/* 原生 SelectorManager 与 StyleManager 保持隐藏挂载以维护 Grapes 内部状态 */}
              <div
                ref={selectorsRef}
                className="gjs-mount gjs-mount--light gjs-mount--selectors is-hidden-mount"
                style={{ display: 'none' }}
              />
              <div
                ref={stylesRef}
                className="gjs-mount gjs-mount--light gjs-mount--styles is-hidden-mount"
                style={{ display: 'none' }}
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
              {/* 可视化图片缩略图预览卡片 / 轮播图多帧可视化管理器 */}
              <TraitVisualExtras editor={liveEditor} ready={ready} />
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
            onClick={openLogicModal}
          >
            逻辑面板
          </button>
          <span className="editor-footer__device">{DEVICE_SIZE[device]}</span>
        </div>
        <div className="editor-footer__crumb">
          给 <strong>{selectedLabel}</strong> 设计样式
        </div>
      </div>
      <CustomAssetModal
        visible={assetModalOpen}
        onClose={closeAssetModal}
        editor={liveEditor}
        target={assetModalTarget}
      />
      <LogicDataPanel
        visible={logicModalOpen}
        onClose={closeLogicModal}
        editor={liveEditor}
        pageTitle={title}
      />
      <QrCodePreviewModal
        visible={qrModalOpen}
        onClose={closeQrModal}
        pageTitle={title}
      />
      <PageSettingsModal
        visible={settingsModalOpen}
        onClose={closeSettingsModal}
        pageTitle={title}
        onTitleChange={onTitleChange}
      />
      <KeyboardShortcutsModal
        visible={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
    </Layout>
  )
}

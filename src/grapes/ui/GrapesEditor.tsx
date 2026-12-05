import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Layout,
  Menu,
  Button,
  Input,
  Space,
  Tooltip,
  Dropdown,
  Select,
  Popconfirm,
  Tag,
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
  IconDelete,
  IconUp,
  IconMoon,
  IconSun,
} from '@arco-design/web-react/icon'

import { ArcoSelectBridge } from '@/grapes/ui/inspector/ArcoSelectBridge'
import { CssInputPanel } from '@/grapes/ui/inspector/CssInputPanel'
import { TraitVisualExtras } from '@/grapes/ui/inspector/TraitVisualExtras'
import { AssetLibraryPanel } from '@/grapes/ui/panels/AssetLibraryPanel'
import { CustomAssetModal } from '@/grapes/ui/modals/CustomAssetModal'
import { LogicDataPanel } from '@/grapes/ui/modals/LogicDataPanel'
import { QrCodePreviewModal } from '@/grapes/ui/modals/QrCodePreviewModal'
import { PageSettingsModal } from '@/grapes/ui/modals/PageSettingsModal'
import { KeyboardShortcutsModal } from '@/grapes/ui/modals/KeyboardShortcutsModal'
import { TemplateCenterModal } from '@/grapes/ui/modals/TemplateCenterModal'
import { TemplateSidebarPanel } from '@/grapes/ui/panels/TemplateSidebarPanel'
import { SavedBlocksPanel } from '@/grapes/ui/panels/SavedBlocksPanel'
import { LayerTreePanel } from '@/grapes/ui/panels/LayerTreePanel'
import { CanvasContextMenu } from '@/grapes/ui/overlays/CanvasContextMenu'
import { CommandPaletteModal } from '@/grapes/ui/modals/CommandPaletteModal'
import { syncFoldLineOverlay } from '@/grapes/engine/canvasStage'
import { BUILTIN_TEMPLATE_TITLES, STUDIO_TEMPLATES } from '@/grapes/templates/registry'
import { TITLE_DEFAULT, useGrapesEditor, type DeviceId, type LeftPanel } from './useGrapesEditor'

const { Header, Sider, Content } = Layout
const MenuItem = Menu.Item

const SITE_TITLE = 'LowCode Studio'
const STORAGE_STUDIO_THEME = 'lowcode-h5-studio-theme'
const BUILTIN_SET = BUILTIN_TEMPLATE_TITLES

const TemplateRailIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M3 9h18M9 21V9" />
  </svg>
)

const BLOCK_CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: '基础', label: '基础' },
  { key: 'H5 组件', label: '营销' },
  { key: '数据图表', label: '图表' },
  { key: '表单', label: '表单' },
] as const

function pageOptions(title: string, customPages: string[]) {
  const extra = customPages.filter((name) => !BUILTIN_SET.has(name))
  const current =
    title && !BUILTIN_SET.has(title) && !extra.includes(title) ? [title] : []
  return [
    ...STUDIO_TEMPLATES.map((tpl) => ({
      label: `${tpl.defaultDevice === 'desktop' ? '🖥 ' : '✦ '}${tpl.pageTitle}`,
      value: tpl.pageTitle,
    })),
    ...[...extra, ...current].map((name) => ({ label: name, value: name })),
  ]
}

function PageNameField({
  title,
  customPages,
  onSwitch,
  onRename,
  onCreate,
  onDelete,
}: {
  title: string
  customPages: string[]
  onSwitch: (next: string) => void
  onRename: (next: string) => Promise<boolean>
  onCreate: () => void
  onDelete: (name: string) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const committing = useRef(false)
  const isCustomPage = !BUILTIN_SET.has(title)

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
      <div className="studio-page-pill studio-page-pill--editing">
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
      </div>
    )
  }

  return (
    <div className="studio-page-pill">
      <Select
        size="mini"
        className="editor-page-switch"
        value={title || TITLE_DEFAULT}
        onChange={(value) => onSwitch(String(value || TITLE_DEFAULT))}
        options={pageOptions(title, customPages)}
        triggerProps={{ autoAlignPopupWidth: false, position: 'bl' }}
        style={{ width: 148 }}
        showSearch={false}
        getPopupContainer={() => document.body}
      />
      <Tooltip content="重命名当前页" mini>
        <button
          type="button"
          className="studio-pill-icon-btn"
          aria-label="重命名当前页"
          onClick={() => {
            setDraft(title)
            setEditing(true)
          }}
        >
          <IconEdit />
        </button>
      </Tooltip>
      <Tooltip content="新建空白页面" mini>
        <button
          type="button"
          className="studio-pill-icon-btn"
          aria-label="新建空白页面"
          onClick={onCreate}
        >
          <IconPlus />
        </button>
      </Tooltip>
      {isCustomPage && (
        <Popconfirm
          title={`确定删除页面「${title}」吗？`}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ status: 'danger' }}
          onOk={() => onDelete(title)}
        >
          <Tooltip content="删除当前自定义页" mini>
            <button
              type="button"
              className="studio-pill-icon-btn studio-pill-icon-btn--danger"
              aria-label="删除当前自定义页"
            >
              <IconDelete />
            </button>
          </Tooltip>
        </Popconfirm>
      )}
    </div>
  )
}

const DEVICE_META: Record<DeviceId, { label: string; size: string }> = {
  mobile: { label: '手机', size: '375 × 812' },
  tablet: { label: '平板', size: '768 × 1024' },
  desktop: { label: '大屏', size: '1024 × 768' },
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
  const [rightTab, setRightTab] = useState<'style' | 'traits'>('traits')
  const [blockQuery, setBlockQuery] = useState('')
  const [blockCat, setBlockCat] = useState<string>('all')
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false)
  const [templateModalOpen, setTemplateModalOpen] = useState(false)
  const [cmdModalOpen, setCmdModalOpen] = useState(false)
  const [foldLine, setFoldLine] = useState(false)
  const [studioTheme, setStudioTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_STUDIO_THEME) === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })
  const blocksEmptyRef = useRef<HTMLDivElement | null>(null)

  const {
    ready,
    liveEditor,
    canUndo,
    canRedo,
    device,
    zoomPct,
    isAutoZoom,
    stepZoom,
    resetAutoFit,
    title,
    customPages,
    saveStatus,
    selectedLabel,
    breadcrumb,
    submissionCount,
    getEditor,
    onDevice,
    switchPage,
    applyTemplate,
    createBlankPage,
    deleteCustomPage,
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
    openAssetModal,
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

  // 工作台浅/深主题同步（首次打开默认浅色 light，仅作用于工作台外壳，不污染 H5 画布 iframe）
  useEffect(() => {
    document.documentElement.dataset.studioTheme = studioTheme
    if (studioTheme === 'dark') {
      document.body.setAttribute('arco-theme', 'dark')
    } else {
      document.body.removeAttribute('arco-theme')
    }
    try {
      localStorage.setItem(STORAGE_STUDIO_THEME, studioTheme)
    } catch {
      /* ignore */
    }
  }, [studioTheme])

  const toggleStudioTheme = () => {
    setStudioTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  // 手机首屏 667px 参考线同步
  useEffect(() => {
    if (!ready) return
    const sync = () => {
      if (shellRef.current) {
        syncFoldLineOverlay(shellRef.current, foldLine && device === 'mobile')
      }
    }
    sync()
    const timer = window.setTimeout(sync, 90)
    return () => window.clearTimeout(timer)
  }, [ready, foldLine, device, zoomPct, title])

  // 全局 ⌘K / Ctrl+K 呼出命令面板
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdModalOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 左右侧栏展开/收起时重新自适应画布居中缩放
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 60)
    return () => window.clearTimeout(timer)
  }, [leftOpen, rightOpen])

  // 组件列表分类标题支持点击折叠/展开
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

  const applyBlockFilter = (q: string, catFilter: string) => {
    const query = q.trim().toLowerCase()
    const root = blocksRef.current
    if (!root) return
    let anyVisible = false

    root.querySelectorAll('.gjs-block-category').forEach((catNode) => {
      const catEl = catNode as HTMLElement
      const catTitle = (catEl.querySelector('.gjs-title')?.textContent || '').trim()
      const catMatches = catFilter === 'all' || catTitle.includes(catFilter)

      let catHasBlock = false
      catEl.querySelectorAll('.gjs-block').forEach((node) => {
        const el = node as HTMLElement
        const label = (el.textContent || '').toLowerCase()
        const show = catMatches && (!query || label.includes(query))
        if (show) {
          anyVisible = true
          catHasBlock = true
        }
        el.classList.toggle('is-hidden', !show)
        if (show) el.style.removeProperty('display')
        else el.style.setProperty('display', 'none', 'important')
      })

      catEl.classList.toggle('is-hidden', !catHasBlock)
      if (catHasBlock) {
        catEl.style.removeProperty('display')
        if (query || catFilter !== 'all') {
          catEl.classList.remove('is-cat-collapsed')
          const blocksC = catEl.querySelector<HTMLElement>('.gjs-blocks-c')
          if (blocksC) blocksC.style.display = ''
        }
      } else {
        catEl.style.setProperty('display', 'none', 'important')
      }
    })

    // 处理无分类包裹的裸区块兜底
    if (root.querySelectorAll('.gjs-block-category').length === 0) {
      root.querySelectorAll('.gjs-block').forEach((node) => {
        const el = node as HTMLElement
        const label = (el.textContent || '').toLowerCase()
        const show = !query || label.includes(query)
        if (show) anyVisible = true
        el.classList.toggle('is-hidden', !show)
        if (show) el.style.removeProperty('display')
        else el.style.setProperty('display', 'none', 'important')
      })
    }

    root.classList.toggle('is-hidden', !anyVisible && (!!query || catFilter !== 'all'))
    if (blocksEmptyRef.current) {
      blocksEmptyRef.current.style.display = anyVisible ? 'none' : 'flex'
    }
  }

  const handleSearchChange = (q: string) => {
    setBlockQuery(q)
    applyBlockFilter(q, blockCat)
  }

  const handleCategoryChange = (cat: string) => {
    setBlockCat(cat)
    applyBlockFilter(blockQuery, cat)
  }

  useEffect(() => {
    if (ready && leftPanel === 'blocks') {
      applyBlockFilter(blockQuery, blockCat)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, leftPanel])

  const toggleLeft = (panel: Exclude<LeftPanel, null>) => {
    setLeftPanel((cur) => (cur === panel ? null : panel))
  }

  const selectParentComponent = () => {
    const ed = getEditor()
    const sel = ed?.getSelected()
    const parent = sel?.parent?.()
    if (ed && parent) {
      ed.select(parent)
    }
  }

  const leftTitle = useMemo(() => {
    if (leftPanel === 'templates') return '精选模板库'
    if (leftPanel === 'blocks') return '组件物料库'
    if (leftPanel === 'layers') return '图层大纲树'
    if (leftPanel === 'assets') return '图片素材库'
    if (leftPanel === 'saved') return '我的收藏块'
    return ''
  }, [leftPanel])

  const moreMenu = (
    <Menu
      style={{ width: 214 }}
      onClickMenuItem={(key: string) => {
        if (key === 'cmd') setCmdModalOpen(true)
        if (key === 'templates') setTemplateModalOpen(true)
        if (key === 'save') onSave()
        if (key === 'sample') onResetSample()
        if (key === 'shortcuts') setShortcutsModalOpen(true)
        if (key === 'import') onImportJson()
        if (key === 'export-json') onExportJson()
        if (key === 'export-html') onExportHtml()
        if (key === 'preview-tab') onPreviewInTab()
      }}
    >
      <MenuItem key="cmd">
        <IconSearch style={{ marginRight: 8 }} />
        全局命令面板 (⌘K)
      </MenuItem>
      <MenuItem key="templates">
        <IconApps style={{ marginRight: 8 }} />
        浏览全部模板中心
      </MenuItem>
      <MenuItem key="save">
        <IconDownload style={{ marginRight: 8 }} />
        立即保存草稿 (⌘S)
      </MenuItem>
      <MenuItem key="export-html">
        <IconLaunch style={{ marginRight: 8 }} />
        仅下载单页 HTML
      </MenuItem>
      <MenuItem key="preview-tab">
        <IconEye style={{ marginRight: 8 }} />
        当前窗口进入预览
      </MenuItem>
      <MenuItem key="import">
        <IconUpload style={{ marginRight: 8 }} />
        导入项目工程 JSON
      </MenuItem>
      <MenuItem key="export-json">
        <IconCode style={{ marginRight: 8 }} />
        导出项目工程 JSON
      </MenuItem>
      <MenuItem key="shortcuts">
        <IconThunderbolt style={{ marginRight: 8 }} />
        键盘快捷键指南
      </MenuItem>
      <MenuItem key="sample">
        <IconStar style={{ marginRight: 8 }} />
        重置为默认示例页
      </MenuItem>
    </Menu>
  )

  const saveHint =
    saveStatus === 'saving' ? '保存中…' : saveStatus === 'saved' ? '已保存' : '已就绪'
  const isPageRootSelected = !selectedLabel || selectedLabel === '页面'

  return (
    <Layout
      ref={shellRef}
      className={`editor-shell editor-shell--${studioTheme} editor-shell--${device}`}
    >
      <Header className="editor-header">
        <div className="editor-header__left">
          <div className="editor-site">
            <span className="editor-logo" aria-hidden>
              H5
            </span>
            <div className="editor-brand-meta">
              <span className="editor-site__title">{SITE_TITLE}</span>
              <span className="editor-site__sub">Visual Builder</span>
            </div>
            <div className="editor-header__divider" />
            <PageNameField
              title={title}
              customPages={customPages}
              onSwitch={switchPage}
              onRename={onTitleChange}
              onCreate={() => createBlankPage()}
              onDelete={deleteCustomPage}
            />
            <Tooltip content="点击立即保存到本地（支持离线与跨刷新持久化）" mini>
              <button
                type="button"
                className={`editor-save-hint editor-save-hint--${saveStatus}`}
                onClick={onSave}
              >
                <span className="editor-save-dot" aria-hidden />
                <span>{saveHint}</span>
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="editor-header__center">
          <div className="studio-history-pill">
            <Tooltip content="撤销 (⌘Z)" mini>
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconUndo />}
                aria-label="撤销"
                disabled={!ready || !canUndo}
                onClick={() => getEditor()?.runCommand('core:undo')}
              />
            </Tooltip>
            <Tooltip content="重做 (⌘⇧Z)" mini>
              <Button
                className="editor-chrome-btn"
                type="text"
                size="mini"
                icon={<IconRedo />}
                aria-label="重做"
                disabled={!ready || !canRedo}
                onClick={() => getEditor()?.runCommand('core:redo')}
              />
            </Tooltip>
          </div>

          <div className="editor-device-toggle" role="tablist" aria-label="画布设备尺寸">
            {(['mobile', 'tablet', 'desktop'] as const).map((id) => (
              <Tooltip
                key={id}
                content={`切换画布视口为 ${DEVICE_META[id].size}（不产生分端媒体查询）`}
                mini
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={device === id}
                  className={`editor-device-toggle__btn${device === id ? ' is-active' : ''}`}
                  onClick={() => onDevice(id)}
                >
                  {id === 'mobile' && <IconMobile />}
                  {id === 'desktop' && <IconDesktop />}
                  <span>{DEVICE_META[id].label}</span>
                </button>
              </Tooltip>
            ))}
          </div>
          <Tooltip content="搜索组件、切换模板或执行快捷指令 (⌘K)" mini>
            <button
              type="button"
              className="studio-cmd-trigger"
              aria-label="打开命令面板"
              onClick={() => setCmdModalOpen(true)}
            >
              <IconSearch className="studio-cmd-trigger__icon" />
              <span>指令</span>
              <kbd className="studio-cmd-trigger__kbd">⌘K</kbd>
            </button>
          </Tooltip>
        </div>

        <div className="editor-header__right">
          <Space size={5}>
            <Tooltip content="打开多场景模板中心（含数据大屏、限时秒杀、峰会报名等 8 套模板）" mini>
              <button
                type="button"
                className="studio-top-tool-btn studio-top-tool-btn--accent"
                onClick={() => setTemplateModalOpen(true)}
              >
                <TemplateRailIcon />
                <span>模板中心</span>
              </button>
            </Tooltip>

            <Tooltip content="微信分享卡片、页面底色、背景音乐与表单 Webhook" mini>
              <button
                type="button"
                className="studio-top-tool-btn"
                onClick={openSettingsModal}
              >
                <IconSettings />
                <span>页面设置</span>
              </button>
            </Tooltip>

            <Tooltip content="查看表单收集线索与页面交互动作大纲" mini>
              <button
                type="button"
                className="studio-top-tool-btn"
                onClick={openLogicModal}
              >
                <IconUnorderedList />
                <span>线索与逻辑</span>
                {submissionCount > 0 && (
                  <span className="studio-count-pill">{submissionCount}</span>
                )}
              </button>
            </Tooltip>

            <Tooltip
              content={
                studioTheme === 'light'
                  ? '切换深色沉浸工作台（不影响 H5 页面本身配色）'
                  : '切换浅色工作台'
              }
              mini
            >
              <button
                type="button"
                className="studio-theme-toggle-btn"
                aria-label={studioTheme === 'light' ? '切换深色工作台' : '切换浅色工作台'}
                onClick={toggleStudioTheme}
              >
                {studioTheme === 'light' ? <IconMoon /> : <IconSun />}
              </button>
            </Tooltip>

            <Dropdown droplist={moreMenu} position="br" trigger="click">
              <Button
                className="editor-chrome-btn"
                type="text"
                size="small"
                icon={<IconMore />}
                aria-label="更多操作"
              />
            </Dropdown>
          </Space>

          <div className="editor-header__divider" />

          <Space size={8}>
            <Tooltip content="生成服务器随机短链 / 真机扫码预览" mini>
              <Button
                className="editor-btn-ghost"
                size="small"
                icon={<IconMobile />}
                onClick={openQrModal}
              >
                扫码
              </Button>
            </Tooltip>
            <Button
              className="editor-btn-ghost"
              size="small"
              icon={<IconEye />}
              onClick={onPreview}
            >
              预览
            </Button>
            <Button
              type="primary"
              size="small"
              className="studio-publish-btn"
              icon={<IconLaunch />}
              onClick={onPublish}
            >
              导出并预览
            </Button>
          </Space>
        </div>
      </Header>

      <Layout className="editor-body">
        <Sider className="editor-rail" width={68} collapsedWidth={68} collapsible={false}>
          <div className="editor-rail__nav">
            {(
              [
                { key: 'templates', label: '模板', icon: <TemplateRailIcon /> },
                { key: 'blocks', label: '物料', icon: <IconApps /> },
                { key: 'layers', label: '图层', icon: <IconUnorderedList /> },
                { key: 'assets', label: '素材', icon: <IconImage /> },
                { key: 'saved', label: '收藏', icon: <IconStar /> },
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

          <div className="editor-rail__bottom">
            <Tooltip content="快捷键指南" position="right" mini>
              <button
                type="button"
                className="editor-rail__sub-btn"
                aria-label="快捷键指南"
                onClick={() => setShortcutsModalOpen(true)}
              >
                <IconThunderbolt />
              </button>
            </Tooltip>
            <Tooltip content="重新自适应居中画布" position="right" mini>
              <button
                type="button"
                className="editor-rail__sub-btn"
                aria-label="刷新画布"
                onClick={refreshCanvas}
              >
                <IconRefresh />
              </button>
            </Tooltip>
          </div>
        </Sider>

        <Sider
          className="editor-left"
          width={leftOpen ? 284 : 0}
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
            <div className="editor-left__controls">
              <div className="editor-left__search">
                <Input
                  size="small"
                  allowClear
                  prefix={<IconSearch />}
                  placeholder="搜索组件，如：宫格、公告、标签页"
                  value={blockQuery}
                  onChange={handleSearchChange}
                />
              </div>
              <div className="editor-block-cats" role="tablist" aria-label="组件分类筛选">
                {BLOCK_CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={blockCat === cat.key}
                    className={`editor-block-cats__pill${blockCat === cat.key ? ' is-active' : ''}`}
                    onClick={() => handleCategoryChange(cat.key)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="editor-blocks-hint">
                拖拽入画布，或<strong>单击卡片</strong>直接插入当前选中位置
              </div>
            </div>
          )}

          <div className="editor-left__body">
            <div
              className={`gjs-mount gjs-mount--custom-panel${leftPanel !== 'templates' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <TemplateSidebarPanel
                currentTitle={title}
                onOpenFullModal={() => setTemplateModalOpen(true)}
                onApplyTemplate={(tpl, mode) => void applyTemplate(tpl, mode)}
              />
            </div>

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
                没有匹配的组件，试试切换「全部」或清空关键词
              </div>
            )}

            <div
              className={`gjs-mount gjs-mount--custom-panel${leftPanel !== 'layers' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <LayerTreePanel editor={liveEditor} ready={ready} />
            </div>
            <div ref={layersRef} className="is-hidden-mount" style={{ display: 'none' }} />

            <div
              className={`gjs-mount gjs-mount--assets-custom${leftPanel !== 'assets' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <AssetLibraryPanel
                editor={liveEditor}
                ready={ready}
                onOpenGallery={() => openAssetModal(null)}
              />
            </div>
            <div ref={assetsRef} className="is-hidden-mount" style={{ display: 'none' }} />

            <div
              className={`gjs-mount gjs-mount--custom-panel${leftPanel !== 'saved' ? ' is-hidden' : ''}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <SavedBlocksPanel editor={liveEditor} ready={ready} />
            </div>
          </div>
        </Sider>

        <Content className="editor-canvas" ref={canvasHostRef}>
          {!leftOpen && (
            <Tooltip content="展开组件与素材面板" position="right" mini>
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
            <Tooltip content="展开属性与样式检查器" position="left" mini>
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
          <CanvasContextMenu
            editor={liveEditor}
            ready={ready}
            onSavedBlockAdded={() => setLeftPanel('saved')}
          />

          {/* 悬浮式画布底部 HUD：缩放比例、视口尺寸、首屏线、组件层级定位 */}
          {ready && (
            <div className="studio-canvas-hud" role="status" aria-label="画布状态栏">
              <span className="studio-canvas-hud__crumb">
                {breadcrumb.join(' › ')}
              </span>
              {!isPageRootSelected && (
                <Tooltip content="向上选中父容器" mini>
                  <button
                    type="button"
                    className="studio-canvas-hud__btn"
                    onClick={selectParentComponent}
                  >
                    <IconUp />
                    <span>父级</span>
                  </button>
                </Tooltip>
              )}
              {device === 'mobile' && (
                <>
                  <span className="studio-canvas-hud__sep" />
                  <Tooltip content="显示/隐藏 667px 手机首屏折叠参考线" mini>
                    <button
                      type="button"
                      className={`studio-canvas-hud__btn${foldLine ? ' is-active' : ''}`}
                      onClick={() => setFoldLine((v) => !v)}
                    >
                      首屏线
                    </button>
                  </Tooltip>
                </>
              )}
              <span className="studio-canvas-hud__sep" />
              <span className="studio-canvas-hud__meta">{DEVICE_META[device].size}</span>
              <div className="studio-zoom-group" role="group" aria-label="画布缩放控制">
                <button
                  type="button"
                  className="studio-zoom-group__step"
                  aria-label="缩小画布"
                  onClick={() => stepZoom(-10)}
                >
                  −
                </button>
                <Tooltip content="点击恢复自适应缩放（支持按住 Ctrl/⌘ + 滚轮缩放）" mini>
                  <button
                    type="button"
                    className="studio-zoom-group__pct"
                    onClick={resetAutoFit}
                  >
                    {zoomPct}%
                  </button>
                </Tooltip>
                <button
                  type="button"
                  className="studio-zoom-group__step"
                  aria-label="放大画布"
                  onClick={() => stepZoom(10)}
                >
                  +
                </button>
                {!isAutoZoom && (
                  <button
                    type="button"
                    className="studio-zoom-group__fit"
                    onClick={resetAutoFit}
                  >
                    自适应
                  </button>
                )}
              </div>
            </div>
          )}

          {!ready && (
            <div className="editor-loading">
              <div className="editor-loading__card">
                <span className="editor-logo">H5</span>
                <span>正在初始化可视化画布…</span>
              </div>
            </div>
          )}
        </Content>

        <Sider
          className="editor-right"
          width={rightOpen ? 328 : 0}
          collapsedWidth={0}
          collapsible={false}
          style={{
            overflow: rightOpen ? 'visible' : 'hidden',
            borderLeftWidth: rightOpen ? 1 : 0,
          }}
        >
          <div className="editor-right__head-bar">
            <div className="studio-inspector-seg" role="tablist" aria-label="右侧检查器切换">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'traits'}
                className={`studio-inspector-seg__btn${rightTab === 'traits' ? ' is-active' : ''}`}
                onClick={() => setRightTab('traits')}
              >
                属性配置
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'style'}
                className={`studio-inspector-seg__btn${rightTab === 'style' ? ' is-active' : ''}`}
                onClick={() => setRightTab('style')}
              >
                样式 (CSS)
              </button>
            </div>

            <Tooltip content="收起右侧检查器" position="left" mini>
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
              <CssInputPanel editor={liveEditor} ready={ready} />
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
              <div className="studio-selected-banner">
                <div className="studio-selected-banner__main">
                  <span className="studio-selected-banner__kicker">当前选中对象</span>
                  <strong className="studio-selected-banner__name">
                    {selectedLabel || '页面'}
                  </strong>
                </div>
                <Tag size="small" color={isPageRootSelected ? 'gray' : 'arcoblue'}>
                  {isPageRootSelected ? '画布根节点' : '组件实例'}
                </Tag>
              </div>

              {isPageRootSelected && (
                <div className="studio-page-overview">
                  <div className="studio-overview-card">
                    <div className="studio-overview-card__head-row">
                      <div className="studio-overview-card__title">精选多场景模板</div>
                      <button
                        type="button"
                        className="studio-link-btn"
                        onClick={() => setTemplateModalOpen(true)}
                      >
                        全部 8 套 →
                      </button>
                    </div>
                    <div className="studio-overview-card__desc">
                      覆盖营销 H5、电商秒杀与宽屏数据驾驶舱，独立保存草稿：
                    </div>
                    <div className="studio-template-grid">
                      {[
                        { name: '圣诞狂欢活动页', badge: '节日大促', tone: '#C41818' },
                        { name: '全域经营数据大屏', badge: '数据大屏', tone: '#2563EB' },
                        { name: '超级品牌秒杀夜', badge: '限时秒杀', tone: '#E11D48' },
                        { name: '空白活动页', badge: '从零搭建', tone: '#165DFF' },
                      ].map((tpl) => {
                        const active = title === tpl.name
                        return (
                          <button
                            key={tpl.name}
                            type="button"
                            className={`studio-template-chip${active ? ' is-active' : ''}`}
                            onClick={() => switchPage(tpl.name)}
                          >
                            <span
                              className="studio-template-chip__dot"
                              style={{ background: tpl.tone }}
                            />
                            <span className="studio-template-chip__name">{tpl.name}</span>
                            <span className="studio-template-chip__badge">{tpl.badge}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="studio-overview-card">
                    <div className="studio-overview-card__title">页面全局能力</div>
                    <div className="studio-quick-actions">
                      <button
                        type="button"
                        className="studio-quick-action-btn"
                        onClick={openSettingsModal}
                      >
                        <IconSettings className="studio-quick-action-btn__icon" />
                        <div className="studio-quick-action-btn__text">
                          <strong>分享卡片与背景音乐</strong>
                          <span>配置 SEO 标题、封面、画布底色与 BGM</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="studio-quick-action-btn"
                        onClick={openLogicModal}
                      >
                        <IconUnorderedList className="studio-quick-action-btn__icon" />
                        <div className="studio-quick-action-btn__text">
                          <strong>表单线索与交互大纲 ({submissionCount})</strong>
                          <span>导出 Excel 线索表、定位全页点击事件</span>
                        </div>
                      </button>

                      <div className="studio-quick-row-btns">
                        <Button size="small" icon={<IconUpload />} onClick={onImportJson}>
                          导入 JSON
                        </Button>
                        <Button size="small" icon={<IconCode />} onClick={onExportJson}>
                          导出 JSON
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="studio-empty-select-tip">
                    💡 在中间手机画布中<strong>单击任意组件</strong>即可在此配置图文、选项或交互动作；<strong>双击文字</strong>可直接行内改字。
                  </div>
                </div>
              )}

              <TraitVisualExtras editor={liveEditor} ready={ready} />
              <div
                ref={traitsRef}
                className="gjs-mount gjs-mount--light gjs-mount--traits"
                style={{
                  flex: 1,
                  minHeight: 0,
                  display: isPageRootSelected ? 'none' : undefined,
                }}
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
            逻辑与线索面板{submissionCount > 0 ? ` (${submissionCount})` : ''}
          </button>
          <span className="editor-footer__device">{DEVICE_META[device].size}</span>
        </div>
        <div className="editor-footer__crumb">
          当前层级：<strong>{breadcrumb.join(' / ')}</strong>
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
        editor={liveEditor}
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
      <TemplateCenterModal
        visible={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        currentTitle={title}
        onApplyTemplate={(tpl, mode) => void applyTemplate(tpl, mode)}
      />
      <CommandPaletteModal
        visible={cmdModalOpen}
        onClose={() => setCmdModalOpen(false)}
        editor={liveEditor}
        studioTheme={studioTheme}
        onToggleTheme={toggleStudioTheme}
        foldLine={foldLine}
        onToggleFoldLine={() => setFoldLine((v) => !v)}
        onDevice={onDevice}
        onApplyTemplate={(tpl, mode) => void applyTemplate(tpl, mode)}
        onOpenTemplates={() => setTemplateModalOpen(true)}
        onOpenSettings={openSettingsModal}
        onOpenLogic={openLogicModal}
        onOpenQr={openQrModal}
        onPreview={onPreview}
        onExportHtml={onExportHtml}
        onExportJson={onExportJson}
      />
    </Layout>
  )
}

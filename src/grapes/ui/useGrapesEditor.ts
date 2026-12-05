import { useEffect, useRef, useState, type RefObject } from 'react'
import grapesjs, { type Editor, type ProjectData } from 'grapesjs'
import { Message } from '@arco-design/web-react'

import {
  basicBlocksPlugin,
  upgradeImageBlock,
  upgradeImageType,
  webpageBlocksPlugin,
  zhMessages,
} from '@/grapes/engine/plugins'
import { mergeZhMessages } from '@/grapes/engine/zh'
import { installCategoryNormalization } from '@/grapes/engine/categories'
import { installLayerNaming } from '@/grapes/engine/layerNaming'
import { applySectorZhOnAdd, installZhI18n } from '@/grapes/engine/i18nSetup'
import {
  createStageController,
  createToolbarClamp,
  injectFrameChrome,
  type DeviceId,
  type StageZoomController,
} from '@/grapes/engine/canvasStage'
import { installBlockClickInsert } from '@/grapes/engine/blockClickInsert'
import {
  BUILTIN_TEMPLATE_TITLES,
  findTemplateByTitle,
  type TemplateMeta,
} from '@/grapes/templates/registry'
import { registerH5Blocks } from '@/grapes/blocks'
import { ATOMIC_ROOT_TYPES, selectRootTarget } from '@/grapes/blocks/define'
import { SAMPLE_CSS, SAMPLE_HTML } from '@/grapes/templates/sampleContent'
import { H5_COMPONENT_BASE_CSS } from '@/grapes/templates/baseStyles'
import { buildPageDocument, isHeavyExport } from '@/grapes/delivery/pageDocument'
import { appPath } from '@/appPath'
import {
  fetchServerSubmissions,
  getServerPageBinding,
  publishPageToServer,
  relocateServerPageBinding,
  removeServerPageBinding,
} from '@/grapes/persistence/serverPages'
import {
  STORAGE_CSS,
  STORAGE_HTML,
  STORAGE_PAGES_PREFIX,
  STORAGE_PROJECT,
  STORAGE_REVISION,
  STORAGE_TITLE,
  claimRevision,
  clearEditorStorage,
  discardPageSettings,
  downloadText,
  idbDelete,
  idbGet,
  idbSet,
  isEmptyProjectData,
  listFormSubmissions,
  loadCustomPages,
  loadPageSettings,
  loadPageSlotAsync,
  loadSavedExportAsync,
  migrateLegacyStorage,
  pageSlotHasContent,
  readRevision,
  relocatePageSlot,
  removePageSlot,
  safeLocalSet,
  saveCustomPages,
  savePageSettings,
  savePageSlot,
  writeSnapshotAsync,
  type PageSettings,
  type PageSlotRecord,
} from '@/grapes/persistence/storage'

export type { DeviceId }
export type LeftPanel = 'templates' | 'blocks' | 'layers' | 'assets' | 'saved' | null
export type SaveStatus = 'idle' | 'saving' | 'saved'

export const TITLE_DEFAULT = '圣诞狂欢活动页'
const BUILTIN_PAGES = BUILTIN_TEMPLATE_TITLES
const MIN_AUTOSAVE_HTML = 20
const TEMPLATE_COMPONENT_SCHEMA_KEY = 'lowcode-h5-tpl-component-schema'
const TEMPLATE_COMPONENT_SCHEMA_VER = '2026-v6-summit-fixed'

const REQUIRED_TEMPLATE_SIGNATURES: Record<string, string[]> = {
  全域经营数据大屏: ['h5-chart-line', 'h5-chart-pie', 'h5-chart-bar'],
  云原生算力监控大屏: ['h5-chart-line', 'h5-chart-pie', 'h5-chart-bar'],
  超级品牌秒杀夜: ['fs-page', 'h5-marquee', 'h5-product-grid', 'h5-tabs'],
  春季焕新活动页: ['spring-page', 'h5-product-grid', 'h5-tabs', 'h5-fixed-bottom'],
  AI开发者峰会报名页: ['summit-page', 'h5-marquee', 'h5-tabs', 'h5-steps', 'h5-qrcode-card', 'h5-fixed-bottom'],
  鲜果茶饮团购专场: ['tea-page', 'h5-product-grid', 'h5-steps', 'h5-qrcode-card'],
  圣诞狂欢活动页: ['h5-marquee', 'h5-product-grid', 'h5-steps', 'h5-qrcode-card'],
}

function resolveBaseBuiltinTitle(pageTitle: string): string | null {
  const clean = pageTitle.trim()
  if (BUILTIN_PAGES.has(clean)) return clean
  const stripped = clean.replace(/\s+\d+$/, '')
  return BUILTIN_PAGES.has(stripped) ? stripped : null
}

function isLegacyBuiltinHtml(pageTitle: string, html: string): boolean {
  const baseTitle = resolveBaseBuiltinTitle(pageTitle)
  if (!baseTitle) return false
  const required = REQUIRED_TEMPLATE_SIGNATURES[baseTitle]
  if (required && required.some((sig) => !html.includes(sig))) {
    return true
  }
  return false
}

function upgradeStaleBuiltinTemplates() {
  try {
    if (localStorage.getItem(TEMPLATE_COMPONENT_SCHEMA_KEY) === TEMPLATE_COMPONENT_SCHEMA_VER) {
      return
    }
    localStorage.setItem(TEMPLATE_COMPONENT_SCHEMA_KEY, TEMPLATE_COMPONENT_SCHEMA_VER)
    const curTitle = (localStorage.getItem(STORAGE_TITLE) || TITLE_DEFAULT).trim() || TITLE_DEFAULT
    const curHtml = localStorage.getItem(STORAGE_HTML) || ''
    if (BUILTIN_PAGES.has(curTitle) || isLegacyBuiltinHtml(curTitle, curHtml)) {
      localStorage.removeItem(STORAGE_PROJECT)
      localStorage.removeItem(STORAGE_HTML)
      localStorage.removeItem(STORAGE_CSS)
      void idbDelete(STORAGE_HTML)
    }
    for (const tplTitle of BUILTIN_PAGES) {
      void removePageSlot(tplTitle)
    }
  } catch {
    /* 隐私模式忽略 */
  }
}

function htmlWeight(html: string): number {
  return html.replace(/\s+/g, '').length
}

/** 编辑器渲染需要挂载到的 DOM 节点集合。 */
export type EditorMountRefs = {
  canvasRef: RefObject<HTMLDivElement | null>
  blocksRef: RefObject<HTMLDivElement | null>
  layersRef: RefObject<HTMLDivElement | null>
  assetsRef: RefObject<HTMLDivElement | null>
  stylesRef: RefObject<HTMLDivElement | null>
  traitsRef: RefObject<HTMLDivElement | null>
  selectorsRef: RefObject<HTMLDivElement | null>
  shellRef: RefObject<HTMLDivElement | null>
  canvasHostRef: RefObject<HTMLDivElement | null>
}

/**
 * 注意顺序：先 setStyle 再 setComponents。
 * Grapes 0.23（avoidInlineStyle: true）会把组件样式搬进 id 规则；
 * 若先 setComponents 再 setStyle，setStyle 会清空 CssComposer，
 * 把刚生成的 id 规则冲掉（模型 style 又已是空串），样式就彻底丢失。
 */
function loadSamplePage(editor: Editor) {
  editor.setStyle(SAMPLE_CSS)
  editor.setComponents(SAMPLE_HTML)
}

function loadBlankPage(editor: Editor) {
  editor.setStyle(H5_COMPONENT_BASE_CSS)
  editor.setComponents('<section class="h5-page"></section>')
}

async function loadBuiltinPageAsync(editor: Editor, pageTitle: string): Promise<DeviceId> {
  const lookupTitle = resolveBaseBuiltinTitle(pageTitle) || pageTitle
  const tpl = findTemplateByTitle(lookupTitle)
  if (tpl) {
    const data = await tpl.loadContent()
    if (data.bgColor) {
      const prev = loadPageSettings(pageTitle)
      if (!prev.bgColor || prev.bgColor === '#FFFFFF') {
        savePageSettings(pageTitle, { ...prev, title: pageTitle, bgColor: data.bgColor })
      }
    }
    editor.setStyle(data.css)
    editor.setComponents(data.html)
    return tpl.defaultDevice
  }
  if (pageTitle === TITLE_DEFAULT) loadSamplePage(editor)
  else loadBlankPage(editor)
  return 'mobile'
}

function captureSlot(editor: Editor): PageSlotRecord {
  return {
    html: editor.getHtml() || '',
    css: editor.getCss() ?? '',
    project: editor.getProjectData(),
    updatedAt: new Date().toISOString(),
  }
}

function persistSlot(editor: Editor, pageTitle: string, force = false) {
  const slot = captureSlot(editor)
  if (!force && htmlWeight(slot.html) < MIN_AUTOSAVE_HTML) return
  savePageSlot(pageTitle, slot)
}

function applySlot(editor: Editor, slot: PageSlotRecord) {
  if (slot.project && !isEmptyProjectData(slot.project)) {
    try {
      editor.loadProjectData(slot.project as ProjectData)
      return
    } catch {
      // 损坏的 project 退回导出时的 HTML，至少能打开页面
    }
  }
  editor.setStyle(slot.css ?? '')
  editor.setComponents(slot.html)
}

function storedProjectIsEmpty(): boolean {
  const raw = localStorage.getItem(STORAGE_PROJECT)
  if (!raw) return true
  try {
    return isEmptyProjectData(JSON.parse(raw) as unknown)
  } catch {
    return true
  }
}

/** 项目 JSON 为空时才用快照；快照也没有时按当前标题加载对应官方模板页。 */
function restoreSnapshotOrSample(
  editor: Editor,
  activeTitle: string,
  onDeviceResolved?: (dev: DeviceId) => void,
  onRestored?: () => void,
) {
  const html = localStorage.getItem(STORAGE_HTML)
  const css = localStorage.getItem(STORAGE_CSS)
  if (html?.trim()) {
    if (isLegacyBuiltinHtml(activeTitle, html)) {
      void loadBuiltinPageAsync(editor, activeTitle).then(async (dev) => {
        editor.setDevice(dev)
        onDeviceResolved?.(dev)
        try {
          await editor.store()
        } catch {
          /* ignore */
        }
        onRestored?.()
      })
      return
    }
    editor.setStyle(css ?? '')
    editor.setComponents(html)
    onRestored?.()
    return
  }
  void loadSavedExportAsync().then(async (snap) => {
    const liveHtml = editor.getHtml() || ''
    if (htmlWeight(liveHtml) >= MIN_AUTOSAVE_HTML && !isLegacyBuiltinHtml(activeTitle, liveHtml)) {
      return
    }
    if (!snap?.html?.trim() || snap.title !== activeTitle || isLegacyBuiltinHtml(activeTitle, snap.html)) {
      const dev = await loadBuiltinPageAsync(editor, activeTitle)
      editor.setDevice(dev)
      onDeviceResolved?.(dev)
      try {
        await editor.store()
      } catch {
        /* ignore */
      }
      onRestored?.()
      return
    }
    editor.setStyle(snap.css ?? '')
    editor.setComponents(snap.html)
    onRestored?.()
  })
}

function buildExportHtml(editor: Editor, pageTitle: string) {
  return buildPageDocument({
    html: editor.getHtml() || '',
    css: editor.getCss() ?? '',
    title: pageTitle,
  })
}

/**
 * 开发与本地预览服务桥接：保存时顺带推送一份快照到内存中间件 /__lowcode_bridge，
 * 让同局域网手机扫码打开 /preview 时能直接读取电脑刚编辑的页面（静默降级，纯静态托管不报错）。
 */
function pushPreviewBridge(html: string, css: string, title: string) {
  try {
    const settings = loadPageSettings(title)
    void fetch(appPath('/__lowcode_bridge'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        html,
        css,
        title,
        updatedAt: new Date().toISOString(),
        settings,
      }),
    }).catch(() => {
      /* 静态托管无此端点时静默忽略 */
    })
  } catch {
    /* ignore */
  }
}

type ExportBundleV2 = {
  version: 2
  title: string
  pageSettings: PageSettings
  project: ProjectData
}

export type GrapesEditorState = {
  ready: boolean
  liveEditor: Editor | null
  canUndo: boolean
  canRedo: boolean
  device: DeviceId
  zoomPct: number
  isAutoZoom: boolean
  stepZoom: (delta: number) => void
  setManualZoom: (pct: number) => void
  resetAutoFit: () => void
  title: string
  customPages: string[]
  saveStatus: SaveStatus
  selectedLabel: string
  breadcrumb: string[]
  submissionCount: number
  getEditor: () => Editor | null
  onDevice: (id: DeviceId) => void
  switchPage: (next: string) => void
  applyTemplate: (tpl: TemplateMeta, mode: 'switch' | 'new' | 'reset') => Promise<void>
  createBlankPage: (customName?: string) => void
  deleteCustomPage: (pageName: string) => Promise<void>
  onSave: () => void
  onPublish: () => void
  onPreview: () => void
  onPreviewInTab: () => void
  onExportHtml: () => void
  onExportJson: () => void
  onImportJson: () => void
  onResetSample: () => void
  refreshCanvas: () => void
  ensureAssetsMounted: () => void
  assetModalOpen: boolean
  assetModalTarget: import('grapesjs').Component | null
  openAssetModal: (target?: import('grapesjs').Component | null) => void
  closeAssetModal: () => void
  logicModalOpen: boolean
  openLogicModal: () => void
  closeLogicModal: () => void
  qrModalOpen: boolean
  openQrModal: () => void
  closeQrModal: () => void
  settingsModalOpen: boolean
  openSettingsModal: () => void
  closeSettingsModal: () => void
  onTitleChange: (newTitle: string) => Promise<boolean>
}

/**
 * 编辑器全部生命周期与业务动作。组件只负责渲染和轻量 UI 状态。
 */
export function useGrapesEditor(mounts: EditorMountRefs): GrapesEditorState {
  const {
    canvasRef,
    blocksRef,
    layersRef,
    assetsRef,
    stylesRef,
    traitsRef,
    selectorsRef,
    shellRef,
    canvasHostRef,
  } = mounts

  const editorRef = useRef<Editor | null>(null)
  const stageCtrlRef = useRef<StageZoomController | null>(null)
  const fitStageRef = useRef<(() => void) | null>(null)
  const ensureAssetsMountedRef = useRef<(() => void) | null>(null)
  const titleRef = useRef(TITLE_DEFAULT)
  const suspendSnapshotRef = useRef(false)
  const snapshotEpochRef = useRef(0)
  const staleRef = useRef(false)
  const dirtyRef = useRef(false)
  const ackedRevRef = useRef(0)
  const blockReasonRef = useRef<'stale' | 'storage' | null>(null)
  const markStaleRef = useRef<() => void>(() => {})

  const [ready, setReady] = useState(false)
  const [device, setDevice] = useState<DeviceId>(() => {
    const initTitle = localStorage.getItem(STORAGE_TITLE) || TITLE_DEFAULT
    return findTemplateByTitle(initTitle)?.defaultDevice || 'mobile'
  })
  const [zoomPct, setZoomPct] = useState(100)
  const [isAutoZoom, setIsAutoZoom] = useState(true)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [title, setTitle] = useState(
    () => localStorage.getItem(STORAGE_TITLE) || TITLE_DEFAULT,
  )
  const [customPages, setCustomPages] = useState<string[]>(() => loadCustomPages())
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [selectedLabel, setSelectedLabel] = useState('页面')
  const [breadcrumb, setBreadcrumb] = useState<string[]>(['页面'])
  const [submissionCount, setSubmissionCount] = useState(0)
  const [liveEditor, setLiveEditor] = useState<Editor | null>(null)
  const [assetModalOpen, setAssetModalOpen] = useState(false)
  const [assetModalTarget, setAssetModalTarget] = useState<import('grapesjs').Component | null>(null)
  const [logicModalOpen, setLogicModalOpen] = useState(false)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [settingsModalOpen, setSettingsModalOpen] = useState(false)

  useEffect(() => {
    titleRef.current = title
  }, [title])

  useEffect(() => {
    let active = true
    const refreshCount = () => {
      const curTitle = titleRef.current.trim() || TITLE_DEFAULT
      const binding = getServerPageBinding(curTitle)
      void Promise.all([
        listFormSubmissions(),
        binding?.id ? fetchServerSubmissions(binding.id) : Promise.resolve([]),
      ]).then(([localList, serverList]) => {
        if (!active) return
        const ids = new Set<string>()
        for (const item of localList) ids.add(item.id)
        for (const item of serverList) ids.add(item.id)
        setSubmissionCount(ids.size)
      })
    }
    refreshCount()
    window.addEventListener('h5:form-submitted', refreshCount)
    return () => {
      active = false
      window.removeEventListener('h5:form-submitted', refreshCount)
    }
  }, [logicModalOpen])

  useEffect(() => {
    const shellEl = shellRef.current
    const canvasHostEl = canvasHostRef.current
    if (
      !canvasRef.current ||
      !blocksRef.current ||
      !layersRef.current ||
      !assetsRef.current ||
      !stylesRef.current ||
      !traitsRef.current ||
      !selectorsRef.current ||
      !shellEl ||
      !canvasHostEl ||
      editorRef.current
    ) {
      return
    }

    const blocksEl = blocksRef.current
    const layersEl = layersRef.current
    const assetsEl = assetsRef.current
    const stylesEl = stylesRef.current
    const traitsEl = traitsRef.current
    const selectorsEl = selectorsRef.current

    migrateLegacyStorage()
    upgradeStaleBuiltinTemplates()

    // Clear manager mounts so StrictMode remount / re-init cannot stack duplicate UI
    ;[blocksEl, layersEl, assetsEl, stylesEl, traitsEl, selectorsEl].forEach((el) => {
      el.innerHTML = ''
    })
    // Purge orphan Spectrum pickers left on <body> by prior Grapes instances
    document.querySelectorAll('body > .sp-container').forEach((n) => n.remove())

    const editor = grapesjs.init({
      container: canvasRef.current,
      height: '100%',
      width: 'auto',
      fromElement: false,
      noticeOnUnload: false,
      panels: { defaults: [] },
      showDevices: false,
      blockManager: { appendTo: blocksRef.current },
      layerManager: { appendTo: layersRef.current },
      assetManager: {
        // 本地演示版：图片以 base64 内嵌（无上传服务器时输入框会禁用）。
        // 内嵌后导出/预览自带图片，超出 localStorage 配额时自动回退至 IndexedDB。
        embedAsBase64: true,
        showUrlInput: true,
        noAssets:
          '<div class="am-empty"><div class="am-empty__icon"></div><div class="am-empty__title">暂无资源</div><div class="am-empty__desc">拖拽图片到上方虚线框，或粘贴 URL 添加</div></div>',
      },
      styleManager: { appendTo: stylesRef.current },
      traitManager: { appendTo: traitsRef.current },
      selectorManager: { appendTo: selectorsRef.current },
      storageManager: {
        type: 'local',
        autosave: true,
        autoload: true,
        stepsBeforeSave: 1,
        options: {
          local: { key: STORAGE_PROJECT },
        },
      },
      i18n: {
        locale: 'zh',
        localeFallback: 'zh',
        detectLocale: false,
        messages: {
          zh: mergeZhMessages(zhMessages),
        },
      },
      canvas: {
        // External highlighter uses getElementPos (zoom-aware) so the blue
        // selection box stays glued to the phone after Canvas.setZoom.
        extHl: true,
      },
      deviceManager: {
        devices: [
          // 不设 widthMedia。设了之后，样式管理器会把规则包进 max-width 媒体查询。
          { id: 'mobile', name: 'mobile', width: '375px', height: '812px' },
          { id: 'tablet', name: 'tablet', width: '768px', height: '1024px' },
          { id: 'desktop', name: 'desktop', width: '1024px', height: '768px' },
        ],
      },
      plugins: [basicBlocksPlugin, webpageBlocksPlugin],
    })

    // 自定义存储增强：localStorage 优先 + IndexedDB 异步双写兜底，彻底解除 5MB 媒体配额瓶颈
    editor.Storage.add('local', {
      async load() {
        try {
          const raw = localStorage.getItem(STORAGE_PROJECT)
          if (raw) {
            const parsed = JSON.parse(raw) as ProjectData
            if (!isEmptyProjectData(parsed)) return parsed
          }
        } catch {
          /* ignore */
        }
        const idbData = await idbGet<ProjectData>(STORAGE_PROJECT)
        if (idbData && !isEmptyProjectData(idbData)) return idbData
        return {}
      },
      async store(data: ProjectData) {
        const json = JSON.stringify(data)
        const localOk = safeLocalSet(STORAGE_PROJECT, json)
        const idbOk = await idbSet(STORAGE_PROJECT, data)
        if (!localOk && !idbOk) {
          throw new Error('QuotaExceededError')
        }
      },
    })

    const stripPanels = () => {
      try {
        editor.Panels.getPanels().reset([])
      } catch {
        /* 面板已清空或 API 差异，无需处理 */
      }
    }
    stripPanels()
    editor.on('load', stripPanels)

    registerH5Blocks(editor)
    upgradeImageBlock(editor)
    upgradeImageType(editor)

    // 覆盖原生 open-assets 命令：拦截双击图片及自带选图逻辑，改用自研 React 高端现代弹窗
    editor.Commands.add('open-assets', {
      run: (ed: unknown, _sender: unknown, options: { target?: import('grapesjs').Component } = {}) => {
        const target = options.target || (ed as import('grapesjs').Editor).getSelected()
        setAssetModalTarget(target || null)
        setAssetModalOpen(true)
      },
    } as never)

    // 双击画布中的图片组件（或背景图目标）时，自动呼起自研自定义选图/换图弹窗
    editor.on('component:dblclick', (comp: import('grapesjs').Component) => {
      if (!comp) return
      const type = String(comp.get('type') || '')
      const tag = String(comp.get('tagName') || '').toLowerCase()
      const isImg = type === 'image' || tag === 'img'
      const hasBg = !!comp.getAttributes()?.['data-img-target']
      if (isImg || hasBg) {
        setAssetModalTarget(comp)
        setAssetModalOpen(true)
      }
    })

    injectFrameChrome(editor)
    editor.on('canvas:frame:load', () => injectFrameChrome(editor))
    editor.on('load', () => setTimeout(() => injectFrameChrome(editor), 0))

    const stageCtrl = createStageController(editor, canvasHostEl, shellEl, (pct, auto) => {
      setZoomPct(pct)
      setIsAutoZoom(auto)
    })
    stageCtrlRef.current = stageCtrl
    const fit = () => stageCtrl.fit()
    fitStageRef.current = fit
    editor.on('device:select', () => {
      setTimeout(() => injectFrameChrome(editor), 0)
      setTimeout(() => fit(), 0)
      setTimeout(() => fit(), 80)
    })

    const disposeBlockClick = installBlockClickInsert(editor, blocksEl)
    const onCanvasWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      e.preventDefault()
      stageCtrl.stepZoom(e.deltaY < 0 ? 10 : -10)
    }
    canvasHostEl.addEventListener('wheel', onCanvasWheel, { passive: false })

    ensureAssetsMountedRef.current = () => {}

    installCategoryNormalization(editor)
    installLayerNaming(editor)
    installZhI18n(editor)
    editor.on('load', () => installZhI18n(editor))
    applySectorZhOnAdd(editor)

    // 项目 JSON 是当前页真源。只有它为空时才回填快照或示例。
    let snapshotWarned = false
    let lastSnapshot = { html: '', css: '', title: '' }
    ackedRevRef.current = readRevision()
    const markStale = () => {
      if (staleRef.current) return
      staleRef.current = true
      blockReasonRef.current = 'stale'
      Message.warning('另一个标签页已写入更新。刷新后再编辑，避免覆盖那边的内容。')
    }
    markStaleRef.current = markStale
    const takeWriteTurn = () => {
      if (staleRef.current) return false
      if (readRevision() !== ackedRevRef.current) {
        markStale()
        return false
      }
      const claimed = claimRevision(ackedRevRef.current)
      if (claimed === null) {
        markStale()
        return false
      }
      ackedRevRef.current = claimed
      return true
    }
    const syncSnapshot = () => {
      if (suspendSnapshotRef.current || staleRef.current) return
      const pageTitle = titleRef.current.trim() || TITLE_DEFAULT
      const html = editor.getHtml() || ''
      const css = editor.getCss() ?? ''
      if (htmlWeight(html) < MIN_AUTOSAVE_HTML || isLegacyBuiltinHtml(pageTitle, html)) return
      if (html === lastSnapshot.html && css === lastSnapshot.css && pageTitle === lastSnapshot.title) {
        dirtyRef.current = false
        return
      }
      if (!takeWriteTurn()) return
      lastSnapshot = { html, css, title: pageTitle }
      persistSlot(editor, pageTitle)
      dirtyRef.current = false
      void writeSnapshotAsync(html, css, pageTitle).then((result) => {
        if (result !== 'failed') pushPreviewBridge(html, css, pageTitle)
        if (result === 'local' || snapshotWarned) return
        snapshotWarned = true
        if (result === 'idb') Message.warning('本地 localStorage 空间已满，已改写入 IndexedDB')
        else {
          blockReasonRef.current = 'storage'
          Message.error('自动保存失败：本地存储不可用')
        }
      })
    }
    const finishRestore = () => {
      syncSnapshot()
      requestAnimationFrame(() => fit())
      setTimeout(fit, 80)
    }
    editor.on('storage:load', (data) => {
      const curHtml = localStorage.getItem(STORAGE_HTML) || ''
      if (isEmptyProjectData(data) || isLegacyBuiltinHtml(titleRef.current, curHtml)) {
        restoreSnapshotOrSample(editor, titleRef.current, (dev) => setDevice(dev), finishRestore)
      }
      syncSnapshot()
      requestAnimationFrame(() => fit())
      setTimeout(fit, 80)
    })
    editor.on('storage:store', syncSnapshot)
    editor.on('load', () => {
      window.setTimeout(() => {
        const liveHtml = editor.getHtml() || ''
        if (
          (htmlWeight(liveHtml) < MIN_AUTOSAVE_HTML && storedProjectIsEmpty()) ||
          isLegacyBuiltinHtml(titleRef.current, liveHtml)
        ) {
          restoreSnapshotOrSample(editor, titleRef.current, (dev) => setDevice(dev), finishRestore)
        }
        syncSnapshot()
        fit()
      }, 60)
    })
    const initialDev = findTemplateByTitle(titleRef.current)?.defaultDevice || 'mobile'
    editor.setDevice(initialDev)
    syncSnapshot()

    const clampToolbar = createToolbarClamp(shellEl)
    const scheduleToolbarClamp = () => {
      requestAnimationFrame(() => {
        clampToolbar()
        setTimeout(clampToolbar, 0)
        setTimeout(clampToolbar, 50)
      })
    }
    editor.on('canvas:tools:update', scheduleToolbarClamp)
    editor.on('component:selected', scheduleToolbarClamp)
    editor.on('frame:scroll', scheduleToolbarClamp)

    const syncUndo = () => {
      const um = editor.UndoManager
      setCanUndo(um.hasUndo())
      setCanRedo(um.hasRedo())
    }
    editor.on('update', () => {
      dirtyRef.current = true
      syncUndo()
    })
    editor.on('change:changesCount', syncUndo)
    syncUndo()
    dirtyRef.current = false

    const labelFor = (sel: import('grapesjs').Component) => {
      const tag = String(sel.get('tagName') || sel.get('type') || '组件')
      const customName = sel.get('name') as string | undefined
      return (
        customName ||
        ({
          wrapper: '页面',
          'h5-button': '按钮',
          link: '链接/按钮',
          image: '图片',
          text: '文本',
          video: '视频',
          map: '地图',
          label: '标签',
          default: '盒子',
          '': '盒子',
        } as Record<string, string>)[String(sel.get('type') || tag)] ||
        tag
      )
    }

    const dedupeSelectorMount = () => {
      const mount = selectorsRef.current
      if (!mount) return
      const tags = [...mount.querySelectorAll(':scope > .gjs-clm-tags')]
      tags.slice(1).forEach((n) => n.remove())
    }

    const syncSelected = () => {
      const sel = editor.getSelected()
      setSelectedLabel(sel ? labelFor(sel) : '页面')
      if (!sel) {
        setBreadcrumb(['页面'])
      } else {
        const trail: string[] = []
        let cur: import('grapesjs').Component | undefined = sel
        let guard = 0
        while (cur && guard < 8) {
          guard++
          const lbl = labelFor(cur)
          if (trail[0] !== lbl) trail.unshift(lbl)
          if (String(cur.get('type') || '') === 'wrapper') break
          cur = cur.parent?.()
        }
        if (trail[0] !== '页面') trail.unshift('页面')
        setBreadcrumb(trail.slice(-4))
      }
      dedupeSelectorMount()
    }

    // 单击文字时回到最近的业务组件。双击（detail >= 2）和正在输入时不抢，否则光标会被清掉。
    editor.on(
      'component:selected',
      (comp: { get: (key: string) => unknown; parent?: () => typeof comp | undefined }, opts?: { event?: Event }) => {
        if (!comp) return
        try {
          const detail = opts?.event && 'detail' in opts.event ? Number(opts.event.detail) : 0
          if (detail >= 2 || editor.getEditing()) return
          const type = String(comp.get('type') || '')
          const tag = String(comp.get('tagName') || '').toLowerCase()
          const isTextHit = type === 'text' || type === 'textnode' || tag === 'span'
          if (!isTextHit) return
          const root = selectRootTarget(comp as Parameters<typeof selectRootTarget>[0])
          const rootType = root ? String(root.get('type') || '') : ''
          const atomicRoot = root && ATOMIC_ROOT_TYPES.has(rootType) ? root : null
          const parent = comp.parent?.()
          const parentType = String(parent?.get('type') || '')
          const parentTag = String(parent?.get('tagName') || '').toLowerCase()
          const linkParent =
            parent && (parentType === 'link' || parentType === 'h5-button' || parentTag === 'a')
              ? parent
              : null
          const target = atomicRoot || linkParent
          if (!target || target === comp) return
          if (editor.getSelected() === target) return
          editor.select(target as Parameters<Editor['select']>[0])
        } catch {
          /* 选中兜底：异常时保持 Grapes 默认选中行为 */
        }
      },
    )

    editor.on('component:selected', syncSelected)
    editor.on('component:deselected', syncSelected)
    syncSelected()

    editorRef.current = editor
    setLiveEditor(editor)
    setReady(true)
    // 调试句柄：URL 带 ?debug=1 时暴露实例，供无头冒烟/排障用
    if (window.location.search.includes('debug')) {
      ;(window as unknown as { __lowcodeEditor?: Editor }).__lowcodeEditor = editor
    }
    requestAnimationFrame(dedupeSelectorMount)
    setTimeout(dedupeSelectorMount, 0)
    setTimeout(dedupeSelectorMount, 300)
    requestAnimationFrame(fit)
    setTimeout(fit, 80)
    setTimeout(fit, 320)

    let ro: ResizeObserver | null = null
    if (canvasHostEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => fit())
      ro.observe(canvasHostEl)
    }
    const onWinResize = () => fit()
    window.addEventListener('resize', onWinResize)

    const onStorage = (event: StorageEvent) => {
      const key = event.key
      if (!key) return
      const watched =
        key === STORAGE_REVISION ||
        key === STORAGE_HTML ||
        key === STORAGE_PROJECT ||
        key.startsWith(STORAGE_PAGES_PREFIX)
      if (!watched) return
      if (readRevision() !== ackedRevRef.current) markStale()
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current || staleRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    const onPageHide = () => {
      syncSnapshot()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('beforeunload', onBeforeUnload)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      disposeBlockClick()
      canvasHostEl.removeEventListener('wheel', onCanvasWheel)
      ro?.disconnect()
      window.removeEventListener('resize', onWinResize)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('beforeunload', onBeforeUnload)
      window.removeEventListener('pagehide', onPageHide)
      if (fitStageRef.current === fit) fitStageRef.current = null
      if (stageCtrlRef.current === stageCtrl) stageCtrlRef.current = null
      try {
        editor.destroy()
      } catch {
        /* 编辑器可能已被销毁，释放失败可忽略 */
      }
      document.querySelectorAll('body > .sp-container').forEach((n) => n.remove())
      ;[blocksEl, layersEl, assetsEl, stylesEl, traitsEl, selectorsEl].forEach((el) => {
        el.innerHTML = ''
      })
      editorRef.current = null
      setLiveEditor(null)
      setReady(false)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 编辑器只初始化一次，ref 引用稳定
  }, [])

  const getEditor = () => editorRef.current

  const storageFailMessage = (prefix = '保存失败：') => {
    const reason =
      blockReasonRef.current === 'stale'
        ? '另一个标签页已写入更新，刷新后再保存'
        : '本地存储空间不足，或浏览器禁止了本地存储'
    blockReasonRef.current = null
    return `${prefix}${reason}`
  }

  const persistExport = async (pageTitle = title.trim() || TITLE_DEFAULT): Promise<boolean> => {
    const ed = getEditor()
    if (!ed) return false
    if (staleRef.current) {
      blockReasonRef.current = 'stale'
      return false
    }
    try {
      await ed.store()
    } catch {
      /* ignore */
    }
    if (staleRef.current) {
      blockReasonRef.current = 'stale'
      return false
    }
    const claimed = claimRevision(ackedRevRef.current)
    if (claimed === null) {
      markStaleRef.current()
      blockReasonRef.current = 'stale'
      return false
    }
    ackedRevRef.current = claimed
    persistSlot(ed, pageTitle, true)
    const html = ed.getHtml() || ''
    const css = ed.getCss() ?? ''
    const result = await writeSnapshotAsync(html, css, pageTitle)
    if (result === 'failed') {
      blockReasonRef.current = 'storage'
      return false
    }
    pushPreviewBridge(html, css, pageTitle)
    dirtyRef.current = false
    return true
  }

  const finishSave = (ok: boolean, failMessage: string, successMessage: string) => {
    if (!ok) {
      setSaveStatus('idle')
      Message.error(failMessage)
      return
    }
    setSaveStatus('saved')
    Message.success(successMessage)
    setTimeout(() => setSaveStatus('idle'), 1600)
  }

  const onSave = () => {
    setSaveStatus('saving')
    void persistExport().then((ok) => {
      finishSave(ok, storageFailMessage(), '已保存到本地')
    })
  }

  const deliverHtml = (ed: Editor, pageTitle: string) => {
    const html = buildExportHtml(ed, pageTitle)
    if (isHeavyExport(html)) {
      Message.warning('导出文件超过 1.5MB。图片以 base64 嵌在 HTML 里，微信里打开会偏慢。')
    }
    downloadText(`${pageTitle}.html`, html, 'text/html')
  }

  const onPublish = () => {
    const ed = getEditor()
    if (!ed) return
    const previewTab = window.open('', '_blank')
    setSaveStatus('saving')
    const pageTitle = title.trim() || TITLE_DEFAULT
    void persistExport(pageTitle).then(async (ok) => {
      if (!ok) {
        previewTab?.close()
        setSaveStatus('idle')
        Message.error(storageFailMessage())
        return
      }
      const serverRes = await publishPageToServer({
        pageTitle,
        html: ed.getHtml() || '',
        css: ed.getCss() ?? '',
      })
      deliverHtml(ed, pageTitle)
      if (previewTab) {
        previewTab.location.href = serverRes?.previewQueryPath || appPath('/preview')
      }
      setSaveStatus('saved')
      Message.success(
        serverRes
          ? `已生成云端短链 /lowcode/p/${serverRes.id} 并导出 HTML`
          : '已导出 HTML，并打开同域预览。预览里的提交会回到表单数据。',
      )
      setTimeout(() => setSaveStatus('idle'), 1600)
    })
  }

  const onExportHtml = () => {
    const ed = getEditor()
    if (!ed) return
    const pageTitle = title.trim() || TITLE_DEFAULT
    void persistExport(pageTitle).then((ok) => {
      if (!ok) {
        Message.error(storageFailMessage('导出失败：'))
        return
      }
      deliverHtml(ed, pageTitle)
      Message.success('HTML 已导出。部署在本站同域，或填写了表单接收地址，提交才会回到这里。')
    })
  }

  const onExportJson = () => {
    const ed = getEditor()
    if (!ed) return
    const curTitle = title.trim() || TITLE_DEFAULT
    const bundle: ExportBundleV2 = {
      version: 2,
      title: curTitle,
      pageSettings: loadPageSettings(curTitle),
      project: ed.getProjectData(),
    }
    downloadText(
      `${curTitle}-project.json`,
      JSON.stringify(bundle, null, 2),
      'application/json',
    )
    Message.success('项目 JSON（含页面营销配置）已导出')
  }

  const onImportJson = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const raw = JSON.parse(text) as Partial<ExportBundleV2> & ProjectData
        if (!raw || typeof raw !== 'object') throw new Error('invalid project')
        const ed = getEditor()
        if (!ed) return
        const curTitle = title.trim() || TITLE_DEFAULT
        const isV2 = raw.version === 2 && raw.project && typeof raw.project === 'object'
        const projectData = (isV2 ? raw.project : raw) as ProjectData
        ed.loadProjectData(projectData)
        if (isV2 && raw.pageSettings && typeof raw.pageSettings === 'object') {
          savePageSettings(curTitle, { ...raw.pageSettings, title: curTitle })
        }
        const ok = await persistExport(curTitle)
        if (!ok) {
          Message.error(storageFailMessage('项目已导入，但'))
          return
        }
        Message.success('项目 JSON 已成功导入')
      } catch {
        Message.error('导入失败：不是有效的项目 JSON 文件')
      }
    }
    input.click()
  }

  const onResetSample = () => {
    if (!window.confirm('加载示例页？当前未保存的修改将丢失。')) return
    const ed = getEditor()
    if (!ed) return
    clearEditorStorage()
    loadSamplePage(ed)
    titleRef.current = TITLE_DEFAULT
    setTitle(TITLE_DEFAULT)
    ed.setDevice('mobile')
    setDevice('mobile')
    void persistExport(TITLE_DEFAULT).then((ok) => {
      if (!ok) {
        Message.error(storageFailMessage('示例页已载入，但'))
        return
      }
      Message.success('已恢复 2026 圣诞狂欢嘉年华示例页')
    })
  }

  const openPreview = (inTab: boolean) => {
    const pageTitle = title.trim() || TITLE_DEFAULT
    const previewTab = inTab ? null : window.open('', '_blank')
    void persistExport(pageTitle).then(async (ok) => {
      if (!ok) {
        previewTab?.close()
        Message.error(storageFailMessage('预览前保存失败：'))
        return
      }
      const ed = getEditor()
      const serverRes = ed
        ? await publishPageToServer({
            pageTitle,
            html: ed.getHtml() || '',
            css: ed.getCss() ?? '',
          })
        : null
      const targetUrl = serverRes?.previewQueryPath || appPath('/preview')
      if (inTab) window.location.assign(targetUrl)
      else if (previewTab) previewTab.location.href = targetUrl
      else window.open(targetUrl, '_blank', 'noopener,noreferrer')
    })
  }

  const onPreview = () => openPreview(false)
  const onPreviewInTab = () => openPreview(true)

  const onDevice = (id: DeviceId) => {
    const ed = getEditor()
    if (!ed) return
    ed.setDevice(id)
    setDevice(id)
    stageCtrlRef.current?.resetAutoFit()
    requestAnimationFrame(() => fitStageRef.current?.())
    setTimeout(() => fitStageRef.current?.(), 60)
  }

  const switchPage = (next: string) => {
    const target = next.trim() || TITLE_DEFAULT
    if (target === title) return
    const ed = getEditor()
    if (!ed) return

    suspendSnapshotRef.current = true
    const epoch = ++snapshotEpochRef.current
    void (async () => {
      try {
        persistSlot(ed, title)
        setTitle(target)
        titleRef.current = target
        const saved = await loadPageSlotAsync(target)
        if (titleRef.current !== target) return
        const tplMeta = findTemplateByTitle(target)
        const targetDev: DeviceId = tplMeta?.defaultDevice || 'mobile'
        if (saved && pageSlotHasContent(saved) && !isLegacyBuiltinHtml(target, saved.html)) {
          applySlot(ed, saved)
          ed.setDevice(targetDev)
          setDevice(targetDev)
        } else {
          const dev = await loadBuiltinPageAsync(ed, target)
          ed.setDevice(dev)
          setDevice(dev)
        }
        stageCtrlRef.current?.resetAutoFit()
      } finally {
        if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
      }
      if (titleRef.current !== target) return
      const ok = await persistExport(target)
      if (!ok) Message.error(storageFailMessage('页面已切换，但'))
      else Message.success(`已切换到「${target}」`)
    })().catch(() => {
      if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
      Message.error('页面切换失败')
    })
  }

  const applyTemplate = async (tpl: TemplateMeta, mode: 'switch' | 'new' | 'reset') => {
    const ed = getEditor()
    if (!ed) return

    if (mode === 'reset') {
      const epoch = ++snapshotEpochRef.current
      suspendSnapshotRef.current = true
      try {
        if (tpl.pageTitle !== title) {
          persistSlot(ed, title)
          setTitle(tpl.pageTitle)
          titleRef.current = tpl.pageTitle
        }
        await removePageSlot(tpl.pageTitle)
        const dev = await loadBuiltinPageAsync(ed, tpl.pageTitle)
        ed.setDevice(dev)
        setDevice(dev)
        stageCtrlRef.current?.resetAutoFit()
      } finally {
        if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
      }
      const ok = await persistExport(tpl.pageTitle)
      if (!ok) Message.error(storageFailMessage('模板已重置，但'))
      else Message.success(`已重置为最新组件版「${tpl.pageTitle}」`)
      return
    }

    if (mode === 'switch') {
      if (tpl.pageTitle !== title) {
        switchPage(tpl.pageTitle)
        return
      }
      // 已在当前模板页时点击打开/重置，直接恢复最新官方组件模板
      await applyTemplate(tpl, 'reset')
      return
    }

    const existing = new Set([...BUILTIN_PAGES, ...customPages])
    let n = 1
    while (existing.has(`${tpl.pageTitle} ${n}`)) n += 1
    const nextName = `${tpl.pageTitle} ${n}`

    const epoch = ++snapshotEpochRef.current
    suspendSnapshotRef.current = true
    try {
      persistSlot(ed, title)
      const data = await tpl.loadContent()
      const nextPages = [...customPages, nextName]
      setCustomPages(nextPages)
      saveCustomPages(nextPages)
      setTitle(nextName)
      titleRef.current = nextName
      savePageSettings(nextName, {
        ...loadPageSettings(nextName),
        title: nextName,
        bgColor: data.bgColor || '#FFFFFF',
      })
      ed.setDevice(tpl.defaultDevice)
      setDevice(tpl.defaultDevice)
      ed.setStyle(data.css)
      ed.setComponents(data.html)
      stageCtrlRef.current?.resetAutoFit()
    } finally {
      if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
    }
    const ok = await persistExport(nextName)
    if (!ok) Message.error(storageFailMessage('已创建模板副本，但'))
    else Message.success(`已基于模板新建「${nextName}」`)
  }

  const createBlankPage = (customName?: string) => {
    const ed = getEditor()
    if (!ed) return
    const existing = new Set([...BUILTIN_PAGES, ...customPages])
    let nextName = (customName || '').trim()
    if (!nextName) {
      let n = 1
      while (existing.has(`空白页 ${n}`)) n += 1
      nextName = `空白页 ${n}`
    }
    if (existing.has(nextName)) {
      Message.warning(`「${nextName}」已存在`)
      return
    }

    const epoch = ++snapshotEpochRef.current
    suspendSnapshotRef.current = true
    try {
      persistSlot(ed, title)
      const nextPages = [...customPages, nextName]
      setCustomPages(nextPages)
      saveCustomPages(nextPages)
      setTitle(nextName)
      titleRef.current = nextName
      loadBlankPage(ed)
    } finally {
      if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
    }
    void persistExport(nextName).then((ok) => {
      if (!ok) Message.error(storageFailMessage('新建空白页成功，但'))
      else Message.success(`已新建空白页「${nextName}」`)
    })
  }

  const deleteCustomPage = async (pageName: string) => {
    const target = pageName.trim()
    if (!target || BUILTIN_PAGES.has(target)) {
      Message.warning('系统内置模板页不支持删除')
      return
    }
    const ed = getEditor()
    const nextPages = customPages.filter((p) => p !== target)
    setCustomPages(nextPages)
    saveCustomPages(nextPages)
    await removePageSlot(target)
    discardPageSettings(target)
    removeServerPageBinding(target)

    if (title === target && ed) {
      const fallback = nextPages[0] || TITLE_DEFAULT
      const epoch = ++snapshotEpochRef.current
      suspendSnapshotRef.current = true
      try {
        setTitle(fallback)
        titleRef.current = fallback
        const saved = await loadPageSlotAsync(fallback)
        if (saved && pageSlotHasContent(saved)) applySlot(ed, saved)
        else await loadBuiltinPageAsync(ed, fallback)
        const dev = findTemplateByTitle(fallback)?.defaultDevice || 'mobile'
        ed.setDevice(dev)
        setDevice(dev)
        stageCtrlRef.current?.resetAutoFit()
      } finally {
        if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
      }
      await persistExport(fallback)
    }
    Message.success(`已删除自定义页面「${target}」`)
  }

  const refreshCanvas = () => {
    const ed = getEditor()
    if (!ed) return
    try {
      ed.Canvas.refresh()
    } catch {
      /* 刷新失败时画布仍可用 */
    }
    stageCtrlRef.current?.resetAutoFit()
    Message.success('画布已恢复自适应缩放')
  }

  // 快捷键：Ctrl/Cmd+S 保存，Ctrl/Cmd+Z 撤销，Ctrl/Cmd+Shift+Z / Ctrl/Cmd+Y 重做。
  // 输入态（input/textarea/select/contenteditable）与画布 iframe 内不拦截，
  // 画布里的编辑走 Grapes 自带 keymap。
  // latest-ref 模式：每次渲染同步最新 onSave 闭包，避免快捷键吃到过期的 title
  const onSaveRef = useRef(onSave)
  onSaveRef.current = onSave

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const el = document.activeElement
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'SELECT' ||
          (el as HTMLElement).isContentEditable)
      ) {
        return
      }
      const key = e.key.toLowerCase()
      if (key === 's') {
        e.preventDefault()
        onSaveRef.current()
      } else if (key === 'z') {
        e.preventDefault()
        if (e.shiftKey) getEditor()?.runCommand('core:redo')
        else getEditor()?.runCommand('core:undo')
      } else if (key === 'y') {
        e.preventDefault()
        getEditor()?.runCommand('core:redo')
      } else if (key === 'd') {
        const ed = getEditor()
        const sel = ed?.getSelected()
        const parent = sel?.parent?.()
        const isRoot =
          !sel ||
          String(sel.get('type') || '') === 'wrapper' ||
          (sel.getClasses?.() || []).includes('h5-page')
        if (ed && sel && parent && !isRoot) {
          e.preventDefault()
          const idx = parent.components().indexOf(sel)
          const cloned = sel.clone()
          const ins = parent.append(cloned, { at: idx + 1 })
          const next = Array.isArray(ins) ? ins[0] : ins
          if (next) ed.select(next)
          Message.success('已克隆组件 (⌘D)')
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return {
    ready,
    liveEditor,
    canUndo,
    canRedo,
    device,
    zoomPct,
    isAutoZoom,
    stepZoom: (delta: number) => stageCtrlRef.current?.stepZoom(delta),
    setManualZoom: (pct: number) => stageCtrlRef.current?.setManualZoom(pct),
    resetAutoFit: () => stageCtrlRef.current?.resetAutoFit(),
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
    ensureAssetsMounted: () => {
      ensureAssetsMountedRef.current?.()
    },
    assetModalOpen,
    assetModalTarget,
    openAssetModal: (target?: import('grapesjs').Component | null) => {
      setAssetModalTarget(target || null)
      setAssetModalOpen(true)
    },
    closeAssetModal: () => {
      setAssetModalOpen(false)
      setAssetModalTarget(null)
    },
    logicModalOpen,
    openLogicModal: () => setLogicModalOpen(true),
    closeLogicModal: () => setLogicModalOpen(false),
    qrModalOpen,
    openQrModal: () => setQrModalOpen(true),
    closeQrModal: () => setQrModalOpen(false),
    settingsModalOpen,
    openSettingsModal: () => setSettingsModalOpen(true),
    closeSettingsModal: () => setSettingsModalOpen(false),
    onTitleChange: async (newTitle: string) => {
      const next = newTitle.trim()
      if (!next || next === title) return true
      if (pageSlotHasContent(await loadPageSlotAsync(next))) {
        Message.warning(`「${next}」已有页面，换一个标题`)
        return false
      }
      const epoch = ++snapshotEpochRef.current
      suspendSnapshotRef.current = true
      try {
        const prev = title
        const ed = getEditor()
        if (ed) persistSlot(ed, prev, true)
        const moved = await relocatePageSlot(prev, next)
        if (!moved) {
          Message.warning(`「${next}」已有页面，换一个标题`)
          return false
        }
        relocateServerPageBinding(prev, next)
        titleRef.current = next
        setTitle(next)
        safeLocalSet(STORAGE_TITLE, next)
        const kept = customPages.filter((name) => name !== prev && name !== next)
        const nextPages = BUILTIN_PAGES.has(next) ? kept : [...kept, next]
        setCustomPages(nextPages)
        saveCustomPages(nextPages)
        return true
      } finally {
        if (snapshotEpochRef.current === epoch) suspendSnapshotRef.current = false
      }
    },
  }
}

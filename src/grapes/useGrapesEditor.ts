import { useEffect, useRef, useState, type RefObject } from 'react'
import grapesjs, { type Editor, type ProjectData } from 'grapesjs'
import { Message } from '@arco-design/web-react'

import {
  basicBlocksPlugin,
  upgradeImageBlock,
  upgradeImageType,
  webpageBlocksPlugin,
  zhMessages,
} from './editor/plugins'
import { mergeZhMessages } from './editor/zh'
import { installCategoryNormalization } from './editor/categories'
import { installLayerNaming } from './editor/layerNaming'
import { applySectorZhOnAdd, installZhI18n } from './editor/i18nSetup'
import {
  createFitStage,
  createToolbarClamp,
  injectFrameChrome,
} from './editor/canvasStage'
import { registerH5Blocks } from './h5Blocks'
import { ATOMIC_ROOT_TYPES, selectRootTarget } from './components/define'
import { applyImageToComponent } from './components/assetHelpers'
import { BLANK_CSS, SAMPLE_CSS, SAMPLE_HTML, SPRING_CSS, SPRING_HTML } from './sampleContent'
import { buildPageDocument, isHeavyExport } from './pageDocument'
import { appPath } from '@/appPath'
import {
  STORAGE_CSS,
  STORAGE_HTML,
  STORAGE_PAGES_PREFIX,
  STORAGE_PROJECT,
  STORAGE_REVISION,
  STORAGE_TITLE,
  claimRevision,
  clearEditorStorage,
  downloadText,
  idbGet,
  idbSet,
  isEmptyProjectData,
  loadCustomPages,
  loadPageSlotAsync,
  loadSavedExportAsync,
  migrateLegacyStorage,
  pageSlotHasContent,
  readRevision,
  relocatePageSlot,
  safeLocalSet,
  saveCustomPages,
  savePageSlot,
  writeSnapshotAsync,
  type PageSlotRecord,
} from './storage'

export type DeviceId = 'mobile' | 'tablet' | 'desktop'
export type LeftPanel = 'blocks' | 'layers' | 'assets' | null
export type SaveStatus = 'idle' | 'saving' | 'saved'

export const TITLE_DEFAULT = '圣诞狂欢活动页'
const SPRING_PAGE = '春季焕新活动页'
const BLANK_PAGE = '空白活动页'
const BUILTIN_PAGES = new Set([TITLE_DEFAULT, SPRING_PAGE, BLANK_PAGE])
const MIN_AUTOSAVE_HTML = 20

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

function loadSpringPage(editor: Editor) {
  editor.setStyle(SPRING_CSS)
  editor.setComponents(SPRING_HTML)
}

function loadBlankPage(editor: Editor) {
  editor.setStyle(BLANK_CSS)
  editor.setComponents('<section class="h5-page"></section>')
}

function loadBuiltinPage(editor: Editor, pageTitle: string) {
  if (pageTitle === SPRING_PAGE) loadSpringPage(editor)
  else if (pageTitle === TITLE_DEFAULT) loadSamplePage(editor)
  else loadBlankPage(editor)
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

/** 项目 JSON 为空时才用快照；快照也没有时再放示例页。 */
function restoreSnapshotOrSample(editor: Editor) {
  const html = localStorage.getItem(STORAGE_HTML)
  const css = localStorage.getItem(STORAGE_CSS)
  if (html?.trim()) {
    editor.setStyle(css ?? '')
    editor.setComponents(html)
    return
  }
  void loadSavedExportAsync().then((snap) => {
    if (htmlWeight(editor.getHtml() || '') >= MIN_AUTOSAVE_HTML) return
    if (!snap?.html?.trim()) {
      loadSamplePage(editor)
      return
    }
    editor.setStyle(snap.css ?? '')
    editor.setComponents(snap.html)
  })
}

function buildExportHtml(editor: Editor, pageTitle: string) {
  return buildPageDocument({
    html: editor.getHtml() || '',
    css: editor.getCss() ?? '',
    title: pageTitle,
  })
}

export type GrapesEditorState = {
  ready: boolean
  liveEditor: Editor | null
  canUndo: boolean
  canRedo: boolean
  device: DeviceId
  title: string
  customPages: string[]
  saveStatus: SaveStatus
  selectedLabel: string
  getEditor: () => Editor | null
  onDevice: (id: DeviceId) => void
  switchPage: (next: string) => void
  createBlankPage: (customName?: string) => void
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
  const [device, setDevice] = useState<DeviceId>('mobile')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [title, setTitle] = useState(
    () => localStorage.getItem(STORAGE_TITLE) || TITLE_DEFAULT,
  )
  const [customPages, setCustomPages] = useState<string[]>(() => loadCustomPages())
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [selectedLabel, setSelectedLabel] = useState('页面')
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

    const fit = createFitStage(editor, canvasHostEl, shellEl)
    fitStageRef.current = fit
    editor.on('device:select', () => {
      setTimeout(() => injectFrameChrome(editor), 0)
      setTimeout(() => fit(), 0)
      setTimeout(() => fit(), 80)
    })

    const mountAssets = () => {
      const host = assetsRef.current
      if (!host) return
      try {
        const amEl = editor.AssetManager.render()
        if (amEl && host !== amEl.parentElement) {
          host.innerHTML = ''
          host.appendChild(amEl)
        }
      } catch {
        /* ignore */
      }
    }
    ensureAssetsMountedRef.current = mountAssets
    mountAssets()
    editor.on('load', mountAssets)
    editor.on('modal:close', () => setTimeout(mountAssets, 60))
    editor.on('asset:custom asset:add asset:remove', () => setTimeout(mountAssets, 60))

    const insertAsset = (src: string) => {
      applyImageToComponent(editor, src)
    }
    const onAssetsClick = (e: MouseEvent) => {
      const hit = e.target as HTMLElement | null
      // 删除按钮不触发插入
      if (hit?.closest?.('.gjs-am-close')) return
      const target = hit?.closest?.('.gjs-am-asset-image')
      if (!target) return
      // 资源缩略图以 background-image 呈现（无 <img>）
      const preview = target.querySelector<HTMLElement>('.gjs-am-preview')
      const bg = preview?.style?.backgroundImage || ''
      const m = bg.match(/url\(['"]?([^'")]+)['"]?\)/)
      const src = m?.[1] || ''
      if (!src) return
      insertAsset(src)
      // 在选图弹框内点击：应用后关闭弹框
      if (hit && hit.closest('.gjs-mdl-container')) {
        try {
          editor.Modal.close()
        } catch {
          /* ignore */
        }
      }
    }
    // 全局监听：左侧资源面板与 Grapes 选图弹框里的资源缩略图都能替换/插入
    document.addEventListener('click', onAssetsClick)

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
      if (htmlWeight(html) < MIN_AUTOSAVE_HTML) return
      if (html === lastSnapshot.html && css === lastSnapshot.css && pageTitle === lastSnapshot.title) {
        dirtyRef.current = false
        return
      }
      if (!takeWriteTurn()) return
      lastSnapshot = { html, css, title: pageTitle }
      persistSlot(editor, pageTitle)
      dirtyRef.current = false
      void writeSnapshotAsync(html, css, pageTitle).then((result) => {
        if (result === 'local' || snapshotWarned) return
        snapshotWarned = true
        if (result === 'idb') Message.warning('本地 localStorage 空间已满，已改写入 IndexedDB')
        else {
          blockReasonRef.current = 'storage'
          Message.error('自动保存失败：本地存储不可用')
        }
      })
    }
    editor.on('storage:load', (data) => {
      if (isEmptyProjectData(data)) restoreSnapshotOrSample(editor)
      syncSnapshot()
      requestAnimationFrame(() => fit())
      setTimeout(fit, 80)
    })
    editor.on('storage:store', syncSnapshot)
    editor.on('load', () => {
      window.setTimeout(() => {
        if (htmlWeight(editor.getHtml() || '') < MIN_AUTOSAVE_HTML && storedProjectIsEmpty()) {
          restoreSnapshotOrSample(editor)
        }
        syncSnapshot()
        fit()
      }, 60)
    })
    editor.setDevice('mobile')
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

    const boostLayerIndent = () => {
      layersEl.querySelectorAll<HTMLElement>('.gjs-layer-title').forEach((el) => {
        const current = Number.parseFloat(el.style.paddingLeft || '0')
        if (!Number.isFinite(current)) return
        const prev = Number(el.dataset.indentBase ?? '')
        const base = Number.isFinite(prev) && Math.abs(current - prev * 1.7) < 0.6 ? prev : current
        const next = Math.round(base * 1.7)
        if (el.dataset.indentBase && Math.abs(current - next) < 0.6) return
        el.dataset.indentBase = String(base)
        el.style.paddingLeft = `${next}px`
      })
    }
    const layerObserver = new MutationObserver(() => boostLayerIndent())
    layerObserver.observe(layersEl, { childList: true, subtree: true })
    boostLayerIndent()
    editor.on('component:selected', boostLayerIndent)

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
      layerObserver.disconnect()
      editor.off('component:selected', boostLayerIndent)
      ro?.disconnect()
      window.removeEventListener('resize', onWinResize)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('beforeunload', onBeforeUnload)
      window.removeEventListener('pagehide', onPageHide)
      document.removeEventListener('click', onAssetsClick)
      if (fitStageRef.current === fit) fitStageRef.current = null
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
    const result = await writeSnapshotAsync(ed.getHtml() || '', ed.getCss() ?? '', pageTitle)
    if (result === 'failed') {
      blockReasonRef.current = 'storage'
      return false
    }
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
    void persistExport(pageTitle).then((ok) => {
      if (!ok) {
        previewTab?.close()
        setSaveStatus('idle')
        Message.error(storageFailMessage())
        return
      }
      deliverHtml(ed, pageTitle)
      if (previewTab) previewTab.location.href = appPath('/preview')
      setSaveStatus('saved')
      Message.success('已导出 HTML，并打开同域预览。预览里的提交会回到表单数据。')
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
    downloadText(
      'lowcode-h5-project.json',
      JSON.stringify(ed.getProjectData(), null, 2),
      'application/json',
    )
    Message.success('项目 JSON 已导出')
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
        const data = JSON.parse(text) as ProjectData
        if (!data || typeof data !== 'object') throw new Error('invalid project')
        const ed = getEditor()
        if (!ed) return
        ed.loadProjectData(data)
        const ok = await persistExport()
        if (!ok) {
          Message.error(storageFailMessage('项目已导入，但'))
          return
        }
        Message.success('项目 JSON 已导入')
      } catch {
        Message.error('导入失败：不是有效的 GrapesJS 项目 JSON')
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
    void persistExport().then((ok) => {
      if (!ok) {
        Message.error(storageFailMessage('预览前保存失败：'))
        return
      }
      if (inTab) window.location.assign(appPath('/preview'))
      else window.open(appPath('/preview'), '_blank', 'noopener,noreferrer')
    })
  }

  const onPreview = () => openPreview(false)
  const onPreviewInTab = () => openPreview(true)

  const onDevice = (id: DeviceId) => {
    const ed = getEditor()
    if (!ed) return
    ed.setDevice(id)
    setDevice(id)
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
        if (saved && pageSlotHasContent(saved)) applySlot(ed, saved)
        else loadBuiltinPage(ed, target)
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

  const refreshCanvas = () => {
    const ed = getEditor()
    if (!ed) return
    try {
      ed.Canvas.refresh()
    } catch {
      /* 刷新失败时画布仍可用 */
    }
    fitStageRef.current?.()
    Message.success('画布已刷新')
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

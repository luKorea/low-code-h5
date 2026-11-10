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
import { selectRootTarget } from './components/define'
import { readSlideImages } from './components/display'
import { findAllByClass } from './components/text'
import { BLANK_CSS, SAMPLE_CSS, SAMPLE_HTML } from './sampleContent'
import { cleanExportHtml } from './exportCleanup'
import {
  STORAGE_CSS,
  STORAGE_HTML,
  STORAGE_PROJECT,
  STORAGE_TITLE,
  clearEditorStorage,
  downloadText,
  escapeHtml,
  isEmptyProjectData,
  neutralizeStyleBreakout,
  scrubLegacyStorage,
  writeSnapshot,
} from './storage'

export type DeviceId = 'mobile' | 'tablet' | 'desktop'
export type LeftPanel = 'blocks' | 'layers' | 'assets' | null
export type SaveStatus = 'idle' | 'saving' | 'saved'

export const TITLE_DEFAULT = '春季焕新活动页'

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
  editor.setStyle(BLANK_CSS)
  editor.setComponents('<section class="h5-page"></section>')
}

/**
 * 项目 JSON 缺失或为空时才用快照。
 * 快照也没有内容时才放示例页。已有页面不会被示例特征检查换掉。
 */
function restoreSnapshotOrSample(editor: Editor) {
  const html = localStorage.getItem(STORAGE_HTML)
  const css = localStorage.getItem(STORAGE_CSS)
  if (html && html.trim()) {
    editor.setStyle(css ?? '')
    editor.setComponents(html)
    return
  }
  loadSamplePage(editor)
}

function buildExportHtml(editor: Editor, pageTitle: string) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(pageTitle)}</title>
<style>
${neutralizeStyleBreakout(editor.getCss() ?? '')}
</style>
</head>
<body>
${cleanExportHtml(editor.getHtml())}
</body>
</html>`
}

export type GrapesEditorState = {
  ready: boolean
  liveEditor: Editor | null
  canUndo: boolean
  canRedo: boolean
  device: DeviceId
  title: string
  saveStatus: SaveStatus
  selectedLabel: string
  getEditor: () => Editor | null
  onDevice: (id: DeviceId) => void
  switchPage: (next: string) => void
  onSave: () => void
  onPublish: () => void
  onPreview: () => void
  onPreviewInTab: () => void
  onExportHtml: () => void
  onExportJson: () => void
  onImportJson: () => void
  onResetSample: () => void
  refreshCanvas: () => void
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
  const titleRef = useRef(TITLE_DEFAULT)

  const [ready, setReady] = useState(false)
  const [device, setDevice] = useState<DeviceId>('mobile')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [title, setTitle] = useState(
    () => localStorage.getItem(STORAGE_TITLE) || TITLE_DEFAULT,
  )
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [selectedLabel, setSelectedLabel] = useState('页面')
  const [liveEditor, setLiveEditor] = useState<Editor | null>(null)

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

    scrubLegacyStorage()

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
        // 内嵌后导出/预览自带图片，占用 localStorage 配额会有警告兜底。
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
        stepsBeforeSave: 2,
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
      if (!assetsRef.current) return
      assetsRef.current.innerHTML = ''
      const amEl = editor.AssetManager.render()
      if (amEl) assetsRef.current.appendChild(amEl)
    }
    mountAssets()
    editor.on('load', mountAssets)

    // 点击资源缩略图：替换选中图片组件，否则插入一张新图片到页面末尾
    const IMG_FIT_STYLE = { 'max-width': '100%', display: 'block', height: 'auto' }
    // 找到组件上声明了 data-img-target="bg" 的节点（商品卡图/缩略图/横幅/头图背景）
    const findBgTarget = (comp: import('grapesjs').Component): import('grapesjs').Component | undefined => {
      if ((comp.getAttributes?.() || {})['data-img-target'] === 'bg') return comp
      let hit: import('grapesjs').Component | undefined
      comp.components()?.forEach?.((c: import('grapesjs').Component) => {
        if (!hit) hit = findBgTarget(c)
      })
      return hit
    }
    const applyBg = (target: import('grapesjs').Component, src: string) => {
      target.addStyle({
        'background-image': `url("${src}")`,
        'background-size': 'cover',
        'background-position': 'center',
      })
    }
    const insertAsset = (src: string) => {
      const sel = editor.getSelected()
      if (sel && String(sel.get('type')) === 'image') {
        sel.addAttributes({ src })
        sel.addStyle(IMG_FIT_STYLE)
        Message.success('已替换选中图片')
        return
      }
      // 选中的是可配图组件（商品卡/横幅/图文条目/头图）→ 直接替换其背景图
      if (sel) {
        const bgTarget = findBgTarget(sel)
        if (bgTarget) {
          applyBg(bgTarget, src)
          Message.success('已替换组件图片')
          return
        }
      }
      // 轮播：应用到第一张还没有图的帧（全有图则替换第一帧），并同步帧图片属性。
      // 注意不能看模型 getStyle()：avoidInlineStyle 下样式在 id 规则里，模型 style 恒为空，
      // 以我们维护的 data-slide-images 为准。
      if (sel && String(sel.get('type')) === 'h5-carousel') {
        const slides = findAllByClass(sel, 'h5-carousel__slide')
        if (slides.length > 0) {
          const images = readSlideImages(sel)
          const firstEmpty = images.findIndex((u) => !u)
          const targetIdx = firstEmpty >= 0 ? Math.min(firstEmpty, slides.length - 1) : 0
          applyBg(slides[targetIdx], src)
          const next = [...images]
          while (next.length < slides.length) next.push('')
          next[targetIdx] = src
          sel.addAttributes({ 'data-slide-images': JSON.stringify(next) })
          Message.success(`已应用到轮播第 ${targetIdx + 1} 帧`)
          return
        }
      }
      // 追加到页面容器（.h5-page）内部，避免落在画布外层看不见
      const wrapper = editor.getWrapper()
      if (!wrapper) {
        editor.addComponents({ type: 'image', attributes: { src }, style: IMG_FIT_STYLE })
        Message.success('图片已插入页面')
        return
      }
      let page: import('grapesjs').Component | undefined
      wrapper
        .components()
        .forEach((c: import('grapesjs').Component) => {
          if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
        })
      const target: import('grapesjs').Component = page || wrapper
      const added = target.append({ type: 'image', attributes: { src }, style: IMG_FIT_STYLE })
      const imgComp = Array.isArray(added) ? added[0] : added
      if (imgComp && typeof imgComp.addStyle === 'function') {
        imgComp.addStyle(IMG_FIT_STYLE)
      }
      Message.success('图片已插入页面')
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

    // 项目 JSON 是画布真源。只有它为空时才回填快照或示例，避免刷新把用户改动盖掉。
    let snapshotWarned = false
    let lastSnapshot = { html: '', css: '', title: '' }
    const syncSnapshot = () => {
      const pageTitle = titleRef.current.trim() || TITLE_DEFAULT
      const html = editor.getHtml() || ''
      const css = editor.getCss() ?? ''
      // 画布还是空壳时不要把空 HTML 写回快照
      if (html.replace(/\s+/g, '').length < 20) return
      // 内容没变就不重复写盘（updatedAt 只在真实变化时更新）
      if (html === lastSnapshot.html && css === lastSnapshot.css && pageTitle === lastSnapshot.title) {
        return
      }
      lastSnapshot = { html, css, title: pageTitle }
      const ok = writeSnapshot(html, css, pageTitle)
      if (!ok && !snapshotWarned) {
        snapshotWarned = true
        Message.warning('本地存储空间不足，预览副本没有写上。请少用大图，或清理站点数据后再保存。')
      }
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
        const compact = (editor.getHtml() || '').replace(/\s+/g, '')
        if (compact.length < 20) {
          let projectEmpty = true
          const raw = localStorage.getItem(STORAGE_PROJECT)
          if (raw) {
            try {
              projectEmpty = isEmptyProjectData(JSON.parse(raw) as unknown)
            } catch {
              projectEmpty = true
            }
          }
          if (projectEmpty) {
            restoreSnapshotOrSample(editor)
          }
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
    editor.on('update', syncUndo)
    editor.on('change:changesCount', syncUndo)
    syncUndo()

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
          const parent = comp.parent?.()
          const parentType = String(parent?.get('type') || '')
          const parentTag = String(parent?.get('tagName') || '').toLowerCase()
          const linkParent =
            parent && (parentType === 'link' || parentType === 'h5-button' || parentTag === 'a')
              ? parent
              : null
          const target = root || linkParent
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

    // 另一个标签页保存了修改：提示而不是自动刷新，避免覆盖当前未保存的内容
    let lastStorageWarn = 0
    const onStorage = (e: StorageEvent) => {
      if (!e.key || (e.key !== STORAGE_HTML && e.key !== STORAGE_PROJECT)) return
      if (e.newValue === null) return
      const now = Date.now()
      if (now - lastStorageWarn < 8000) return
      lastStorageWarn = now
      Message.warning('检测到另一个标签页的修改。为避免相互覆盖，请先刷新页面再继续编辑。')
    }
    window.addEventListener('storage', onStorage)

    return () => {
      layerObserver.disconnect()
      editor.off('component:selected', boostLayerIndent)
      ro?.disconnect()
      window.removeEventListener('resize', onWinResize)
      window.removeEventListener('storage', onStorage)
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

  const persistExport = async (pageTitle = title.trim() || TITLE_DEFAULT): Promise<boolean> => {
    const ed = getEditor()
    if (!ed) return false
    try {
      await ed.store()
    } catch {
      return false
    }
    return writeSnapshot(ed.getHtml() || '', ed.getCss() ?? '', pageTitle)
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
      finishSave(ok, '保存失败：本地存储空间不足，或浏览器禁止了本地存储', '已保存到本地')
    })
  }

  const onPublish = () => {
    const ed = getEditor()
    if (!ed) return
    setSaveStatus('saving')
    const pageTitle = title.trim() || TITLE_DEFAULT
    void persistExport(pageTitle).then((ok) => {
      if (!ok) {
        setSaveStatus('idle')
        Message.error('保存失败：本地存储空间不足，或浏览器禁止了本地存储')
        return
      }
      downloadText(`${pageTitle}.html`, buildExportHtml(ed, pageTitle), 'text/html')
      setSaveStatus('saved')
      Message.success('已保存，并导出 HTML 文件')
      setTimeout(() => setSaveStatus('idle'), 1600)
    })
  }

  const onExportHtml = () => {
    const ed = getEditor()
    if (!ed) return
    const pageTitle = title.trim() || TITLE_DEFAULT
    void persistExport(pageTitle).then((ok) => {
      if (!ok) {
        Message.error('导出失败：本地存储空间不足，或浏览器禁止了本地存储')
        return
      }
      downloadText(`${pageTitle}.html`, buildExportHtml(ed, pageTitle), 'text/html')
      Message.success('HTML 已导出')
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
          Message.error('项目已导入，但写入本地存储失败')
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
        Message.error('示例页已载入，但写入本地存储失败')
        return
      }
      Message.success('已恢复春季焕新示例页')
    })
  }

  const openPreview = (inTab: boolean) => {
    void persistExport().then((ok) => {
      if (!ok) {
        Message.error('预览前保存失败：本地存储空间不足，或浏览器禁止了本地存储')
        return
      }
      if (inTab) window.location.assign('/preview')
      else window.open('/preview', '_blank', 'noopener,noreferrer')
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
    const target = String(next || TITLE_DEFAULT)
    if (target === title) return
    const ed = getEditor()
    if (!ed) return
    if (target === '空白活动页') {
      if (!window.confirm('切换到空白活动页？当前画布会被清空。')) return
      loadBlankPage(ed)
    } else if (target === TITLE_DEFAULT) {
      if (!window.confirm('切换到春季焕新活动页？当前画布会被示例页替换。')) return
      loadSamplePage(ed)
    }
    setTitle(target)
    titleRef.current = target
    void persistExport(target).then((ok) => {
      if (!ok) Message.error('页面已切换，但写入本地存储失败')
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
  }
}

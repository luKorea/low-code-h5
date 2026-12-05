import type { Editor } from 'grapesjs'
import { EDITOR_CHROME_CSS, FRAME_CHROME_CSS } from '@/grapes/templates/sampleContent'
import { RUNTIME_ACTIONS_CSS } from '@/grapes/delivery/runtimeActions'
import { ensurePhoneStatusBarDom } from '@/grapes/ui/overlays/phoneStatusBarDom'

export type DeviceId = 'mobile' | 'tablet' | 'desktop'

export const FRAME_SIZE: Record<string, { w: number; h: number }> = {
  mobile: { w: 375, h: 812 },
  tablet: { w: 768, h: 1024 },
  desktop: { w: 1024, h: 768 },
}

const TOOLBAR_TIP_ZH: Record<string, string> = {
  'select-parent': '选中父级容器',
  'tlb-move': '按住拖拽移动位置',
  'tlb-clone': '复制当前组件',
  'tlb-delete': '删除当前组件',
}

export function clearCssZoomHacks(scope: ParentNode) {
  scope.querySelectorAll('.gjs-frame-wrapper').forEach((node) => {
    const el = node as HTMLElement
    el.style.zoom = ''
    el.style.removeProperty('zoom')
    el.style.removeProperty('transform')
    el.style.removeProperty('transform-origin')
  })
}

/** 画布 iframe 内注入常驻样式（滚动 + 安全区 + 空画布引导 + 编辑态控件不抢焦点）。 */
export function injectFrameChrome(editor: Editor) {
  try {
    const doc = editor.Canvas.getDocument()
    if (!doc) return
    let style = doc.getElementById('h5-frame-chrome') as HTMLStyleElement | null
    if (!style) {
      style = doc.createElement('style')
      style.id = 'h5-frame-chrome'
      doc.head.appendChild(style)
    }
    style.textContent = `${FRAME_CHROME_CSS}\n${RUNTIME_ACTIONS_CSS}\n${EDITOR_CHROME_CSS}`
    const html = doc.documentElement
    const body = doc.body
    if (html) {
      html.style.height = '100%'
      html.style.overflowX = 'hidden'
      html.style.overflowY = 'auto'
    }
    if (body) {
      body.style.minHeight = '100%'
      body.style.margin = '0'
      body.style.overflow = 'visible'
      body.style.setProperty('-webkit-overflow-scrolling', 'touch')
    }
  } catch {
    /* iframe 文档未就绪时跳过注入 */
  }
}

/** 在手机框上显示或移除「首屏折叠参考线 (667px)」辅助标尺 */
export function syncFoldLineOverlay(shell: HTMLElement, visible: boolean) {
  const phone = shell.querySelector<HTMLElement>('.gjs-frame-wrapper')
  if (!phone) return
  const existing = phone.querySelector<HTMLElement>('.studio-fold-line')
  const isMobile = shell.classList.contains('editor-shell--mobile')
  if (!visible || !isMobile) {
    existing?.remove()
    return
  }
  if (existing) return
  const guide = document.createElement('div')
  guide.className = 'studio-fold-line'
  guide.setAttribute('aria-hidden', 'true')
  guide.innerHTML = '<span>首屏参考线 667px</span>'
  phone.appendChild(guide)
}

export type StageZoomController = {
  fit: () => void
  setManualZoom: (pct: number) => void
  stepZoom: (delta: number) => void
  resetAutoFit: () => void
}

/**
 * 画布缩放控制器：支持自适应窗口（Auto-Fit）与手动自由缩放（50% ~ 150%）无缝切换。
 */
export function createStageController(
  editor: Editor,
  canvasHost: HTMLElement,
  shell: HTMLElement,
  onZoomChange?: (zoomPct: number, isAuto: boolean) => void,
): StageZoomController {
  let lastStageZoomKey = ''
  let manualPct: number | null = null

  const applyScale = (s: number, force = false) => {
    const clamped = Math.min(1.5, Math.max(0.4, s))
    const deviceId = String(editor.getDevice?.() || 'mobile')
    clearCssZoomHacks(shell)
    shell.style.setProperty('--stage-scale', String(clamped))
    const zoomPct = Math.round(clamped * 100)
    onZoomChange?.(zoomPct, manualPct === null)
    const layoutW = Math.max(canvasHost.clientWidth, 1)
    const x = Math.round((layoutW / 2) * (1 - clamped))
    const y = Math.round(12 * (1 - clamped))
    const key = `${deviceId}:${zoomPct}:${x}:${y}:${manualPct === null ? 'auto' : 'man'}`
    if (!force && lastStageZoomKey === key) return
    lastStageZoomKey = key

    try {
      editor.Canvas.setZoom(zoomPct)
      editor.Canvas.setCoords(x, y)
      const phone = shell.querySelector<HTMLElement>('.gjs-frame-wrapper')
      if (phone && deviceId === 'mobile') {
        ensurePhoneStatusBarDom(phone)
      }
      setTimeout(() => {
        try {
          const cv = (editor.Canvas as unknown as { canvasView?: { clearOff?: () => void } })
            .canvasView
          cv?.clearOff?.()
          editor.Canvas.refresh()
          const sel = editor.getSelected()
          if (sel) editor.select(sel)
          const p = shell.querySelector<HTMLElement>('.gjs-frame-wrapper')
          if (p && deviceId === 'mobile') {
            ensurePhoneStatusBarDom(p)
          }
        } catch {
          /* ignore */
        }
      }, 220)
    } catch {
      /* ignore */
    }
  }

  const computeAutoScale = () => {
    const deviceId = String(editor.getDevice?.() || 'mobile')
    const frame = FRAME_SIZE[deviceId] ?? FRAME_SIZE.mobile
    const padY = 42
    const padX = 44
    const availH = Math.max(180, canvasHost.clientHeight - padY)
    const availW = Math.max(180, canvasHost.clientWidth - padX)
    return Math.min(1, availH / frame.h, availW / frame.w)
  }

  const fit = () => {
    if (manualPct !== null) {
      applyScale(manualPct / 100)
      return
    }
    applyScale(computeAutoScale())
  }

  return {
    fit,
    setManualZoom(pct: number) {
      manualPct = Math.min(150, Math.max(45, Math.round(pct)))
      applyScale(manualPct / 100, true)
    },
    stepZoom(delta: number) {
      const current = manualPct ?? Math.round(computeAutoScale() * 100)
      manualPct = Math.min(150, Math.max(45, current + delta))
      applyScale(manualPct / 100, true)
    },
    resetAutoFit() {
      manualPct = null
      applyScale(computeAutoScale(), true)
    },
  }
}

/** 保持旧签名向后兼容 */
export function createFitStage(
  editor: Editor,
  canvasHost: HTMLElement,
  shell: HTMLElement,
  onZoomChange?: (zoomPct: number) => void,
): () => void {
  const ctrl = createStageController(editor, canvasHost, shell, (pct) => onZoomChange?.(pct))
  return ctrl.fit
}

export function decorateToolbarTooltips(toolbar: HTMLElement) {
  const items = toolbar.querySelectorAll<HTMLElement>('.gjs-toolbar-item')
  items.forEach((btn, index) => {
    if (btn.dataset.tipReady === '1') return
    btn.dataset.tipReady = '1'
    const fallbackOrder = ['选中父级容器', '按住拖拽移动位置', '复制当前组件', '删除当前组件']
    let tip = fallbackOrder[index] || '组件操作'
    for (const [key, label] of Object.entries(TOOLBAR_TIP_ZH)) {
      if (btn.className.includes(key) || btn.id.includes(key)) {
        tip = label
        break
      }
    }
    btn.setAttribute('data-tooltip', tip)
    btn.setAttribute('aria-label', tip)
    btn.removeAttribute('title')
  })
}

export function createToolbarClamp(shell: HTMLElement): () => void {
  return () => {
    try {
      const toolbar = shell.querySelector<HTMLElement>('.gjs-toolbar')
      const tools = shell.querySelector<HTMLElement>('#gjs-tools')
      const phone = shell.querySelector<HTMLElement>('.gjs-frame-wrapper')
      if (!toolbar || !tools || !phone) return
      if (getComputedStyle(toolbar).display === 'none') return
      decorateToolbarTooltips(toolbar)
      const toolsRect = tools.getBoundingClientRect()
      const phoneRect = phone.getBoundingClientRect()
      const tw = toolbar.offsetWidth || 0
      const th = toolbar.offsetHeight || 0
      if (tw < 4 || th < 4 || toolsRect.width < 1) return
      const left = parseFloat(toolbar.style.left || '0') || 0
      const top = parseFloat(toolbar.style.top || '0') || 0
      const pad = 8
      const absL = toolsRect.left + left
      const absT = toolsRect.top + top
      const minL = phoneRect.left + pad
      const maxL = Math.max(minL, phoneRect.right - tw - pad)
      const minT = phoneRect.top + pad
      const maxT = Math.max(minT, phoneRect.bottom - th - pad)
      const clampedL = Math.min(Math.max(absL, minL), maxL)
      const clampedT = Math.min(Math.max(absT, minT), maxT)
      if (Math.abs(clampedL - absL) > 1.5) {
        toolbar.style.left = `${Math.round(clampedL - toolsRect.left)}px`
      }
      if (Math.abs(clampedT - absT) > 1.5) {
        toolbar.style.top = `${Math.round(clampedT - toolsRect.top)}px`
      }
    } catch {
      /* ignore */
    }
  }
}

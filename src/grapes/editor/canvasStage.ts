import type { Editor } from 'grapesjs'
import { EDITOR_CHROME_CSS, FRAME_CHROME_CSS } from '../sampleContent'

export const FRAME_SIZE: Record<string, { w: number; h: number }> = {
  mobile: { w: 375, h: 812 },
  tablet: { w: 768, h: 1024 },
  desktop: { w: 1024, h: 768 },
}

/**
 * Legacy CSS zoom on the phone bezel desyncs Grapes overlays (highlighter /
 * toolbar / badge live outside .gjs-frame-wrapper and stay at 1:1).
 * 查询范围收在编辑器根节点内，避免全局 DOM 查找。
 */
export function clearCssZoomHacks(scope: ParentNode) {
  scope.querySelectorAll('.gjs-frame-wrapper').forEach((node) => {
    const el = node as HTMLElement
    el.style.zoom = ''
    el.style.removeProperty('zoom')
    el.style.removeProperty('transform')
    el.style.removeProperty('transform-origin')
  })
}

/** 画布 iframe 内注入常驻样式（滚动 + 安全区 + 编辑态控件不抢焦点）。 */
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
    style.textContent = `${FRAME_CHROME_CSS}\n${EDITOR_CHROME_CSS}`
    const html = doc.documentElement
    const body = doc.body
    if (html) {
      html.style.height = '100%'
      // window 滚动（html overflow-y auto），保证 Grapes 工具定位不错位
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

/**
 * 手机/平板/桌面设备切换后，把手机框缩放进画布可视区。
 * Native Grapes zoom scales framesArea via transform:scale AND multiplies
 * getElementPos for highlighter/toolbar/badge — keeps selection chrome
 * glued to components inside the phone.
 */
export function createFitStage(
  editor: Editor,
  canvasHost: HTMLElement,
  shell: HTMLElement,
): () => void {
  let lastStageZoomKey = ''
  return () => {
    // Prefer Grapes device id (instant) over React shell class (one frame late)
    const deviceId = String(editor.getDevice?.() || 'mobile')
    const frame = FRAME_SIZE[deviceId] ?? FRAME_SIZE.mobile
    clearCssZoomHacks(shell)
    // Match CSS padding (10+12) + small slack so the bezel stays inside the canvas.
    const padY = 28
    const padX = 32
    const availH = Math.max(180, canvasHost.clientHeight - padY)
    const availW = Math.max(180, canvasHost.clientWidth - padX)
    const scale = Math.min(1, availH / frame.h, availW / frame.w)
    const s = Math.max(0.35, Math.floor(scale * 10000) / 10000)
    shell.style.setProperty('--stage-scale', String(s))
    const zoomPct = Math.round(s * 10000) / 100
    // transform-origin is top-left; flex already centers the phone in the
    // unscaled frames area, so after scale we only need the classic
    // (1-s)/2 recentering offset (phone width cancels out).
    const layoutW = Math.max(canvasHost.clientWidth, 1)
    const x = Math.round((layoutW / 2) * (1 - s))
    const y = Math.round(10 * (1 - s))
    const key = `${deviceId}:${zoomPct}:${x}:${y}`
    if (lastStageZoomKey === key) return
    lastStageZoomKey = key
    try {
      editor.Canvas.setZoom(zoomPct)
      editor.Canvas.setCoords(x, y)
      // Grapes briefly hides tools on zoom; re-assert selection after settle.
      setTimeout(() => {
        try {
          // Drop cached frame offsets so tools re-measure after zoom
          const cv = (editor.Canvas as unknown as { canvasView?: { clearOff?: () => void } })
            .canvasView
          cv?.clearOff?.()
          editor.Canvas.refresh()
          const sel = editor.getSelected()
          if (sel) editor.select(sel)
        } catch {
          /* 缩放稳定期的工具刷新失败可忽略 */
        }
      }, 320)
    } catch {
      /* 缩放失败时保留上次画布状态 */
    }
  }
}

/**
 * Grapes right-aligns the toolbar to the selection (`left = elW - tlbW`).
 * When the component is narrower than the toolbar and near the left of the
 * phone, that pushes the toolbar outside the bezel. Clamp it back in.
 */
export function createToolbarClamp(shell: HTMLElement): () => void {
  return () => {
    try {
      const toolbar = shell.querySelector<HTMLElement>('.gjs-toolbar')
      const tools = shell.querySelector<HTMLElement>('#gjs-tools')
      const phone = shell.querySelector<HTMLElement>('.gjs-frame-wrapper')
      if (!toolbar || !tools || !phone) return
      if (getComputedStyle(toolbar).display === 'none') return
      const toolsRect = tools.getBoundingClientRect()
      const phoneRect = phone.getBoundingClientRect()
      const tw = toolbar.offsetWidth || 0
      const th = toolbar.offsetHeight || 0
      if (tw < 4 || th < 4 || toolsRect.width < 1) return
      let left = parseFloat(toolbar.style.left || '0') || 0
      let top = parseFloat(toolbar.style.top || '0') || 0
      const pad = 8
      // 工具栏留在手机框里面。贴顶时盖住组件上沿，不再飘到设备切换按钮旁边。
      let absL = toolsRect.left + left
      let absT = toolsRect.top + top
      const minL = phoneRect.left + pad
      const maxL = Math.max(minL, phoneRect.right - tw - pad)
      const minT = phoneRect.top + pad
      const maxT = Math.max(minT, phoneRect.bottom - th - pad)
      const clampedL = Math.min(Math.max(absL, minL), maxL)
      const clampedT = Math.min(Math.max(absT, minT), maxT)
      if (Math.abs(clampedL - absL) > 0.5) {
        toolbar.style.left = `${clampedL - toolsRect.left}px`
      }
      if (Math.abs(clampedT - absT) > 0.5) {
        toolbar.style.top = `${clampedT - toolsRect.top}px`
      }
    } catch {
      /* 工具栏/手机框尚未渲染时跳过钳制 */
    }
  }
}

import type { Component, Editor } from 'grapesjs'
import { findByClass } from './text'

/** trait setValue / getValue 回调的公共参数形状。 */
export type SlotProps = {
  component: Component
  value?: unknown
  emitUpdate: () => void
}

/** 双击改完组件内部文字后，通知 trait 面板刷新取值。 */
export function refreshTraits(component: Component) {
  const traits = component.get('traits') as {
    each?: (fn: (trait: { targetUpdated?: () => void }) => void) => void
  }
  traits?.each?.((trait) => trait.targetUpdated?.())
}

/**
 * 安全包裹 CSS url(...)，转义双引号、反斜杠与换行，避免外链特殊字符截断样式规则。
 */
export function cssUrl(rawUrl: string): string {
  const safe = rawUrl.trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, '')
  return `url("${safe}")`
}

/**
 * 本地文件转 data URL（带客户端智能等比缩放与 WebP 优先有损压缩）：
 * 避免手机原图 5MB~15MB 或无损 PNG 撑爆内存与 localStorage，将超大图片自动等比缩放至最宽/最高 1200px，
 * 优先编码为高压缩比 WebP（保留透明通道），不支持时回退 JPEG。SVG 与 GIF 保持原始格式不失真。
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (
      !file.type.startsWith('image/') ||
      file.type === 'image/svg+xml' ||
      file.type === 'image/gif'
    ) {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        try {
          const maxDim = 1200
          let w = img.width
          let h = img.height
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w)
              w = maxDim
            } else {
              w = Math.round((w * maxDim) / h)
              h = maxDim
            }
          }
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            resolve(String(reader.result))
            return
          }
          ctx.drawImage(img, 0, 0, w, h)
          const webp = canvas.toDataURL('image/webp', 0.84)
          if (webp.startsWith('data:image/webp')) {
            resolve(webp)
            return
          }
          const fallbackMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
          resolve(canvas.toDataURL(fallbackMime, 0.84))
        } catch {
          resolve(String(reader.result))
        }
      }
      img.onerror = () => resolve(String(reader.result))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/**
 * 读取组件（或子目标节点）当前的图片 URL（支持 img[src] 或 background-image）。
 */
export function readComponentImageSrc(component: Component, className?: string): string {
  if (String(component.get('type')) === 'image') {
    return String(component.getAttributes()?.src || '')
  }
  const target = className ? findByClass(component, className) : component
  const bg = String((target?.getStyle?.() as Record<string, string> | undefined)?.['background-image'] || '')
  const m = bg.match(/url\(["']?([^"')]+)["']?\)/)
  if (m && m[1]) return m[1]
  try {
    const el = target?.getEl?.()
    const domBg = el?.style?.backgroundImage || ''
    const dm = domBg.match(/url\(["']?([^"')]+)["']?\)/)
    if (dm && dm[1]) return dm[1]
  } catch {
    /* ignore */
  }
  return ''
}

/**
 * 将图片 URL 应用到组件（或子目标节点）。空串表示清空恢复默认渐变。
 */
export function writeComponentImageSrc(component: Component, url: string, className?: string) {
  const trimmed = url.trim()
  if (String(component.get('type')) === 'image') {
    if (trimmed) {
      component.addAttributes({ src: trimmed })
    } else {
      component.removeAttributes('src')
    }
    return
  }
  const target = className ? findByClass(component, className) : component
  if (!target) return
  if (trimmed) {
    target.addStyle({
      'background-image': cssUrl(trimmed),
      'background-size': 'cover',
      'background-position': 'center',
    })
  } else {
    target.removeStyle('background-image')
  }
}

/**
 * 「上传图片」按钮 trait：属性面板里选中组件后直接传本地图片，一步到位。
 */
export function imageUploadTrait(name: string, label: string, className?: string) {
  return {
    type: 'button' as const,
    name,
    text: label,
    full: true,
    command: (editor: Editor, trait: { component?: Component }) => {
      const component = trait.component
      if (!component) return
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void fileToDataUrl(file).then((url) => {
          writeComponentImageSrc(component, url, className)
          try {
            editor.AssetManager.add({ src: url, name: file.name })
          } catch {
            /* ignore */
          }
          refreshTraits(component)
          editor.trigger('component:toggled')
        })
      }
      input.click()
    },
  }
}

/**
 * 背景图 / 图片 URL trait：
 * 当值是冗长的 `data:image/...;base64,...` 时，输入框不再显示乱码式的超长 Base64 文本，
 * 而是由右侧属性面板的缩略图卡片直观回显图片；若是外链 `https://...` 则正常显示可编辑 URL。
 */
export function imageUrlTrait(name: string, label: string, className?: string) {
  return {
    type: 'text' as const,
    name,
    label,
    placeholder: '粘贴 https:// 外链（本地图片已上方预览）',
    getValue: ({ component }: { component: Component }) => {
      const raw = readComponentImageSrc(component, className)
      if (raw.startsWith('data:')) return ''
      return raw
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const next = String(value ?? '').trim()
      // 如果当前已经是 data: 缩略图且输入框为空，不要误清空已上传的本地图片
      const cur = readComponentImageSrc(component, className)
      if (!next && cur.startsWith('data:')) return
      writeComponentImageSrc(component, next, className)
      emitUpdate()
    },
  }
}

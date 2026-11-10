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

/** 本地文件转 data URL（本地演示版免上传服务器，导出/预览自带内容）。 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/**
 * 「上传图片」按钮 trait：属性面板里选中组件后直接传本地图片，一步到位。
 * - 图片组件（type === 'image'）：替换其 src
 * - 可配背景图组件（图文混排/商品卡/横幅/头图等）：替换目标节点的背景图
 */
export function imageUploadTrait(name: string, label: string, className?: string) {
  const targetOf = (component: Component): Component | undefined =>
    className ? findByClass(component, className) : component
  return {
    type: 'button' as const,
    name,
    text: label,
    full: true,
    command: (_editor: Editor, trait: { component?: Component }) => {
      const component = trait.component
      if (!component) return
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void fileToDataUrl(file).then((url) => {
          if (String(component.get('type')) === 'image') {
            component.addAttributes({ src: url })
          } else {
            const target = targetOf(component)
            if (!target) return
            target.addStyle({
              'background-image': `url("${url}")`,
              'background-size': 'cover',
              'background-position': 'center',
            })
          }
          refreshTraits(component)
        })
      }
      input.click()
    },
  }
}

/**
 * 背景图 URL trait：给区块配「图片地址」，设置后写 background-image，
 * 留空则恢复默认（渐变占位）。
 * className 为空时作用于组件本身，否则作用于第一个匹配的子节点。
 */
export function imageUrlTrait(name: string, label: string, className?: string) {
  const targetOf = (component: Component): Component | undefined =>
    className ? findByClass(component, className) : component
  return {
    type: 'text' as const,
    name,
    label,
    placeholder: 'https://…（留空恢复默认渐变）',
    getValue: ({ component }: { component: Component }) => {
      const target = targetOf(component)
      const bg = String((target?.getStyle?.() as Record<string, string> | undefined)?.['background-image'] || '')
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/)
      return m ? m[1] : ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const target = targetOf(component)
      if (!target) return
      const url = String(value ?? '').trim()
      if (url) {
        target.addStyle({
          'background-image': `url("${url}")`,
          'background-size': 'cover',
          'background-position': 'center',
        })
      } else {
        target.removeStyle('background-image')
      }
      emitUpdate()
    },
  }
}

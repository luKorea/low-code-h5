import type { Component } from 'grapesjs'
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

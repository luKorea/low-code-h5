import type { Component } from 'grapesjs'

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

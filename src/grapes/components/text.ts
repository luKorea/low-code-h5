import type { Component } from 'grapesjs'

type ChildList = {
  length: number
  forEach: (fn: (child: Component) => void) => void
}

function childrenOf(component: Component): ChildList | undefined {
  try {
    return component.components?.() as ChildList | undefined
  } catch {
    return undefined
  }
}

/** 读组件上能看见的文字，包含子文本节点。 */
export function getCompText(component: Component): string {
  try {
    const el = component.getEl?.()
    if (el && typeof el.textContent === 'string' && el.childElementCount === 0) {
      return el.textContent.trim()
    }
  } catch {
    /* 视图还没挂上 */
  }
  const parts: string[] = []
  const kids = childrenOf(component)
  if (kids && kids.length > 0) {
    kids.forEach((child) => {
      const childType = String(child.get('type') || '')
      if (childType === 'textnode' || childType === 'text') {
        const own = String(child.get('content') || '')
        parts.push(own || getCompText(child))
      }
    })
    const joined = parts.join('').trim()
    if (joined) return joined
  }
  return String(component.get('content') || '').trim()
}

/**
 * 只改已有文本节点。
 * 组件里还有元素子节点时不能 `components(text)`，否则会把结构清掉。
 */
export function setCompText(component: Component, value: string) {
  const text = String(value ?? '')
  const kids = childrenOf(component)
  if (kids && kids.length > 0) {
    let textChild: Component | undefined
    let hasElement = false
    kids.forEach((child) => {
      const childType = String(child.get('type') || '')
      const tag = String(child.get('tagName') || '')
      if (!textChild && (childType === 'textnode' || childType === 'text')) textChild = child
      if (tag) hasElement = true
    })
    if (textChild) {
      textChild.set('content', text)
      try {
        const el = textChild.getEl?.()
        if (el) el.textContent = text
      } catch {
        /* 视图还没挂上时，模型更新就够了 */
      }
      return
    }
    if (hasElement) return
  }
  try {
    component.components(text)
  } catch {
    component.set('content', text)
  }
  try {
    const el = component.getEl?.()
    if (el && el.childElementCount === 0) el.textContent = text
  } catch {
    /* 视图未挂载时模型已更新，DOM 同步可跳过 */
  }
}

export function hasClass(component: Component, className: string): boolean {
  return (component.getClasses?.() ?? []).includes(className)
}

function walkChildren(component: Component, visit: (child: Component) => void) {
  const kids = childrenOf(component)
  if (!kids) return
  kids.forEach((child) => {
    visit(child)
    walkChildren(child, visit)
  })
}

/** 深度找第一个带该类名的组件，不含自己。 */
export function findByClass(component: Component, className: string): Component | undefined {
  let found: Component | undefined
  walkChildren(component, (child) => {
    if (!found && hasClass(child, className)) found = child
  })
  return found
}

/** 深度找全部带该类名的组件，按文档顺序。 */
export function findAllByClass(component: Component, className: string): Component[] {
  const found: Component[] = []
  walkChildren(component, (child) => {
    if (hasClass(child, className)) found.push(child)
  })
  return found
}

type SlotTraitProps = {
  component: Component
  value?: unknown
  emitUpdate: () => void
}

/** 属性面板上的文本槽。指定 class 时只写那个子节点，找不到就不改结构。 */
export function textSlotTrait(name: string, label: string, className?: string, placeholder?: string) {
  const targetOf = (component: Component) =>
    className ? findByClass(component, className) : component
  return {
    type: 'text' as const,
    name,
    label,
    placeholder: placeholder ?? '输入显示文字',
    getValue: ({ component }: { component: Component }) => {
      const target = targetOf(component)
      return target ? getCompText(target) : ''
    },
    setValue: ({ component, value, emitUpdate }: SlotTraitProps) => {
      const target = targetOf(component)
      if (!target) return
      setCompText(target, String(value ?? ''))
      emitUpdate()
    },
  }
}

/** 组件自己的可见文字，不写 HTML title 属性。 */
export function textContentTrait(label = '标题') {
  return textSlotTrait('text', label)
}

import type { Component, ContentType, Editor, TraitProperties } from 'grapesjs'
import { refreshTraits } from './shared'

const TRAIT_LABEL: Record<string, string> = {
  id: '标识',
  title: '悬浮提示',
  text: '标题',
  content: '文本内容',
  href: '链接地址',
  src: '图片/资源地址',
  alt: '替代文字',
  target: '打开方式',
  placeholder: '占位提示',
  name: '名称',
  value: '值',
  type: '类型',
  controls: '显示控件',
  autoplay: '自动播放',
  loop: '循环',
}

type TraitModel = {
  get: (key: string) => string
  set: (key: string, value: unknown) => void
}

/**
 * 内置组件（图片、视频）不能整表替换 traits，否则资源库按钮会丢。
 * 这里只改已有 trait 的中文标签，而且每个组件只在创建时跑一次。
 */
export function applyTraitLabels(component: Component) {
  const traits = component.get('traits') as { each?: (fn: (trait: TraitModel) => void) => void } | undefined
  if (!traits || typeof traits.each !== 'function') return
  const type = String(component.get('type') || '')
  traits.each((trait) => {
    const name = trait.get('name')
    let label = TRAIT_LABEL[name]
    if (name === 'text' && type !== 'link' && type !== 'h5-button') label = '文本内容'
    const current = String(trait.get('label') || '').trim().toLowerCase()
    // 已经写过中文标签的槽（公告内容、帧文案）不要被内置表盖掉。
    const isStock = !current || current === name.toLowerCase()
    if (label && isStock) trait.set('label', label)
  })
}

function findAtomicAncestor(component: Component): Component | null {
  let current = component.parent?.()
  let found: Component | null = null
  while (current) {
    const curType = String(current.get('type') || '')
    if (ATOMIC_ROOT_TYPES.has(curType)) found = current
    current = current.parent?.()
  }
  return found
}

/** 点到内部时，优先选中外层原子业务组件；否则选中最近的 selectRoot 组件或表单容器。 */
export function selectRootTarget(component: Component): Component | null {
  const atomic = findAtomicAncestor(component)
  if (atomic) return atomic
  let current = component.parent?.()
  while (current) {
    const curType = String(current.get('type') || '')
    if (current.get('selectRoot') || curType === 'h5-form') return current
    current = current.parent?.()
  }
  return null
}

export type ComponentSpec = {
  type: string
  label: string
  extend?: string
  tagName: string
  className?: string
  style?: Record<string, string>
  traits?: Partial<TraitProperties>[]
  selectRoot?: boolean
  droppable?: boolean | string
  attributes?: Record<string, string>
  components?: unknown
  match?: (el: HTMLElement) => boolean
  /** 组件脚本：导出/预览/画布内都会执行，函数体内 this 即组件 DOM 元素。 */
  script?: (this: unknown, props: unknown, ctx: { el: HTMLElement }) => void
  block?: {
    category: string
    media: string
    content: ContentType
  }
}

/** 注册一个业务组件。区块只是这个类型的默认实例。 */
export function defineComponent(editor: Editor, spec: ComponentSpec) {
  const classes = spec.className?.split(/\s+/).filter(Boolean) ?? []
  const attributes = {
    ...(classes.length ? { class: classes.join(' ') } : {}),
    ...spec.attributes,
  }
  const typeDef: {
    extend?: string
    isComponent?: (el: HTMLElement) => { type: string } | false
    model: { defaults: Record<string, unknown> }
  } = {
    model: {
      defaults: {
        tagName: spec.tagName,
        name: spec.label,
        attributes,
        traits: spec.traits ?? [],
        style: spec.style,
        selectRoot: spec.selectRoot ?? false,
        droppable: spec.droppable ?? true,
        ...(spec.components !== undefined ? { components: spec.components } : {}),
        ...(spec.script ? { script: spec.script } : {}),
      },
    },
  }
  if (spec.extend) typeDef.extend = spec.extend
  if (spec.match) {
    const match = spec.match
    typeDef.isComponent = (el) => {
      try {
        return match(el) ? { type: spec.type } : false
      } catch {
        return false
      }
    }
  }
  editor.DomComponents.addType(spec.type, typeDef)
  if (spec.block) {
    editor.BlockManager.add(spec.type, {
      label: spec.label,
      category: spec.block.category,
      media: spec.block.media,
      content: spec.block.content,
    })
  }
}

type ChildList = {
  forEach: (fn: (child: Component) => void) => void
}

function childList(component: Component): ChildList | undefined {
  try {
    return component.components?.() as ChildList | undefined
  } catch {
    return undefined
  }
}

export const ATOMIC_ROOT_TYPES = new Set([
  'h5-field',
  'h5-textarea',
  'h5-select',
  'h5-radio',
  'h5-checkbox',
  'h5-agree',
  'h5-submit',
  'h5-carousel',
  'h5-video',
  'h5-marquee',
  'h5-nav',
  'h5-notice',
  'h5-title',
  'h5-divider',
  'h5-spacer',
  'h5-hero',
  'h5-banner',
  'h5-action-grid',
  'h5-countdown',
  'h5-coupon',
  'h5-stats',
  'h5-tabs',
  'h5-product-grid',
  'h5-product',
  'h5-list-item',
  'h5-media',
  'h5-steps',
  'h5-qrcode-card',
  'h5-collapse',
  'h5-fixed-bottom',
  'chart-header',
  'chart-kpi',
  'chart-line',
  'chart-pie',
  'chart-bar',
  'chart-feed',
])

function isEditableLeafInsideComposite(component: Component, rootType: string): boolean {
  if (rootType === 'h5-form') return false
  const type = String(component.get('type') || '')
  const tag = String(component.get('tagName') || '').toLowerCase()
  const attrs = component.getAttributes?.() || {}
  const cls = String(attrs.class || '')
  if (attrs['data-img-target'] === 'bg' || tag === 'img' || type === 'image') return true
  if (tag === 'a' || tag === 'button' || type === 'link' || type === 'h5-button') return true
  if (type === 'text' || type === 'textnode' || /^h[1-6]$/.test(tag) || tag === 'p') return true
  if (/\bh5-collapse__body\b/.test(cls)) return true
  return /(?:__title|__desc|__btn|__cta|__img|__thumb|__price|__compare|__tag|__badge|__value|__label|__amount|__limit|__name|-tag)(?:\s|$)/.test(
    cls,
  )
}

/**
 * 所有已注册 H5 与大屏业务组件内部节点默认锁定不可单选（单击直接选中业务组件本体并唤起右侧可视化配置器，
 * 双击文字仍可直接行内改字）；表单容器 (h5-form) 内部各独立表单项仍可单独点选配置。
 */
export function lockInsideRoot(component: Component) {
  const atomicAncestor = findAtomicAncestor(component)
  if (!atomicAncestor && component.get('selectRoot')) return
  const root = atomicAncestor || selectRootTarget(component)
  if (!root) return
  const rootType = String(root.get('type') || '')
  const type = String(component.get('type') || '')
  const tag = String(component.get('tagName') || '').toLowerCase()
  const isText = type === 'text' || type === 'textnode' || tag === 'a' || tag === 'button' || /^h[1-6]$/.test(tag) || tag === 'p'

  if (!ATOMIC_ROOT_TYPES.has(rootType) && isEditableLeafInsideComposite(component, rootType)) {
    const next = {
      selectable: true,
      hoverable: true,
      layerable: true,
      draggable: false,
      ...(isText ? { editable: true } : {}),
    }
    const changed = Object.entries(next).some(([key, value]) => component.get(key) !== value)
    if (changed) component.set(next)
    return
  }

  const next = {
    selectable: false,
    hoverable: false,
    layerable: false,
    draggable: false,
    ...(isText ? { editable: true } : {}),
  }
  const changed = Object.entries(next).some(([key, value]) => component.get(key) !== value)
  if (changed) component.set(next)
}

export function installComponentBehavior(editor: Editor) {
  const onAdd = (component: Component) => {
    try {
      applyTraitLabels(component)
    } catch {
      /* 内置组件的 traits 可能还没建好 */
    }
    try {
      lockInsideRoot(component)
      const compType = String(component.get('type') || '')
      const isAtomicRoot = ATOMIC_ROOT_TYPES.has(compType)
      if (component.get('selectRoot') || compType === 'h5-form') {
        const walk = (current: Component) => {
          childList(current)?.forEach((child) => {
            if (!isAtomicRoot && child.get('selectRoot')) return
            lockInsideRoot(child)
            walk(child)
          })
        }
        walk(component)
      }
    } catch {
      /* 组件还没挂上子节点 */
    }
  }
  editor.on('component:add', onAdd)
  editor.on('load', () => {
    editor.getWrapper()?.onAll?.(onAdd)
  })
  // 双击改完内部文字后，外层组件的属性要跟着变。
  editor.on('component:update:content', (component: Component) => {
    const root = selectRootTarget(component)
    if (!root || editor.getSelected() !== root) return
    refreshTraits(root)
  })
}

/** 子节点不进结构树。文本仍可双击编辑，其余节点不可编辑。 */
export function lockedChild(extra: Record<string, unknown>) {
  const isText = extra.type === 'text' || extra.type === 'textnode'
  return {
    ...extra,
    selectable: false,
    hoverable: false,
    layerable: false,
    draggable: false,
    editable: isText ? true : extra.editable === true,
  }
}

/** 复合组件内的图文/按钮子节点：允许单独选中、进结构树、双击改字或换图，但禁止被单独拖离父容器。 */
export function editableChild(extra: Record<string, unknown>) {
  const isText = extra.type === 'text' || extra.type === 'textnode' || extra.tagName === 'a' || extra.tagName === 'button'
  return {
    ...extra,
    selectable: true,
    hoverable: true,
    layerable: true,
    draggable: false,
    editable: isText ? true : extra.editable === true,
  }
}

import { describe, expect, it } from 'vitest'
import { editableChild, lockInsideRoot, lockedChild } from './define'
import { readSlideDetails, richSlideNode, setSlideDetails } from './display'

type MockNode = {
  type?: string
  tagName?: string
  content?: string
  classes?: string[]
  attributes?: Record<string, string>
  selectRoot?: boolean
  parentComp?: MockComp
  children?: MockComp[]
}

type MockComp = {
  props: Record<string, unknown>
  attrs: Record<string, string>
  styleObj: Record<string, string>
  childrenList: MockComp[]
  get: (k: string) => unknown
  set: (next: Record<string, unknown> | string, val?: unknown) => void
  getClasses: () => string[]
  getAttributes: () => Record<string, string>
  addAttributes: (a: Record<string, string>) => void
  addStyle: (s: Record<string, string>) => void
  getEl: () => null
  parent: () => MockComp | undefined
  components: (next?: unknown) => { length: number; forEach: (fn: (c: MockComp) => void) => void } | undefined
}

function makeComp(init: MockNode = {}): MockComp {
  const attrs: Record<string, string> = { ...(init.attributes || {}) }
  if (init.classes?.length && !attrs.class) {
    attrs.class = init.classes.join(' ')
  }
  const props: Record<string, unknown> = {
    type: init.type ?? '',
    tagName: init.tagName ?? 'div',
    content: init.content ?? '',
    selectRoot: init.selectRoot ?? false,
  }
  const styleObj: Record<string, string> = {}
  let childrenList: MockComp[] = init.children ?? []

  const comp: MockComp = {
    props,
    attrs,
    styleObj,
    get childrenList() {
      return childrenList
    },
    set childrenList(v: MockComp[]) {
      childrenList = v
    },
    get: (k: string) => props[k],
    set: (next: Record<string, unknown> | string, val?: unknown) => {
      if (typeof next === 'string') {
        props[next] = val
      } else {
        Object.assign(props, next)
      }
    },
    getClasses: () => init.classes ?? (attrs.class ? attrs.class.split(/\s+/).filter(Boolean) : []),
    getAttributes: () => attrs,
    addAttributes: (a: Record<string, string>) => {
      Object.assign(attrs, a)
    },
    addStyle: (s: Record<string, string>) => {
      Object.assign(styleObj, s)
    },
    getEl: () => null,
    parent: () => init.parentComp,
    components: (next?: unknown) => {
      if (next !== undefined) {
        if (typeof next === 'string') {
          props.content = next
          childrenList = []
        } else if (Array.isArray(next)) {
          props.__replacedComponents = next
        }
        return undefined
      }
      return {
        length: childrenList.length,
        forEach: (fn: (c: MockComp) => void) => childrenList.forEach(fn),
      }
    },
  }
  return comp
}

describe('define & display 复合组件与轮播富文本单元测试', () => {
  it('editableChild 与 lockedChild 返回预期交互标记', () => {
    const locked = lockedChild({ type: 'text', tagName: 'div' })
    expect(locked.selectable).toBe(false)
    expect(locked.draggable).toBe(false)
    expect(locked.editable).toBe(true)

    const editable = editableChild({ type: 'text', tagName: 'div' })
    expect(editable.selectable).toBe(true)
    expect(editable.hoverable).toBe(true)
    expect(editable.layerable).toBe(true)
    expect(editable.draggable).toBe(false)
    expect(editable.editable).toBe(true)
  })

  it('lockInsideRoot 对已注册业务组件锁定子节点单选以直达组件本体，同时保留双击改字能力', () => {
    const fieldRoot = makeComp({ type: 'h5-field', selectRoot: true })
    const fieldLabel = makeComp({
      type: 'text',
      tagName: 'span',
      classes: ['h5-field__label'],
      parentComp: fieldRoot,
    })
    lockInsideRoot(fieldLabel as never)
    expect(fieldLabel.get('selectable')).toBe(false)

    const mediaRoot = makeComp({ type: 'h5-media', selectRoot: true })
    const mediaImg = makeComp({
      tagName: 'div',
      classes: ['h5-media__img'],
      attributes: { 'data-img-target': 'bg' },
      parentComp: mediaRoot,
    })
    const mediaTitle = makeComp({
      type: 'text',
      tagName: 'div',
      classes: ['h5-media__title'],
      parentComp: mediaRoot,
    })
    lockInsideRoot(mediaImg as never)
    lockInsideRoot(mediaTitle as never)
    expect(mediaImg.get('selectable')).toBe(false)
    expect(mediaTitle.get('selectable')).toBe(false)
    expect(mediaTitle.get('editable')).toBe(true)
    expect(mediaTitle.get('draggable')).toBe(false)

    const customComposite = makeComp({ type: 'custom-card', selectRoot: true })
    const customTitle = makeComp({
      type: 'text',
      tagName: 'div',
      classes: ['custom-card__title'],
      parentComp: customComposite,
    })
    lockInsideRoot(customTitle as never)
    expect(customTitle.get('selectable')).toBe(true)
    expect(customTitle.get('editable')).toBe(true)
  })

  it('readSlideDetails 与 setSlideDetails 保留轮播图三段式富文本结构并原地更新', () => {
    const tagComp = makeComp({ type: 'text', classes: ['h5-slide-tag'], content: 'WINTER FESTIVAL' })
    const titleComp = makeComp({ type: 'text', classes: ['h5-slide-title'], content: '圣诞暖冬奇妙夜' })
    const subComp = makeComp({ type: 'text', classes: ['h5-slide-sub'], content: '雪落成诗' })
    const slide = makeComp({
      classes: ['h5-carousel__slide'],
      children: [tagComp, titleComp, subComp],
    })
    const carousel = makeComp({
      type: 'h5-carousel',
      classes: ['h5-carousel'],
      children: [slide],
    })

    const details = readSlideDetails(carousel as never)
    expect(details).toEqual([
      {
        tag: 'WINTER FESTIVAL',
        title: '圣诞暖冬奇妙夜',
        sub: '雪落成诗',
      },
    ])

    setSlideDetails(
      carousel as never,
      [{ tag: 'NEW TAG', title: '新主标题', sub: '新副标题' }],
      ['https://example.com/1.jpg'],
    )
    expect(tagComp.get('content')).toBe('NEW TAG')
    expect(titleComp.get('content')).toBe('新主标题')
    expect(subComp.get('content')).toBe('新副标题')
    expect(slide.styleObj['background-image']).toContain('https://example.com/1.jpg')
    expect(carousel.getAttributes()['data-slide-images']).toBe('["https://example.com/1.jpg"]')
  })

  it('richSlideNode 生成包含 h5-slide-content 的三段式节点定义', () => {
    const node = richSlideNode(
      { tag: 'TAG', title: 'TITLE', sub: 'SUB' },
      0,
      'https://example.com/bg.png',
    ) as { classes?: string[]; components?: { classes?: string[]; components?: unknown[] }[] }
    expect(node.classes).toContain('h5-carousel__slide')
    expect(node.components?.[0]?.classes).toContain('h5-slide-content')
    expect(node.components?.[0]?.components?.length).toBe(3)
  })
})

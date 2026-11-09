import { describe, expect, it } from 'vitest'
import { findAllByClass, findByClass, getCompText, setCompText } from './text'

type FakeChild = {
  type?: string
  tagName?: string
  content?: string
  classes?: string[]
  children?: FakeChild[]
  el?: { textContent: string; childElementCount: number } | null
  componentsThrows?: boolean
}

type FakeComp = FakeChild & {
  get: (k: string) => unknown
  set: (k: string, v: unknown) => void
  getClasses: () => string[]
  getEl: () => { textContent: string; childElementCount: number } | null
  components: (value?: unknown) => unknown
}

/** 最小化 grapesjs Component 假对象，只实现被测代码用到的接口。 */
function fakeComponent(o: FakeChild): FakeComp {
  const props: Record<string, unknown> = {
    type: o.type ?? '',
    tagName: o.tagName ?? '',
    content: o.content ?? '',
  }
  return {
    ...o,
    get: (k: string) => props[k],
    set: (k: string, v: unknown) => {
      props[k] = v
    },
    getClasses: () => o.classes ?? [],
    getEl: () => o.el ?? null,
    components: (value?: unknown) => {
      if (value !== undefined) {
        props.__componentsSet = value
        return undefined
      }
      if (o.componentsThrows) throw new Error('components not ready')
      return o.children
        ? {
            length: o.children.length,
            forEach: (fn: (c: unknown) => void) => o.children!.forEach(fn),
          }
        : undefined
    },
  }
}

describe('text 工具', () => {
  it('getCompText 优先读元素文本（叶子节点）', () => {
    const comp = fakeComponent({
      el: { textContent: ' 春季焕新 ', childElementCount: 0 },
    })
    expect(getCompText(comp as never)).toBe('春季焕新')
  })

  it('getCompText 从文本子节点拼接', () => {
    const comp = fakeComponent({
      children: [
        fakeComponent({ type: 'textnode', content: '标题' }),
        fakeComponent({ type: 'textnode', content: ' 副标题' }),
      ],
    })
    expect(getCompText(comp as never)).toBe('标题 副标题')
  })

  it('getCompText 兜底读自身 content', () => {
    const comp = fakeComponent({ content: '直接内容' })
    expect(getCompText(comp as never)).toBe('直接内容')
  })

  it('setCompText 只改第一个文本子节点，不重建结构', () => {
    const textChild = fakeComponent({ type: 'textnode', content: '旧文案' })
    const comp = fakeComponent({
      children: [textChild, fakeComponent({ tagName: 'span', content: '元素子节点' })],
    })
    setCompText(comp as never, '新文案')
    expect((textChild as { get: (k: string) => unknown }).get('content')).toBe('新文案')
    // 不能调 components(text) 把结构清掉
    expect((comp as { get: (k: string) => unknown }).get('__componentsSet')).toBeUndefined()
  })

  it('setCompText 有元素子节点但没有文本节点时保持不变', () => {
    const comp = fakeComponent({
      children: [fakeComponent({ tagName: 'div', content: 'x' })],
    })
    setCompText(comp as never, '新文案')
    expect((comp as { get: (k: string) => unknown }).get('__componentsSet')).toBeUndefined()
  })

  it('setCompText 空组件走 components(text) 路径', () => {
    const comp = fakeComponent({})
    setCompText(comp as never, '新文案')
    expect((comp as { get: (k: string) => unknown }).get('__componentsSet')).toBe('新文案')
  })

  it('findByClass 深度优先返回第一个匹配', () => {
    const hit = fakeComponent({ classes: ['h5-list__title'] })
    const root = fakeComponent({
      children: [
        fakeComponent({ classes: ['other'] }),
        fakeComponent({
          children: [fakeComponent({}), hit],
        }),
      ],
    })
    expect(findByClass(root as never, 'h5-list__title')).toBe(hit)
    expect(findByClass(root as never, 'nope')).toBeUndefined()
  })

  it('findAllByClass 按文档顺序收集全部匹配', () => {
    const a = fakeComponent({ classes: ['x'] })
    const b = fakeComponent({ classes: ['x'] })
    const root = fakeComponent({ children: [a, fakeComponent({ children: [b] })] })
    expect(findAllByClass(root as never, 'x')).toEqual([a, b])
  })
})

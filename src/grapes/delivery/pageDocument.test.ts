import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildPageDocument, httpEndpoint } from './pageDocument'
import { savePageSettings } from '@/grapes/persistence/storage'

function fakeLocalStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, String(value))
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
    key: (index: number) => [...map.keys()][index] ?? null,
    get length() {
      return map.size
    },
  }
}

describe('pageDocument', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage())
  })

  it('httpEndpoint 只留下绝对 http(s)', () => {
    expect(httpEndpoint('https://hook.example/collect')).toBe('https://hook.example/collect')
    expect(httpEndpoint('javascript:alert(1)')).toBe('')
    expect(httpEndpoint('/api/form')).toBe('')
  })

  it('预览文档写入父页面源，并带上表单接收地址', () => {
    savePageSettings('活动页', { title: '活动页', formEndpoint: 'https://hook.example/collect' })
    const html = buildPageDocument(
      { html: '<section class="h5-page"></section>', css: 'a{}', title: '活动页' },
      { parentOrigin: 'https://editor.example', includeFrameChrome: true },
    )
    expect(html).toContain('"https://editor.example"')
    expect(html).not.toContain('__FORM_PARENT_ORIGIN__')
    expect(html).toContain('data-form-endpoint="https://hook.example/collect"')
    expect(html).toContain('.h5-page')
  })

  it('导出文档不把提交抛给任意父页面，且支持页面底色与必填防穿透脚本', () => {
    savePageSettings('活动页', { title: '活动页', bgColor: '#FFF7E8' })
    const html = buildPageDocument({ html: '<div></div>', css: '', title: '活动页' })
    expect(html).toContain('var FORM_PARENT_ORIGIN = "";')
    expect(html).not.toContain(", '*'")
    expect(html).toContain('background-color: #FFF7E8;')
    expect(html).toContain("form.querySelector('.is-error')")
  })
})

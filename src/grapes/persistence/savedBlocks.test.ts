import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addSavedBlock, deleteSavedBlock, loadSavedBlocks } from './savedBlocks'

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

describe('savedBlocks', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage())
  })

  it('支持新增、读取与删除自定义收藏区块', async () => {
    const added = await addSavedBlock({
      name: '大促头图组合',
      html: '<section class="h5-hero"><h1>狂欢季</h1></section>',
      css: '.h5-hero { padding: 20px; }',
    })
    expect(added).toBeTruthy()
    expect(added?.name).toBe('大促头图组合')

    const list = await loadSavedBlocks()
    expect(list).toHaveLength(1)
    expect(list[0].html).toContain('狂欢季')

    const remain = await deleteSavedBlock(added!.id)
    expect(remain).toHaveLength(0)
  })

  it('空 HTML 不写入收藏', async () => {
    const res = await addSavedBlock({ name: '空块', html: '   ' })
    expect(res).toBeNull()
  })
})

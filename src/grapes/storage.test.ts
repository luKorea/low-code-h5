import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  STORAGE_CSS,
  STORAGE_HTML,
  STORAGE_PROJECT,
  STORAGE_TITLE,
  clearEditorStorage,
  escapeHtml,
  isEmptyProjectData,
  loadSavedExport,
  neutralizeStyleBreakout,
  safeLocalSet,
  writeSnapshot,
} from './storage'

function fakeLocalStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, String(v))
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() {
      return map.size
    },
    clear: () => map.clear(),
  }
}

describe('storage', () => {
  beforeEach(() => {
    // node 环境没有 localStorage，注入内存版
    vi.stubGlobal('localStorage', fakeLocalStorage())
  })

  describe('escapeHtml', () => {
    it('转义 & < > " \'', () => {
      expect(escapeHtml(`<a href="x&y">'z'</a>`)).toBe(
        '&lt;a href=&quot;x&amp;y&quot;&gt;&#39;z&#39;&lt;/a&gt;',
      )
    })

    it('无特殊字符时原样返回', () => {
      expect(escapeHtml('春季焕新')).toBe('春季焕新')
    })
  })

  describe('neutralizeStyleBreakout', () => {
    it('把 </style 变成不会提前结束外层 style 标签的形式', () => {
      expect(neutralizeStyleBreakout('a{}</style><script>')).toBe('a{}<\\/style><script>')
    })

    it('大小写不敏感（替换为统一小写形式）', () => {
      expect(neutralizeStyleBreakout('</STYLE>')).toBe('<\\/style>')
    })
  })

  describe('isEmptyProjectData', () => {
    it('空值视为空项目', () => {
      expect(isEmptyProjectData(null)).toBe(true)
      expect(isEmptyProjectData(undefined)).toBe(true)
      expect(isEmptyProjectData('string')).toBe(true)
    })

    it('有 pages 或 components 视为非空', () => {
      expect(isEmptyProjectData({ pages: [{}] })).toBe(false)
      expect(isEmptyProjectData({ components: 'x' })).toBe(false)
    })

    it('空数组视为空项目', () => {
      expect(isEmptyProjectData({ pages: [] })).toBe(true)
      expect(isEmptyProjectData({})).toBe(true)
    })
  })

  describe('safeLocalSet', () => {
    it('正常写入返回 true', () => {
      expect(safeLocalSet('k', 'v')).toBe(true)
      expect(globalThis.localStorage.getItem('k')).toBe('v')
    })

    it('存储被禁用/满时返回 false 不抛错', () => {
      const broken = {
        getItem: () => null,
        setItem: () => {
          throw new Error('QuotaExceededError')
        },
        removeItem: () => {},
        clear: () => {},
        key: () => null,
        length: 0,
      }
      vi.stubGlobal('localStorage', broken)
      expect(safeLocalSet('k', 'v')).toBe(false)
    })
  })

  describe('writeSnapshot / loadSavedExport / clearEditorStorage', () => {
    it('writeSnapshot 写四把 key', () => {
      expect(writeSnapshot('<div/>', 'body{}', '标题')).toBe(true)
      expect(globalThis.localStorage.getItem(STORAGE_HTML)).toBe('<div/>')
      expect(globalThis.localStorage.getItem(STORAGE_CSS)).toBe('body{}')
      expect(globalThis.localStorage.getItem(STORAGE_TITLE)).toBe('标题')
      expect(globalThis.localStorage.getItem(`${STORAGE_HTML}:updated-at`)).toBeTruthy()
    })

    it('writeSnapshot 任一 key 失败整体返回 false', () => {
      const failing = {
        ...fakeLocalStorage(),
        setItem: (k: string) => {
          if (k === STORAGE_CSS) throw new Error('quota')
        },
      }
      vi.stubGlobal('localStorage', failing)
      expect(writeSnapshot('<div/>', 'body{}', '标题')).toBe(false)
    })

    it('没有任何快照时 loadSavedExport 返回 null', () => {
      expect(loadSavedExport()).toBeNull()
    })

    it('clearEditorStorage 清掉项目与快照 key', () => {
      writeSnapshot('<div/>', 'body{}', '标题')
      globalThis.localStorage.setItem(STORAGE_PROJECT, '{}')
      clearEditorStorage()
      expect(globalThis.localStorage.getItem(STORAGE_HTML)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_CSS)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_TITLE)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_PROJECT)).toBeNull()
    })
  })
})

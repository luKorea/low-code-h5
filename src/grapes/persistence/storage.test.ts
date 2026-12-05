import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  STORAGE_CSS,
  STORAGE_HTML,
  STORAGE_PROJECT,
  STORAGE_TITLE,
  STORAGE_REVISION,
  claimRevision,
  clearEditorStorage,
  clearFormSubmissions,
  deleteFormSubmission,
  escapeHtml,
  exportFormSubmissionsCsv,
  isEmptyProjectData,
  listFormSubmissions,
  loadPageSettings,
  loadPageSlot,
  loadPageSlotAsync,
  loadSavedExport,
  mergeFormSubmissions,
  migrateLegacyStorage,
  neutralizeStyleBreakout,
  normalizeSubmission,
  readRevision,
  relocatePageSlot,
  safeLocalSet,
  saveFormSubmission,
  savePageSettings,
  savePageSlot,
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

  describe('writeSnapshot / loadSavedExport / clearEditorStorage / pageSlots', () => {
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

    it('savePageSlot 与 loadPageSlot / loadPageSlotAsync 按页面名称隔离存储草稿', async () => {
      savePageSlot('春季焕新活动页', { html: '<p>A</p>', css: '.a{}', updatedAt: '2026-01-01' })
      savePageSlot('空白活动页', { html: '<p>B</p>', css: '.b{}', updatedAt: '2026-01-02' })
      expect(loadPageSlot('春季焕新活动页')?.html).toBe('<p>A</p>')
      expect(loadPageSlot('空白活动页')?.html).toBe('<p>B</p>')
      expect(loadPageSlot('不存在的页')).toBeNull()
      expect((await loadPageSlotAsync('春季焕新活动页'))?.html).toBe('<p>A</p>')
      expect(await loadPageSlotAsync('不存在的页')).toBeNull()
    })

    it('clearEditorStorage 清掉项目、快照与多页面槽位 key', () => {
      writeSnapshot('<div/>', 'body{}', '标题')
      savePageSlot('春季焕新活动页', { html: '<p>A</p>', css: '.a{}', updatedAt: '2026-01-01' })
      globalThis.localStorage.setItem(STORAGE_PROJECT, '{}')
      clearEditorStorage()
      expect(globalThis.localStorage.getItem(STORAGE_HTML)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_CSS)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_TITLE)).toBeNull()
      expect(globalThis.localStorage.getItem(STORAGE_PROJECT)).toBeNull()
      expect(loadPageSlot('春季焕新活动页')).toBeNull()
    })
  })

  describe('Form Submissions (表单数据闭环)', () => {
    it('支持表单保存、查询、删除与清空', async () => {
      await clearFormSubmissions()
      expect(await listFormSubmissions()).toEqual([])

      const record1 = await saveFormSubmission({
        formTitle: '预约报名表单',
        pageTitle: '春季活动页',
        data: { 姓名: '张三', 手机号: '13800000000' },
      })

      expect(record1.id).toBeTruthy()
      expect(record1.formTitle).toBe('预约报名表单')
      expect(record1.pageTitle).toBe('春季活动页')
      expect(record1.submittedAt).toBeTruthy()

      const list1 = await listFormSubmissions()
      expect(list1.length).toBe(1)
      expect(list1[0].data['姓名']).toBe('张三')

      const record2 = await saveFormSubmission({
        formTitle: '问卷表单',
        pageTitle: '春季活动页',
        data: { 意向: '高意向' },
      })

      const list2 = await listFormSubmissions()
      expect(list2.length).toBe(2)
      // 新提交置顶
      expect(list2[0].id).toBe(record2.id)

      // 删除单条
      await deleteFormSubmission(record1.id)
      const list3 = await listFormSubmissions()
      expect(list3.length).toBe(1)
      expect(list3[0].id).toBe(record2.id)

      // 全部清空
      await clearFormSubmissions()
      expect(await listFormSubmissions()).toEqual([])
    })

    it('exportFormSubmissionsCsv 正确生成 UTF-8 BOM 和 CSV 内容', () => {
      // 空数据输出空表头带 BOM
      const emptyCsv = exportFormSubmissionsCsv([])
      expect(emptyCsv.startsWith('\uFEFF')).toBe(true)
      expect(emptyCsv).toContain('序号,提交时间,所属页面,表单标题,表单数据明细')

      // 包含数据记录
      const csv = exportFormSubmissionsCsv([
        {
          id: '1',
          formTitle: '报名表单',
          pageTitle: '测试页',
          submittedAt: '2026-03-30 12:00:00',
          data: {
            姓名: '李四',
            手机: '13912345678',
            备注: '包含,逗号与"引号"',
          },
        },
      ])

      expect(csv.startsWith('\uFEFF')).toBe(true)
      expect(csv).toContain('姓名')
      expect(csv).toContain('手机')
      expect(csv).toContain('备注')
      expect(csv).toContain('"李四"')
      expect(csv).toContain('"包含,逗号与""引号"""')
    })
  })

  describe('Page Settings (页面全局与营销设置)', () => {
    it('读取默认页面设置', () => {
      const def = loadPageSettings('未设置页面')
      expect(def.title).toBe('未设置页面')
      expect(def.description).toBeTruthy()
      expect(def.bgMusicAutoPlay).toBe(false)
    })

    it('保存并加载页面设置', () => {
      const pageName = '春季特惠推广'
      const customSettings = {
        title: '2026 春季限时大促',
        description: '全场五折起，限时限量抢购！',
        coverImg: 'https://example.com/share.png',
        bgColor: '#f5f5f5',
        bgMusicUrl: 'https://example.com/bgm.mp3',
        bgMusicAutoPlay: true,
      }
      expect(savePageSettings(pageName, customSettings)).toBe(true)
      const loaded = loadPageSettings(pageName)
      expect(loaded.title).toBe('2026 春季限时大促')
      expect(loaded.description).toBe('全场五折起，限时限量抢购！')
      expect(loaded.bgMusicUrl).toBe('https://example.com/bgm.mp3')
      expect(loaded.bgMusicAutoPlay).toBe(true)
    })
  })

  describe('legacy storage', () => {
    it('当前库为空时迁入最近一代，并删除旧 key', () => {
      globalThis.localStorage.setItem('lowcode-h5-gjs-project-v13', JSON.stringify({ pages: [{ id: 'p13' }] }))
      globalThis.localStorage.setItem('lowcode-h5-gjs-html-v13', '<section>v13</section>')
      globalThis.localStorage.setItem('lowcode-h5-gjs-css-v13', '.v13{}')
      globalThis.localStorage.setItem('lowcode-h5-gjs-project-v12', JSON.stringify({ pages: [{ id: 'p12' }] }))
      globalThis.localStorage.setItem('lowcode-h5-gjs-html-v12', '<section>v12</section>')

      migrateLegacyStorage()

      expect(JSON.parse(globalThis.localStorage.getItem(STORAGE_PROJECT) || '')).toEqual({ pages: [{ id: 'p13' }] })
      expect(globalThis.localStorage.getItem(STORAGE_HTML)).toBe('<section>v13</section>')
      expect(globalThis.localStorage.getItem(STORAGE_CSS)).toBe('.v13{}')
      expect(globalThis.localStorage.getItem('lowcode-h5-gjs-project-v13')).toBeNull()
      expect(globalThis.localStorage.getItem('lowcode-h5-gjs-html-v12')).toBeNull()
    })

    it('当前库已有内容时不回写旧 key', () => {
      globalThis.localStorage.setItem(STORAGE_PROJECT, JSON.stringify({ pages: [{ id: 'now' }] }))
      globalThis.localStorage.setItem(STORAGE_HTML, '<section>now</section>')
      globalThis.localStorage.setItem('lowcode-h5-gjs-html-v13', '<section>old</section>')

      migrateLegacyStorage()

      expect(globalThis.localStorage.getItem(STORAGE_HTML)).toBe('<section>now</section>')
      expect(JSON.parse(globalThis.localStorage.getItem(STORAGE_PROJECT) || '').pages[0].id).toBe('now')
      expect(globalThis.localStorage.getItem('lowcode-h5-gjs-html-v13')).toBeNull()
    })
  })

  describe('page slot relocate', () => {
    it('搬到空标题，并在目标已有草稿时拒绝', async () => {
      savePageSlot('甲', {
        html: '<p>甲</p>',
        css: '.a{}',
        project: { pages: [{}] },
        updatedAt: '2026-01-01T00:00:00.000Z',
      })

      expect(await relocatePageSlot('甲', '乙')).toBe(true)
      expect(loadPageSlot('甲')).toBeNull()
      expect(loadPageSlot('乙')?.html).toBe('<p>甲</p>')
      expect(loadPageSlot('乙')?.project).toEqual({ pages: [{}] })

      savePageSlot('丙', { html: '<p>丙</p>', css: '', updatedAt: '2026-01-02T00:00:00.000Z' })
      expect(await relocatePageSlot('乙', '丙')).toBe(false)
      expect(loadPageSlot('乙')?.html).toBe('<p>甲</p>')
      expect(loadPageSlot('丙')?.html).toBe('<p>丙</p>')
    })
  })

  describe('form submission merge', () => {
    const localRecord = {
      id: 'sub_1730000000000_ab12',
      formTitle: '报名',
      pageTitle: '活动页',
      submittedAt: '2026-03-01 10:00:00',
      data: { 姓名: '张三' },
    }

    it('合并时保留只存在于其中一份的记录', () => {
      expect(mergeFormSubmissions([], [localRecord])).toEqual([localRecord])
    })

    it('同一 id 取较新的提交时间', () => {
      const older = { ...localRecord, submittedAt: '2026-03-01 09:00:00', data: { 姓名: '旧' } }
      const newer = { ...localRecord, submittedAt: '2026-03-01 11:00:00', data: { 姓名: '新' } }
      expect(mergeFormSubmissions([older], [newer])[0]?.data['姓名']).toBe('新')
    })

    it('normalizeSubmission 只收运行时记录，文案保持纯文本', () => {
      expect(normalizeSubmission({ id: 'not-a-record', data: {} })).toBeNull()
      const record = normalizeSubmission({
        ...localRecord,
        data: { 备注: '<img src=x onerror=alert(1)>' },
      })
      expect(record?.data['备注']).toBe('<img src=x onerror=alert(1)>')
    })
  })
})

describe('claimRevision', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage())
  })

  it('只有持有当前版本的一方能前进', () => {
    expect(readRevision()).toBe(0)
    expect(claimRevision(0)).toBe(1)
    expect(claimRevision(0)).toBeNull()
    expect(claimRevision(1)).toBe(2)
    expect(readRevision()).toBe(2)
  })

  it('清空编辑器数据时把版本号一并去掉', () => {
    claimRevision(0)
    clearEditorStorage()
    expect(readRevision()).toBe(0)
    expect(globalThis.localStorage.getItem(STORAGE_REVISION)).toBeNull()
  })
})


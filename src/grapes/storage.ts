export const STORAGE_PROJECT = 'lowcode-h5-gjs-project-v14'
export const STORAGE_HTML = 'lowcode-h5-gjs-html-v14'
export const STORAGE_CSS = 'lowcode-h5-gjs-css-v14'
export const STORAGE_TITLE = 'lowcode-h5-gjs-title'
export const STORAGE_PAGES_PREFIX = 'lowcode-h5-gjs-page-v14:'
export const STORAGE_CUSTOM_PAGES = 'lowcode-h5-custom-pages-v14'

const IDB_NAME = 'lowcode-h5-db'
const IDB_STORE = 'kv'

const LEGACY_STORAGE_KEYS = [
  'lowcode-h5-gjs-project',
  'lowcode-h5-gjs-project-v2',
  'lowcode-h5-gjs-project-v3',
  'lowcode-h5-gjs-project-v4',
  'lowcode-h5-gjs-project-v5',
  'lowcode-h5-gjs-project-v6',
  'lowcode-h5-gjs-project-v7',
  'lowcode-h5-gjs-project-v8',
  'lowcode-h5-gjs-project-v9',
  'lowcode-h5-gjs-project-v10',
  'lowcode-h5-gjs-project-v11',
  'lowcode-h5-gjs-project-v12',
  'lowcode-h5-gjs-project-v13',
  'lowcode-h5-gjs-html',
  'lowcode-h5-gjs-html-v2',
  'lowcode-h5-gjs-html-v3',
  'lowcode-h5-gjs-html-v4',
  'lowcode-h5-gjs-html-v5',
  'lowcode-h5-gjs-html-v6',
  'lowcode-h5-gjs-html-v7',
  'lowcode-h5-gjs-html-v8',
  'lowcode-h5-gjs-html-v9',
  'lowcode-h5-gjs-html-v10',
  'lowcode-h5-gjs-html-v11',
  'lowcode-h5-gjs-html-v12',
  'lowcode-h5-gjs-html-v13',
  'lowcode-h5-gjs-css',
  'lowcode-h5-gjs-css-v2',
  'lowcode-h5-gjs-css-v3',
  'lowcode-h5-gjs-css-v4',
  'lowcode-h5-gjs-css-v5',
  'lowcode-h5-gjs-css-v6',
  'lowcode-h5-gjs-css-v7',
  'lowcode-h5-gjs-css-v8',
  'lowcode-h5-gjs-css-v9',
  'lowcode-h5-gjs-css-v10',
  'lowcode-h5-gjs-css-v11',
  'lowcode-h5-gjs-css-v12',
  'lowcode-h5-gjs-css-v13',
  'gjsProject',
  'gjs-project',
]

export type SavedExport = {
  html: string
  css: string
  title: string
  updatedAt: string
}

export type PageSlotRecord = {
  html: string
  css: string
  project?: unknown
  updatedAt: string
}

/**
 * 写入 localStorage。配额满或浏览器禁用存储时返回 false，不抛错。
 */
export function safeLocalSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

/**
 * 轻量 IndexedDB 读写封装：当项目包含大体积 Base64 媒体超出 localStorage 5MB 配额时，
 * 自动降级/双写到 IndexedDB，避免大媒体导致自动保存中断。
 */
function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function idbSet(key: string, value: unknown): Promise<boolean> {
  const db = await openIdb()
  if (!db) return false
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).put(value, key)
      tx.oncomplete = () => {
        db.close()
        resolve(true)
      }
      tx.onerror = () => {
        db.close()
        resolve(false)
      }
    } catch {
      db.close()
      resolve(false)
    }
  })
}

export async function idbGet<T = unknown>(key: string): Promise<T | null> {
  const db = await openIdb()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly')
      const req = tx.objectStore(IDB_STORE).get(key)
      req.onsuccess = () => {
        db.close()
        resolve((req.result as T) ?? null)
      }
      req.onerror = () => {
        db.close()
        resolve(null)
      }
    } catch {
      db.close()
      resolve(null)
    }
  })
}

export async function idbClear(): Promise<void> {
  const db = await openIdb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).clear()
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onerror = () => {
        db.close()
        resolve()
      }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function idbDelete(key: string): Promise<void> {
  const db = await openIdb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).delete(key)
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onerror = () => {
        db.close()
        resolve()
      }
    } catch {
      db.close()
      resolve()
    }
  })
}

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const STORAGE_REVISION = 'lowcode-h5-gjs-rev-v14'

export function readRevision(): number {
  const raw = readLocal(STORAGE_REVISION)
  if (!raw) return 0
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 0) return 0
  return value
}

/**
 * 多标签共用一个递增版本。只有期望值仍等于当前值时才前进，
 * 失败说明另一个标签已经写入，调用方应停止覆盖。
 */
export function claimRevision(expected: number): number | null {
  if (!Number.isInteger(expected) || expected < 0) return null
  if (readRevision() !== expected) return null
  const next = expected + 1
  if (!safeLocalSet(STORAGE_REVISION, String(next))) return null
  return next
}

export function loadSavedExport(): SavedExport | null {
  const html = localStorage.getItem(STORAGE_HTML)
  const css = localStorage.getItem(STORAGE_CSS)
  if (html === null && css === null) return null
  return {
    html: html ?? '',
    css: css ?? '',
    title: localStorage.getItem(STORAGE_TITLE) || 'H5 页面',
    updatedAt: localStorage.getItem(`${STORAGE_HTML}:updated-at`) || '',
  }
}

/**
 * 异步加载预览/导出快照：优先读取 localStorage，若因大体积媒体超出配额回退读取 IndexedDB。
 */
export async function loadSavedExportAsync(): Promise<SavedExport | null> {
  const sync = loadSavedExport()
  const idbSnap = await idbGet<SavedExport>(STORAGE_HTML)
  if (idbSnap && (!sync || idbSnap.updatedAt >= sync.updatedAt)) {
    return idbSnap
  }
  return sync
}

export type SnapshotWrite = 'local' | 'idb' | 'failed'

/**
 * 预览/导出副本。local 成功即视为主路径可用；只有 local 失败且 IDB 成功时才是降级。
 */
export async function writeSnapshotAsync(
  html: string,
  css: string,
  title: string,
): Promise<SnapshotWrite> {
  const now = new Date().toISOString()
  const snapshot: SavedExport = { html, css, title, updatedAt: now }
  const localOk =
    safeLocalSet(STORAGE_HTML, html) &&
    safeLocalSet(STORAGE_CSS, css) &&
    safeLocalSet(STORAGE_TITLE, title) &&
    safeLocalSet(`${STORAGE_HTML}:updated-at`, now)
  const idbOk = await idbSet(STORAGE_HTML, snapshot)
  if (localOk) return 'local'
  if (idbOk) return 'idb'
  return 'failed'
}

/** 同步写本地副本，并尽力双写 IndexedDB。返回值只表示 localStorage 是否写完。 */
export function writeSnapshot(html: string, css: string, title: string): boolean {
  const now = new Date().toISOString()
  void idbSet(STORAGE_HTML, { html, css, title, updatedAt: now })
  return (
    safeLocalSet(STORAGE_HTML, html) &&
    safeLocalSet(STORAGE_CSS, css) &&
    safeLocalSet(STORAGE_TITLE, title) &&
    safeLocalSet(`${STORAGE_HTML}:updated-at`, now)
  )
}

/**
 * 按页面标题隔离保存与读取各页面草稿，切换页面时不丢失之前的编辑内容。
 */
function pageSlotKey(pageTitle: string): string {
  return `${STORAGE_PAGES_PREFIX}${pageTitle}`
}

function parsePageSlot(value: unknown): PageSlotRecord | null {
  if (!value || typeof value !== 'object') return null
  const slot = value as Partial<PageSlotRecord>
  if (typeof slot.html !== 'string') return null
  return {
    html: slot.html,
    css: typeof slot.css === 'string' ? slot.css : '',
    project: slot.project,
    updatedAt: typeof slot.updatedAt === 'string' ? slot.updatedAt : '',
  }
}

export function pageSlotHasContent(slot: PageSlotRecord | null | undefined): boolean {
  if (!slot) return false
  if (slot.project && !isEmptyProjectData(slot.project)) return true
  return slot.html.trim().length > 0
}

export function savePageSlot(pageTitle: string, record: PageSlotRecord): boolean {
  const key = pageSlotKey(pageTitle)
  void idbSet(key, record)
  return safeLocalSet(key, JSON.stringify(record))
}

export function loadPageSlot(pageTitle: string): PageSlotRecord | null {
  const raw = readLocal(pageSlotKey(pageTitle))
  if (!raw) return null
  try {
    return parsePageSlot(JSON.parse(raw) as unknown)
  } catch {
    return null
  }
}

export async function loadPageSlotAsync(pageTitle: string): Promise<PageSlotRecord | null> {
  const sync = loadPageSlot(pageTitle)
  const idbSlot = parsePageSlot(await idbGet<unknown>(pageSlotKey(pageTitle)))
  if (idbSlot && (!sync || idbSlot.updatedAt >= sync.updatedAt)) return idbSlot
  return sync
}

export async function removePageSlot(pageTitle: string): Promise<void> {
  const key = pageSlotKey(pageTitle)
  try {
    localStorage.removeItem(key)
  } catch {
    /* 隐私模式可能禁止访问 */
  }
  await idbDelete(key)
}

/**
 * 把一页的草稿从旧标题搬到新标题。
 * 目标标题已经有内容时不覆盖，调用方保持原标题。
 */
export async function relocatePageSlot(from: string, to: string): Promise<boolean> {
  if (!from || !to || from === to) return true
  if (pageSlotHasContent(await loadPageSlotAsync(to))) return false
  const source = await loadPageSlotAsync(from)
  if (source) {
    savePageSlot(to, source)
    await removePageSlot(from)
  }
  return true
}

export function loadCustomPages(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_PAGES)
    if (!raw) return []
    const arr = JSON.parse(raw) as unknown
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string' && !!x.trim()) : []
  } catch {
    return []
  }
}

export function saveCustomPages(pages: string[]): boolean {
  const unique = Array.from(new Set(pages.map((p) => p.trim()).filter(Boolean)))
  return safeLocalSet(STORAGE_CUSTOM_PAGES, JSON.stringify(unique))
}

/**
 * 项目 JSON 里没有可恢复的页面。
 * 空数组也算没有页面；不要用「像不像示例页」来判断。
 */
export function isEmptyProjectData(data: unknown): boolean {
  if (!data || typeof data !== 'object') return true
  const rec = data as { pages?: unknown[]; components?: unknown }
  if (Array.isArray(rec.pages) && rec.pages.length > 0) return false
  if (rec.components) return false
  return true
}

function dropLegacyKeys() {
  for (const key of LEGACY_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* 隐私模式可能禁止访问 */
    }
  }
}

function storedProjectHasPages(raw: string | null): boolean {
  if (!raw) return false
  try {
    return !isEmptyProjectData(JSON.parse(raw) as unknown)
  } catch {
    return false
  }
}

type LegacyGeneration = { version: number; project: string; html: string; css: string }

/** 从旧 key 列表反推代际，避免版本号再写一份。无后缀视为第 0 代。 */
function legacyGenerations(): LegacyGeneration[] {
  const byVersion = new Map<number, Partial<LegacyGeneration>>()
  for (const key of LEGACY_STORAGE_KEYS) {
    const matched = /^lowcode-h5-gjs-(project|html|css)(?:-v(\d+))?$/.exec(key)
    if (!matched) continue
    const version = matched[2] ? Number(matched[2]) : 0
    const slot = byVersion.get(version) ?? { version }
    slot[matched[1] as 'project' | 'html' | 'css'] = key
    byVersion.set(version, slot)
  }
  return [...byVersion.values()]
    .filter((slot): slot is LegacyGeneration => Boolean(slot.project && slot.html && slot.css))
    .sort((a, b) => b.version - a.version)
}

/**
 * 当前 v14 没有可恢复内容时，从最近一代旧 key 拷贝进来，然后删除旧 key。
 * 清空入口不要走这里，否则刚删掉的旧数据会被拷回。
 */
export function migrateLegacyStorage(): void {
  let projectReady = storedProjectHasPages(readLocal(STORAGE_PROJECT))
  let htmlReady = Boolean(readLocal(STORAGE_HTML)?.trim())

  if (!projectReady || !htmlReady) {
    for (const gen of legacyGenerations()) {
      if (!projectReady) {
        const project = readLocal(gen.project)
        if (storedProjectHasPages(project)) {
          safeLocalSet(STORAGE_PROJECT, project as string)
          projectReady = true
        }
      }
      if (!htmlReady) {
        const html = readLocal(gen.html)
        if (html?.trim()) {
          safeLocalSet(STORAGE_HTML, html)
          const css = readLocal(gen.css)
          if (css != null) safeLocalSet(STORAGE_CSS, css)
          htmlReady = true
        }
      }
      if (projectReady && htmlReady) break
    }
  }

  dropLegacyKeys()
}

export function clearEditorStorage() {
  localStorage.removeItem(STORAGE_PROJECT)
  localStorage.removeItem(STORAGE_HTML)
  localStorage.removeItem(STORAGE_CSS)
  localStorage.removeItem(STORAGE_TITLE)
  localStorage.removeItem(STORAGE_CUSTOM_PAGES)
  localStorage.removeItem(`${STORAGE_HTML}:updated-at`)
  localStorage.removeItem(STORAGE_REVISION)
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(STORAGE_PAGES_PREFIX)) keysToRemove.push(k)
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
  void idbClear()
  dropLegacyKeys()
}

/** 插入 HTML 文本或属性时转义。 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** 避免样式文本提前结束外层 style 标签。 */
export function neutralizeStyleBreakout(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style')
}

export function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const STORAGE_FORM_SUBMISSIONS = "lowcode-h5-form-submissions"
export const STORAGE_PAGE_SETTINGS_PREFIX = "lowcode-h5-page-settings:"

export type FormSubmissionRecord = {
  id: string
  formTitle: string
  pageTitle: string
  submittedAt: string
  data: Record<string, string>
}

export type PageSettings = {
  title?: string
  description?: string
  coverImg?: string
  bgColor?: string
  bgMusicUrl?: string
  bgMusicAutoPlay?: boolean
  /** 访问者提交时 POST JSON 的 http(s) 地址。空则只留在本机。 */
  formEndpoint?: string
}

const SUBMISSION_LIMIT = 500
const SUBMISSION_ID = /^sub_[A-Za-z0-9_-]{6,64}$/

function clipText(value: unknown, max: number, fallback: string): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return fallback
  return text.length > max ? text.slice(0, max) : text
}

/** 运行时 postMessage 和本地缓存共用这一道校验，坏记录直接丢掉。 */
export function normalizeSubmission(value: unknown): FormSubmissionRecord | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (typeof raw.id !== 'string' || !SUBMISSION_ID.test(raw.id)) return null
  if (typeof raw.submittedAt !== 'string' || raw.submittedAt.length > 40) return null
  if (!raw.data || typeof raw.data !== 'object' || Array.isArray(raw.data)) return null

  const data: Record<string, string> = {}
  for (const [key, field] of Object.entries(raw.data as Record<string, unknown>)) {
    if (!key || key.length > 80 || typeof field !== 'string' || field.length > 4000) continue
    data[key] = field
  }

  return {
    id: raw.id,
    formTitle: clipText(raw.formTitle, 120, '未命名表单'),
    pageTitle: clipText(raw.pageTitle, 120, 'H5 页面'),
    submittedAt: raw.submittedAt,
    data,
  }
}

export function mergeFormSubmissions(...lists: FormSubmissionRecord[][]): FormSubmissionRecord[] {
  const byId = new Map<string, FormSubmissionRecord>()
  for (const list of lists) {
    for (const record of list) {
      const prev = byId.get(record.id)
      if (!prev || record.submittedAt >= prev.submittedAt) byId.set(record.id, record)
    }
  }
  return [...byId.values()]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, SUBMISSION_LIMIT)
}

function readLocalSubmissions(): FormSubmissionRecord[] {
  const raw = readLocal(STORAGE_FORM_SUBMISSIONS)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const record = normalizeSubmission(item)
      return record ? [record] : []
    })
  } catch {
    return []
  }
}

export async function listFormSubmissions(): Promise<FormSubmissionRecord[]> {
  const fromIdb = await idbGet<unknown>(STORAGE_FORM_SUBMISSIONS)
  const remote = Array.isArray(fromIdb)
    ? fromIdb.flatMap((item) => {
        const record = normalizeSubmission(item)
        return record ? [record] : []
      })
    : []
  return mergeFormSubmissions(remote, readLocalSubmissions())
}

async function persistSubmissions(records: FormSubmissionRecord[]): Promise<boolean> {
  const next = records.slice(0, SUBMISSION_LIMIT)
  const localOk = safeLocalSet(STORAGE_FORM_SUBMISSIONS, JSON.stringify(next))
  const idbOk = await idbSet(STORAGE_FORM_SUBMISSIONS, next)
  return localOk || idbOk
}

export async function saveFormSubmission(
  entry: Omit<FormSubmissionRecord, 'id' | 'submittedAt'>,
): Promise<FormSubmissionRecord> {
  const current = await listFormSubmissions()
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const record: FormSubmissionRecord = {
    formTitle: clipText(entry.formTitle, 120, '未命名表单'),
    pageTitle: clipText(entry.pageTitle, 120, 'H5 页面'),
    data: entry.data,
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    submittedAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
  }
  await persistSubmissions([record, ...current.filter((item) => item.id !== record.id)])
  return record
}

/** 预览 iframe 跨源送来的记录。同一 id 已存在则忽略。 */
export async function rememberFormSubmission(value: unknown): Promise<boolean> {
  const record = normalizeSubmission(value)
  if (!record) return false
  const current = await listFormSubmissions()
  if (current.some((item) => item.id === record.id)) return false
  return persistSubmissions([record, ...current])
}

export async function deleteFormSubmission(id: string): Promise<boolean> {
  const current = await listFormSubmissions()
  const next = current.filter((item) => item.id !== id)
  if (next.length === current.length) return false
  return persistSubmissions(next)
}

export async function clearFormSubmissions(): Promise<boolean> {
  try {
    localStorage.removeItem(STORAGE_FORM_SUBMISSIONS)
  } catch {
    /* 隐私模式可能禁止访问 */
  }
  return idbSet(STORAGE_FORM_SUBMISSIONS, [])
}

export function exportFormSubmissionsCsv(records: FormSubmissionRecord[]): string {
  if (records.length === 0) return "\uFEFF序号,提交时间,所属页面,表单标题,表单数据明细\n"
  const fieldNames = Array.from(
    new Set(records.flatMap((r) => Object.keys(r.data || {}))),
  )
  const header = ["序号", "提交时间", "所属页面", "表单标题", ...fieldNames]
  const rows = records.map((r, i) => {
    const values = [
      String(i + 1),
      r.submittedAt || "",
      r.pageTitle || "",
      r.formTitle || "",
      ...fieldNames.map((k) => (r.data?.[k] !== undefined ? String(r.data[k]) : "")),
    ]
    return values
      .map((val) => `"${val.replace(/"/g, '""').replace(/\n/g, ' ')}"`)
      .join(',')
  })
  return "\uFEFF" + [header.join(","), ...rows].join("\r\n")
}

function pageSettingsKey(pageTitle: string): string {
  return `${STORAGE_PAGE_SETTINGS_PREFIX}${pageTitle}`
}

export function savePageSettings(pageTitle: string, settings: PageSettings): boolean {
  const key = pageSettingsKey(pageTitle)
  void idbSet(key, settings)
  return safeLocalSet(key, JSON.stringify(settings))
}

export function loadPageSettings(pageTitle: string): PageSettings {
  const raw = readLocal(pageSettingsKey(pageTitle))
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PageSettings
      if (parsed && typeof parsed === 'object') return parsed
    } catch {
      /* 坏掉的设置按默认值展示 */
    }
  }
  return {
    title: pageTitle,
    description: '欢迎参与活动，精彩福利等你开启！',
    coverImg: '',
    bgColor: '',
    bgMusicUrl: '',
    bgMusicAutoPlay: false,
    formEndpoint: '',
  }
}

export function discardPageSettings(pageTitle: string): void {
  const key = pageSettingsKey(pageTitle)
  try {
    localStorage.removeItem(key)
  } catch {
    /* 隐私模式可能禁止访问 */
  }
  void idbDelete(key)
}

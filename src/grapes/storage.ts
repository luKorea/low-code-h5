export const STORAGE_PROJECT = 'lowcode-h5-gjs-project-v5'
export const STORAGE_HTML = 'lowcode-h5-gjs-html-v5'
export const STORAGE_CSS = 'lowcode-h5-gjs-css-v5'
export const STORAGE_TITLE = 'lowcode-h5-gjs-title'

const LEGACY_STORAGE_KEYS = [
  'lowcode-h5-gjs-project',
  'lowcode-h5-gjs-project-v2',
  'lowcode-h5-gjs-project-v3',
  'lowcode-h5-gjs-project-v4',
  'lowcode-h5-gjs-html',
  'lowcode-h5-gjs-html-v2',
  'lowcode-h5-gjs-html-v3',
  'lowcode-h5-gjs-html-v4',
  'lowcode-h5-gjs-css',
  'lowcode-h5-gjs-css-v2',
  'lowcode-h5-gjs-css-v3',
  'lowcode-h5-gjs-css-v4',
  'gjsProject',
  'gjs-project',
]

export type SavedExport = {
  html: string
  css: string
  title: string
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
 * 把预览/导出用的 HTML、CSS 副本写到 localStorage。
 * 编辑器画布以 Grapes 项目 JSON 为准，这里只是副本。
 */
export function writeSnapshot(html: string, css: string, title: string): boolean {
  const now = new Date().toISOString()
  return (
    safeLocalSet(STORAGE_HTML, html) &&
    safeLocalSet(STORAGE_CSS, css) &&
    safeLocalSet(STORAGE_TITLE, title) &&
    safeLocalSet(`${STORAGE_HTML}:updated-at`, now)
  )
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

/** 清掉会把画布恢复成空壳的旧 key，不动当前 v5 项目。 */
export function scrubLegacyStorage() {
  for (const key of LEGACY_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* 隐私模式可能禁止访问 */
    }
  }
}

export function clearEditorStorage() {
  localStorage.removeItem(STORAGE_PROJECT)
  localStorage.removeItem(STORAGE_HTML)
  localStorage.removeItem(STORAGE_CSS)
  localStorage.removeItem(STORAGE_TITLE)
  localStorage.removeItem(`${STORAGE_HTML}:updated-at`)
  scrubLegacyStorage()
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

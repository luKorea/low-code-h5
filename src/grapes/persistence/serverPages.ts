import { appPath } from '@/appPath'
import { buildPageDocument } from '@/grapes/delivery/pageDocument'
import {
  loadPageSettings,
  safeLocalSet,
  type FormSubmissionRecord,
  type PageSettings,
} from './storage'

export const STORAGE_SERVER_PAGES = 'lowcode-h5-server-pages-v1'
export const LOWCODE_BASE_PREFIX = '/lowcode'

const PAGE_ID_RE = /^[a-z0-9]{6,16}$/i

export type ServerPageBinding = {
  id: string
  editToken: string
  updatedAt: string
}

export type PublishServerResult = {
  id: string
  editToken: string
  shortPath: string
  previewQueryPath: string
  updatedAt: string
}

export type RemoteServerPage = {
  id: string
  title: string
  html: string
  css: string
  settings?: PageSettings
  updatedAt: string
}

function readBindingsMap(): Record<string, ServerPageBinding> {
  try {
    const raw = localStorage.getItem(STORAGE_SERVER_PAGES)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, ServerPageBinding> = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== 'object') continue
      const rec = v as Partial<ServerPageBinding>
      if (
        typeof rec.id === 'string' &&
        PAGE_ID_RE.test(rec.id) &&
        typeof rec.editToken === 'string' &&
        rec.editToken
      ) {
        out[k] = {
          id: rec.id.toLowerCase(),
          editToken: rec.editToken,
          updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : '',
        }
      }
    }
    return out
  } catch {
    return {}
  }
}

function writeBindingsMap(map: Record<string, ServerPageBinding>): void {
  safeLocalSet(STORAGE_SERVER_PAGES, JSON.stringify(map))
}

export function getServerPageBinding(pageTitle: string): ServerPageBinding | null {
  const key = pageTitle.trim()
  if (!key) return null
  const map = readBindingsMap()
  return map[key] ?? null
}

export function setServerPageBinding(pageTitle: string, binding: ServerPageBinding): void {
  const key = pageTitle.trim()
  if (!key || !PAGE_ID_RE.test(binding.id)) return
  const map = readBindingsMap()
  map[key] = {
    id: binding.id.toLowerCase(),
    editToken: binding.editToken,
    updatedAt: binding.updatedAt,
  }
  writeBindingsMap(map)
}

export function relocateServerPageBinding(oldTitle: string, newTitle: string): void {
  const from = oldTitle.trim()
  const to = newTitle.trim()
  if (!from || !to || from === to) return
  const map = readBindingsMap()
  if (!map[from]) return
  map[to] = map[from]
  delete map[from]
  writeBindingsMap(map)
}

export function removeServerPageBinding(pageTitle: string): void {
  const key = pageTitle.trim()
  if (!key) return
  const map = readBindingsMap()
  if (!map[key]) return
  delete map[key]
  writeBindingsMap(map)
}

/**
 * 将当前页面同步至 `/lowcode/api/pages` 轻量服务端：
 * - 若本机已持有该页面的 `{ id, editToken }` 且 `mode !== 'new'`，原地热更新同一短链 ID（已发出去的二维码永久有效）；
 * - 若首次发布、切换了浏览器或主动请求 `mode: 'new'`，服务端自动签发全新 8 位随机短 ID；
 * - 若部署在无 Node 后端的纯静态托管（返回 404/网络异常），静默返回 `null`，调用方自动降级本地预览。
 */
export async function publishPageToServer(params: {
  pageTitle: string
  html: string
  css: string
  mode?: 'update' | 'new'
}): Promise<PublishServerResult | null> {
  const title = params.pageTitle.trim() || 'H5 页面'
  const mode = params.mode ?? 'update'
  const existing = mode === 'new' ? null : getServerPageBinding(title)
  const settings = loadPageSettings(title)
  const fullHtml = buildPageDocument(
    { html: params.html, css: params.css, title },
    { includeFrameChrome: false, serverPageId: existing?.id },
  )

  try {
    const res = await fetch(`${LOWCODE_BASE_PREFIX}/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: existing?.id,
        editToken: existing?.editToken,
        title,
        html: params.html,
        css: params.css,
        settings,
        fullHtml,
        mode,
      }),
    })
    if (!res.ok) return null
    const json = (await res.json()) as {
      ok?: boolean
      id?: string
      editToken?: string
      shortPath?: string
      updatedAt?: string
    }
    if (!json?.ok || !json.id || !PAGE_ID_RE.test(json.id) || !json.editToken) {
      return null
    }
    const id = json.id.toLowerCase()
    const updatedAt = json.updatedAt || new Date().toISOString()
    setServerPageBinding(title, {
      id,
      editToken: json.editToken,
      updatedAt,
    })
    return {
      id,
      editToken: json.editToken,
      shortPath: json.shortPath || `${LOWCODE_BASE_PREFIX}/p/${id}`,
      previewQueryPath: `${appPath('/preview')}?id=${id}`,
      updatedAt,
    }
  } catch {
    return null
  }
}

export async function fetchServerPageById(rawId: string): Promise<RemoteServerPage | null> {
  const id = rawId.trim().toLowerCase()
  if (!PAGE_ID_RE.test(id)) return null
  try {
    const res = await fetch(`${LOWCODE_BASE_PREFIX}/api/pages/${encodeURIComponent(id)}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const json = (await res.json()) as Partial<RemoteServerPage> & { ok?: boolean }
    if (!json?.ok || typeof json.html !== 'string') return null
    return {
      id: (json.id || id).toLowerCase(),
      title: typeof json.title === 'string' && json.title ? json.title : 'H5 页面',
      html: json.html,
      css: typeof json.css === 'string' ? json.css : '',
      settings: json.settings,
      updatedAt: typeof json.updatedAt === 'string' ? json.updatedAt : '',
    }
  } catch {
    return null
  }
}

export async function fetchServerSubmissions(rawId: string): Promise<FormSubmissionRecord[]> {
  const id = rawId.trim().toLowerCase()
  if (!PAGE_ID_RE.test(id)) return []
  try {
    const res = await fetch(
      `${LOWCODE_BASE_PREFIX}/api/pages/${encodeURIComponent(id)}/submissions`,
      { cache: 'no-store' },
    )
    if (!res.ok) return []
    const json = (await res.json()) as { ok?: boolean; submissions?: unknown[] }
    if (!json?.ok || !Array.isArray(json.submissions)) return []
    return json.submissions.filter((item): item is FormSubmissionRecord => {
      if (!item || typeof item !== 'object') return false
      const r = item as Partial<FormSubmissionRecord>
      return typeof r.id === 'string' && !!r.data && typeof r.data === 'object'
    })
  } catch {
    return []
  }
}

export async function clearServerSubmissions(
  rawId: string,
  editToken: string,
): Promise<boolean> {
  const id = rawId.trim().toLowerCase()
  if (!PAGE_ID_RE.test(id) || !editToken) return false
  try {
    const res = await fetch(
      `${LOWCODE_BASE_PREFIX}/api/pages/${encodeURIComponent(id)}/submissions`,
      {
        method: 'DELETE',
        headers: { 'X-Edit-Token': editToken },
      },
    )
    return res.ok
  } catch {
    return false
  }
}

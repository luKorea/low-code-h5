import { idbGet, idbSet, safeLocalSet } from './storage'

export const STORAGE_SAVED_BLOCKS = 'lowcode-h5-saved-blocks-v1'
const SAVED_BLOCKS_LIMIT = 60

export type SavedBlockRecord = {
  id: string
  name: string
  html: string
  css: string
  createdAt: string
}

function normalizeSavedBlock(raw: unknown): SavedBlockRecord | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  if (typeof item.id !== 'string' || !item.id.trim()) return null
  if (typeof item.html !== 'string' || !item.html.trim()) return null
  const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 40) : '自定义区块'
  return {
    id: item.id,
    name,
    html: item.html,
    css: typeof item.css === 'string' ? item.css : '',
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
  }
}

export function loadSavedBlocksSync(): SavedBlockRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_BLOCKS)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((x) => {
      const item = normalizeSavedBlock(x)
      return item ? [item] : []
    })
  } catch {
    return []
  }
}

export async function loadSavedBlocks(): Promise<SavedBlockRecord[]> {
  const local = loadSavedBlocksSync()
  const fromIdb = await idbGet<unknown>(STORAGE_SAVED_BLOCKS)
  if (Array.isArray(fromIdb)) {
    const idbList = fromIdb.flatMap((x) => {
      const item = normalizeSavedBlock(x)
      return item ? [item] : []
    })
    if (idbList.length >= local.length) return idbList
  }
  return local
}

async function persistBlocks(list: SavedBlockRecord[]): Promise<boolean> {
  const next = list.slice(0, SAVED_BLOCKS_LIMIT)
  const localOk = safeLocalSet(STORAGE_SAVED_BLOCKS, JSON.stringify(next))
  const idbOk = await idbSet(STORAGE_SAVED_BLOCKS, next)
  return localOk || idbOk
}

export async function addSavedBlock(entry: {
  name: string
  html: string
  css?: string
}): Promise<SavedBlockRecord | null> {
  const html = entry.html.trim()
  if (!html) return null
  const current = await loadSavedBlocks()
  const record: SavedBlockRecord = {
    id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: entry.name.trim().slice(0, 40) || '我的收藏区块',
    html,
    css: (entry.css ?? '').trim(),
    createdAt: new Date().toISOString(),
  }
  const ok = await persistBlocks([record, ...current])
  return ok ? record : null
}

export async function deleteSavedBlock(id: string): Promise<SavedBlockRecord[]> {
  const current = await loadSavedBlocks()
  const next = current.filter((item) => item.id !== id)
  await persistBlocks(next)
  return next
}

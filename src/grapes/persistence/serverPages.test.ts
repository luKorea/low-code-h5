import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  STORAGE_SERVER_PAGES,
  fetchServerPageById,
  getServerPageBinding,
  publishPageToServer,
  relocateServerPageBinding,
  removeServerPageBinding,
  setServerPageBinding,
} from './serverPages'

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

describe('persistence/serverPages', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage())
  })

  afterEach(() => {
    localStorage.removeItem(STORAGE_SERVER_PAGES)
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('manages page-to-short-id bindings across rename and delete', () => {
    expect(getServerPageBinding('活动页A')).toBeNull()
    setServerPageBinding('活动页A', {
      id: 'ab23cd45',
      editToken: 'tok_123456',
      updatedAt: '2026-12-05T08:00:00Z',
    })
    expect(getServerPageBinding('活动页A')?.id).toBe('ab23cd45')

    relocateServerPageBinding('活动页A', '活动页B')
    expect(getServerPageBinding('活动页A')).toBeNull()
    expect(getServerPageBinding('活动页B')?.editToken).toBe('tok_123456')

    removeServerPageBinding('活动页B')
    expect(getServerPageBinding('活动页B')).toBeNull()
  })

  it('publishes page to /lowcode/api/pages and persists returned binding', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          id: 'k8m3p9x2',
          editToken: 'secret_token_hex',
          shortPath: '/lowcode/p/k8m3p9x2',
          updatedAt: '2026-12-05T09:00:00Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    const res = await publishPageToServer({
      pageTitle: '春季大促',
      html: '<main class="h5-page">内容</main>',
      css: '.h5-page { padding: 12px; }',
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(res?.id).toBe('k8m3p9x2')
    expect(res?.shortPath).toBe('/lowcode/p/k8m3p9x2')
    expect(getServerPageBinding('春季大促')?.id).toBe('k8m3p9x2')
  })

  it('returns null gracefully when running on pure static hosting without server', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Not Found', { status: 404 }))
    const res = await publishPageToServer({
      pageTitle: '静态页',
      html: '<main>test</main>',
      css: '',
    })
    expect(res).toBeNull()
    expect(await fetchServerPageById('k8m3p9x2')).toBeNull()
  })
})

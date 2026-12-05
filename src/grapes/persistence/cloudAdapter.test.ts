import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  STORAGE_UPLOAD_ENDPOINT,
  getCustomUploadEndpoint,
  resolveMediaUpload,
  setCustomUploadEndpoint,
} from './cloudAdapter'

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

class FakeFileReader {
  result: string | null = null
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((buf) => {
      const b64 = Buffer.from(buf).toString('base64')
      this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`
      this.onload?.()
    })
  }
}

describe('adapters/cloudAdapter', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage())
    vi.stubGlobal('FileReader', FakeFileReader)
  })

  afterEach(() => {
    localStorage.removeItem(STORAGE_UPLOAD_ENDPOINT)
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('读写并清理自定义图床接口地址', () => {
    expect(getCustomUploadEndpoint()).toBe('')
    expect(setCustomUploadEndpoint('  https://oss.example.com/upload  ')).toBe(true)
    expect(getCustomUploadEndpoint()).toBe('https://oss.example.com/upload')
    expect(setCustomUploadEndpoint('   ')).toBe(true)
    expect(getCustomUploadEndpoint()).toBe('')
  })

  it('配置有效远端图床接口且返回 JSON url 时优先使用 CDN 地址', async () => {
    setCustomUploadEndpoint('https://oss.example.com/upload')
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: { url: 'https://cdn.example.com/banner.webp' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const file = new File(['svg'], 'icon.svg', { type: 'image/svg+xml' })
    const out = await resolveMediaUpload(file)
    expect(out).toBe('https://cdn.example.com/banner.webp')
  })

  it('远端接口报错或未配置时自动降级为本地 DataURL 内嵌', async () => {
    setCustomUploadEndpoint('https://oss.example.com/broken')
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network offline'))
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"></svg>'
    const file = new File([svg], 'dot.svg', { type: 'image/svg+xml' })
    const out = await resolveMediaUpload(file)
    expect(out.startsWith('data:image/svg+xml;base64,')).toBe(true)
  })

  it('非 http/https 地址不会发起远端请求，直接走本地 DataURL', async () => {
    setCustomUploadEndpoint('ftp://invalid.example.com/upload')
    const spy = vi.spyOn(globalThis, 'fetch')
    const file = new File(['gif89a'], 'anim.gif', { type: 'image/gif' })
    const out = await resolveMediaUpload(file)
    expect(spy).not.toHaveBeenCalled()
    expect(out.startsWith('data:image/gif;base64,')).toBe(true)
  })
})

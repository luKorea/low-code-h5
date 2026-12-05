import type { PageSettings } from '@/grapes/persistence/storage'

export type ShareableSnapshot = {
  t: string
  h: string
  c: string
  s?: PageSettings
}

/** 二维码容量上限（超过约 2000 字符会导致二维码过密难以识别或超出 Version 40 容量） */
export const QR_SAFE_HASH_LIMIT = 1900
/** 浏览器地址栏复制链接安全上限 */
export const LINK_SAFE_HASH_LIMIT = 32000

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

async function streamTransform(
  input: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  void writer.write(input as unknown as BufferSource)
  void writer.close()

  const reader = stream.readable.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) {
      chunks.push(value)
      total += value.byteLength
    }
  }
  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return merged
}

/**
 * 将页面 HTML/CSS/标题/配置经 Gzip 压缩为紧凑的 URL-safe 字符串（用于 `#snap=...` 纯前端跨设备预览）。
 */
export async function encodeShareSnapshot(payload: ShareableSnapshot): Promise<string | null> {
  try {
    const compact: ShareableSnapshot = {
      t: payload.t.trim() || 'H5 页面',
      h: payload.h.trim(),
      c: payload.c.trim(),
      ...(payload.s ? { s: payload.s } : {}),
    }
    const json = JSON.stringify(compact)
    const rawBytes = new TextEncoder().encode(json)
    if (typeof CompressionStream !== 'undefined') {
      const compressed = await streamTransform(rawBytes, new CompressionStream('gzip'))
      return `gz.${bytesToBase64Url(compressed)}`
    }
    return `raw.${bytesToBase64Url(rawBytes)}`
  } catch {
    return null
  }
}

/**
 * 从 URL Hash 中的 token 解码还原页面快照。
 */
export async function decodeShareSnapshot(token: string): Promise<ShareableSnapshot | null> {
  const trimmed = token.trim().replace(/^#?snap=/, '')
  if (!trimmed || trimmed.length > LINK_SAFE_HASH_LIMIT) return null
  try {
    let bytes: Uint8Array
    if (trimmed.startsWith('gz.')) {
      if (typeof DecompressionStream === 'undefined') return null
      const compressed = base64UrlToBytes(trimmed.slice(3))
      bytes = await streamTransform(compressed, new DecompressionStream('gzip'))
    } else if (trimmed.startsWith('raw.')) {
      bytes = base64UrlToBytes(trimmed.slice(4))
    } else {
      return null
    }
    const text = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(text) as Partial<ShareableSnapshot>
    if (!parsed || typeof parsed.h !== 'string') return null
    return {
      t: typeof parsed.t === 'string' && parsed.t ? parsed.t : 'H5 页面',
      h: parsed.h,
      c: typeof parsed.c === 'string' ? parsed.c : '',
      ...(parsed.s && typeof parsed.s === 'object' ? { s: parsed.s } : {}),
    }
  } catch {
    return null
  }
}

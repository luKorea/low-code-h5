import { fileToDataUrl } from '@/grapes/blocks/shared'
import { safeLocalSet } from './storage'

export const STORAGE_UPLOAD_ENDPOINT = 'lowcode-h5-upload-endpoint'

export function getCustomUploadEndpoint(): string {
  try {
    return (localStorage.getItem(STORAGE_UPLOAD_ENDPOINT) || '').trim()
  } catch {
    return ''
  }
}

export function setCustomUploadEndpoint(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) {
    try {
      localStorage.removeItem(STORAGE_UPLOAD_ENDPOINT)
      return true
    } catch {
      return false
    }
  }
  return safeLocalSet(STORAGE_UPLOAD_ENDPOINT, trimmed)
}

/**
 * 可插拔媒体上传适配器：
 * - 若配置了自定义图床/OSS 接口（POST multipart/form-data 返回 `{ url: "https://..." }`），优先走云端上传；
 * - 未配置或请求失败时，无缝回退到本地客户端 WebP 智能压缩 Base64，保持 100% 纯前端零依赖可用。
 */
export async function resolveMediaUpload(file: File): Promise<string> {
  const endpoint = getCustomUploadEndpoint()
  if (endpoint && /^https?:\/\//i.test(endpoint)) {
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(endpoint, { method: 'POST', body: fd })
      if (res.ok) {
        const data = (await res.json()) as { url?: unknown; data?: { url?: unknown } }
        const remoteUrl =
          typeof data?.url === 'string'
            ? data.url
            : typeof data?.data?.url === 'string'
              ? data.data.url
              : ''
        if (remoteUrl && /^https?:\/\//i.test(remoteUrl)) {
          return remoteUrl
        }
      }
    } catch {
      /* 远端不可达时自动降级本地 WebP 内嵌 */
    }
  }
  return fileToDataUrl(file)
}

/**
 * 将客户端压缩后的位图 DataURL 同步上传至 `/lowcode/api/upload` 静态目录：
 * - 服务端在线时返回 `/lowcode/uploads/<hash>.<ext>` 轻量地址，避免 HTML 内嵌超大 Base64；
 * - 纯静态环境或 SVG 矢量图时无缝原样返回 `dataUrl`。
 */
export async function uploadDataUrlToLowcodeServer(dataUrl: string): Promise<string> {
  if (!/^data:image\/(webp|png|jpeg|jpg|gif);base64,/i.test(dataUrl)) {
    return dataUrl
  }
  try {
    const res = await fetch('/lowcode/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    })
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; url?: string }
      if (json?.ok && typeof json.url === 'string' && json.url.startsWith('/')) {
        return json.url
      }
    }
  } catch {
    /* 纯静态环境自动回退 DataURL */
  }
  return dataUrl
}

/**
 * 轻量零外部依赖服务端引擎（统一挂载于 `/lowcode/` 前缀下）：
 *
 * 路由一览（同时兼容 Nginx 未剥离 `/lowcode` 与已剥离前缀两种反代模式）：
 *  - GET    /lowcode/api/health                -> 服务可用性探针
 *  - POST   /lowcode/api/pages                 -> 创建或更新短链页面快照（签发/校验 editToken）
 *  - GET    /lowcode/api/pages/:id             -> 读取页面源数据（供 PC 多视口审阅台 `/lowcode/preview?id=:id` 渲染）
 *  - GET    /lowcode/p/:id                     -> 真机扫码/正式外发纯净 HTML 直出（零框架开销、支持微信 OG 卡片抓取）
 *  - POST   /lowcode/api/pages/:id/submissions -> 真机访问者表单提交回流
 *  - GET    /lowcode/api/pages/:id/submissions -> 编辑器拉取线上真实提交线索
 *  - DELETE /lowcode/api/pages/:id/submissions -> 清空该页线上线索（校验 editToken）
 *  - POST   /lowcode/api/upload                -> 图片上传落盘（支持 JSON dataUrl 或 multipart/form-data）
 *  - GET    /lowcode/uploads/:filename         -> 静态图片直出（强缓存 immutable）
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'

const PAGE_ID_RE = /^[a-z0-9]{6,16}$/
const SAFE_UPLOAD_FILE_RE = /^[a-f0-9]{16,40}\.(webp|png|jpg|gif)$/
const MAX_JSON_BYTES = 16 * 1024 * 1024
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024
const MAX_SUBMISSIONS_PER_PAGE = 500
const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz'

const IMAGE_MIME_TO_EXT = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
}

const EXT_TO_MIME = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
}

function generateShortId(len = 8) {
  const bytes = crypto.randomBytes(len)
  let out = ''
  for (let i = 0; i < len; i++) {
    out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length]
  }
  return out
}

function generateEditToken() {
  return crypto.randomBytes(24).toString('hex')
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex')
}

function verifyTokenHash(token, expectedHash) {
  if (!token || !expectedHash) return false
  const actual = Buffer.from(hashToken(token), 'utf8')
  const expected = Buffer.from(String(expectedHash), 'utf8')
  if (actual.length !== expected.length) return false
  return crypto.timingSafeEqual(actual, expected)
}

async function atomicWriteFile(filePath, content) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
  await fsp.writeFile(tmpPath, content)
  await fsp.rename(tmpPath, filePath)
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

function sendHtml(res, status, html) {
  res.statusCode = status
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-cache')
  res.end(html)
}

function readRawBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size <= maxBytes) {
        chunks.push(chunk)
      }
    })
    req.on('end', () => {
      if (size > maxBytes) {
        const err = new Error('payload_too_large')
        err.statusCode = 413
        reject(err)
        return
      }
      resolve(Buffer.concat(chunks))
    })
    req.on('error', reject)
  })
}

async function readJsonBody(req, maxBytes = MAX_JSON_BYTES) {
  const buf = await readRawBody(req, maxBytes)
  if (!buf.length) return {}
  return JSON.parse(buf.toString('utf8'))
}

function detectRasterMimeFromMagic(buf) {
  if (!buf || buf.length < 12) return ''
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png'
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg'
  }
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return 'image/gif'
  }
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp'
  }
  return ''
}

function extractFirstMultipartFile(rawBuf, contentTypeHeader) {
  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentTypeHeader || '')
  if (!match) return null
  const boundary = `--${match[1] || match[2]}`
  const boundaryBuf = Buffer.from(boundary, 'utf8')
  const firstIdx = rawBuf.indexOf(boundaryBuf)
  if (firstIdx < 0) return null
  const headerStart = firstIdx + boundaryBuf.length + 2
  const headerSep = Buffer.from('\r\n\r\n', 'utf8')
  const headerEnd = rawBuf.indexOf(headerSep, headerStart)
  if (headerEnd < 0) return null
  const bodyStart = headerEnd + 4
  const nextBoundary = Buffer.from(`\r\n${boundary}`, 'utf8')
  const bodyEnd = rawBuf.indexOf(nextBoundary, bodyStart)
  if (bodyEnd < 0) return null
  return rawBuf.subarray(bodyStart, bodyEnd)
}

function renderNotFoundHtml(id, basePrefix) {
  const safeId = String(id || '').replace(/[^a-z0-9_-]/gi, '')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>页面不存在或已下线</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif; background: #f8fafc; color: #0f172a; padding: 24px; box-sizing: border-box; }
  .card { max-width: 380px; width: 100%; background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px 24px; text-align: center; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); }
  .code { display: inline-block; padding: 3px 10px; border-radius: 999px; background: #eff6ff; color: #2563eb; font-size: 12px; font-weight: 700; margin-bottom: 12px; }
  h1 { margin: 0 0 8px; font-size: 18px; }
  p { margin: 0 0 20px; font-size: 13.5px; color: #64748b; line-height: 1.6; }
  a { display: inline-block; padding: 10px 22px; border-radius: 999px; background: #165dff; color: #fff; text-decoration: none; font-size: 14px; font-weight: 600; }
</style>
</head>
<body>
  <div class="card">
    <span class="code">404 · ID ${safeId || 'UNKNOWN'}</span>
    <h1>未找到该预览或活动页面</h1>
    <p>该短链对应的页面尚未发布、链接输入有误，或已被创建者清理。</p>
    <a href="${basePrefix}/">返回低代码工作台</a>
  </div>
</body>
</html>`
}

function normalizeSubmissionPayload(raw, fallbackPageTitle) {
  if (!raw || typeof raw !== 'object') return null
  const dataObj = raw.data && typeof raw.data === 'object' ? raw.data : {}
  const cleanData = {}
  const entries = Object.entries(dataObj).slice(0, 60)
  for (const [k, v] of entries) {
    const key = String(k || '').trim().slice(0, 80)
    if (!key) continue
    cleanData[key] = String(v ?? '').slice(0, 4000)
  }
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const fallbackTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  return {
    id:
      typeof raw.id === 'string' && /^sub_[a-z0-9_]{4,40}$/i.test(raw.id)
        ? raw.id
        : `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    formTitle: String(raw.formTitle || '活动报名表单').trim().slice(0, 120),
    pageTitle: String(raw.pageTitle || fallbackPageTitle || 'H5 页面').trim().slice(0, 120),
    submittedAt:
      typeof raw.submittedAt === 'string' && raw.submittedAt.trim()
        ? raw.submittedAt.trim().slice(0, 40)
        : fallbackTime,
    data: cleanData,
  }
}

export function createLowcodeApiHandler(options = {}) {
  const basePrefix = (options.basePrefix || '/lowcode').replace(/\/$/, '')
  const dataDir = path.resolve(options.dataDir || path.join(process.cwd(), 'data'))
  const pagesDir = path.join(dataDir, 'pages')
  const submissionsDir = path.join(dataDir, 'submissions')
  const uploadsDir = path.join(dataDir, 'uploads')
  let latestBridgeSnapshot = null

  fs.mkdirSync(pagesDir, { recursive: true })
  fs.mkdirSync(submissionsDir, { recursive: true })
  fs.mkdirSync(uploadsDir, { recursive: true })

  function stripPrefix(pathname) {
    if (pathname === basePrefix) return '/'
    if (pathname.startsWith(`${basePrefix}/`)) {
      return pathname.slice(basePrefix.length)
    }
    return pathname
  }

  return async function handleLowcodeRequest(req, res) {
    const method = (req.method || 'GET').toUpperCase()
    const parsedUrl = new URL(req.url || '/', 'http://localhost')
    const subPath = stripPrefix(parsedUrl.pathname)

    // CORS 预检放行（方便前后端分离调试或子域名调用）
    if (
      method === 'OPTIONS' &&
      (subPath.startsWith('/api/') || subPath.startsWith('/p/') || subPath.startsWith('/uploads/'))
    ) {
      res.statusCode = 204
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Edit-Token')
      res.end()
      return true
    }

    // 1. 健康探针：GET /lowcode/api/health
    if (method === 'GET' && subPath === '/api/health') {
      sendJson(res, 200, { ok: true, mode: 'server', basePrefix })
      return true
    }

    // 1.5 兼容内存实时同步桥接：GET/POST /lowcode/__lowcode_bridge
    if (subPath === '/__lowcode_bridge') {
      if (method === 'GET') {
        res.statusCode = 200
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(latestBridgeSnapshot || '{}')
        return true
      }
      if (method === 'POST') {
        try {
          const parsed = await readJsonBody(req)
          if (parsed && typeof parsed.html === 'string') {
            latestBridgeSnapshot = JSON.stringify(parsed)
          }
          sendJson(res, 200, { ok: true })
        } catch (err) {
          sendJson(res, err.statusCode || 400, { ok: false })
        }
        return true
      }
      sendJson(res, 405, { ok: false })
      return true
    }

    // 2. 发布/更新短链页面：POST /lowcode/api/pages
    if (method === 'POST' && subPath === '/api/pages') {
      try {
        const body = await readJsonBody(req)
        const html = typeof body.html === 'string' ? body.html : ''
        const css = typeof body.css === 'string' ? body.css : ''
        const fullHtml = typeof body.fullHtml === 'string' ? body.fullHtml : ''
        const title = String(body.title || 'H5 页面').trim().slice(0, 120) || 'H5 页面'
        const settings = body.settings && typeof body.settings === 'object' ? body.settings : {}
        const mode = body.mode === 'new' ? 'new' : 'update'

        if (!fullHtml.trim() && !html.trim()) {
          sendJson(res, 400, { ok: false, error: 'empty_page_content' })
          return true
        }

        let targetId = ''
        let editToken = ''
        let editTokenHash = ''
        let createdAt = new Date().toISOString()

        const requestedId = typeof body.id === 'string' ? body.id.trim().toLowerCase() : ''
        const requestedToken = typeof body.editToken === 'string' ? body.editToken.trim() : ''

        if (mode === 'update' && PAGE_ID_RE.test(requestedId) && requestedToken) {
          const existingMetaPath = path.join(pagesDir, `${requestedId}.json`)
          try {
            const existingRaw = await fsp.readFile(existingMetaPath, 'utf8')
            const existing = JSON.parse(existingRaw)
            if (verifyTokenHash(requestedToken, existing.editTokenHash)) {
              targetId = requestedId
              editToken = requestedToken
              editTokenHash = existing.editTokenHash
              createdAt = existing.createdAt || createdAt
            }
          } catch {
            /* 不存在或损坏时自动签发新 ID，避免报错阻断发布 */
          }
        }

        if (!targetId) {
          for (let attempt = 0; attempt < 8; attempt++) {
            const candidate = generateShortId(8)
            if (!fs.existsSync(path.join(pagesDir, `${candidate}.json`))) {
              targetId = candidate
              break
            }
          }
          if (!targetId) targetId = generateShortId(10)
          editToken = generateEditToken()
          editTokenHash = hashToken(editToken)
        }

        const updatedAt = new Date().toISOString()
        // 在 body 上补充或覆写 data-lowcode-page-id，确保真机打开 /lowcode/p/:id 时表单自动回流到该 ID
        const stampedFullHtml = /data-lowcode-page-id="[^"]*"/i.test(fullHtml)
          ? fullHtml.replace(
              /data-lowcode-page-id="[^"]*"/i,
              `data-lowcode-page-id="${targetId}"`,
            )
          : fullHtml.replace(
              /<body(\s|>)/i,
              `<body data-lowcode-page-id="${targetId}"$1`,
            )

        const metaRecord = {
          id: targetId,
          title,
          html,
          css,
          settings,
          editTokenHash,
          createdAt,
          updatedAt,
        }

        await Promise.all([
          atomicWriteFile(
            path.join(pagesDir, `${targetId}.json`),
            JSON.stringify(metaRecord),
          ),
          atomicWriteFile(path.join(pagesDir, `${targetId}.html`), stampedFullHtml || html),
        ])

        sendJson(res, 200, {
          ok: true,
          id: targetId,
          editToken,
          shortPath: `${basePrefix}/p/${targetId}`,
          previewPath: `${basePrefix}/preview?id=${targetId}`,
          updatedAt,
        })
      } catch (err) {
        sendJson(res, err.statusCode || 400, {
          ok: false,
          error: err.message || 'invalid_request',
        })
      }
      return true
    }

    // 3. 读取页面 JSON（供 PC 多视口审阅台 `/lowcode/preview?id=:id` 使用）
    const pageApiMatch = /^\/api\/pages\/([a-z0-9]{6,16})$/i.exec(subPath)
    if (method === 'GET' && pageApiMatch) {
      const id = pageApiMatch[1].toLowerCase()
      try {
        const raw = await fsp.readFile(path.join(pagesDir, `${id}.json`), 'utf8')
        const parsed = JSON.parse(raw)
        sendJson(res, 200, {
          ok: true,
          id: parsed.id,
          title: parsed.title,
          html: parsed.html,
          css: parsed.css,
          settings: parsed.settings || {},
          updatedAt: parsed.updatedAt,
        })
      } catch {
        sendJson(res, 404, { ok: false, error: 'page_not_found' })
      }
      return true
    }

    // 4. 真机扫码/外发短链直出纯净 HTML：GET /lowcode/p/:id
    const shortPageMatch = /^\/p\/([a-z0-9]{6,16})\/?$/i.exec(subPath)
    if (method === 'GET' && shortPageMatch) {
      const id = shortPageMatch[1].toLowerCase()
      try {
        const htmlContent = await fsp.readFile(path.join(pagesDir, `${id}.html`), 'utf8')
        sendHtml(res, 200, htmlContent)
      } catch {
        sendHtml(res, 404, renderNotFoundHtml(id, basePrefix))
      }
      return true
    }

    // 5. 页面真机表单线索回流读写：/lowcode/api/pages/:id/submissions
    const subMatch = /^\/api\/pages\/([a-z0-9]{6,16})\/submissions$/i.exec(subPath)
    if (subMatch) {
      const id = subMatch[1].toLowerCase()
      const subFile = path.join(submissionsDir, `${id}.json`)

      if (method === 'GET') {
        try {
          const raw = await fsp.readFile(subFile, 'utf8')
          const list = JSON.parse(raw)
          sendJson(res, 200, { ok: true, submissions: Array.isArray(list) ? list : [] })
        } catch {
          sendJson(res, 200, { ok: true, submissions: [] })
        }
        return true
      }

      if (method === 'POST') {
        try {
          res.setHeader('Access-Control-Allow-Origin', '*')
          const metaPath = path.join(pagesDir, `${id}.json`)
          if (!fs.existsSync(metaPath)) {
            sendJson(res, 404, { ok: false, error: 'page_not_found' })
            return true
          }
          const body = await readJsonBody(req, 256 * 1024)
          const record = normalizeSubmissionPayload(body)
          if (!record) {
            sendJson(res, 400, { ok: false, error: 'invalid_submission' })
            return true
          }
          let list = []
          try {
            const prev = JSON.parse(await fsp.readFile(subFile, 'utf8'))
            if (Array.isArray(prev)) list = prev
          } catch {
            /* 首次写入 */
          }
          const deduped = [record, ...list.filter((item) => item?.id !== record.id)].slice(
            0,
            MAX_SUBMISSIONS_PER_PAGE,
          )
          await atomicWriteFile(subFile, JSON.stringify(deduped))
          sendJson(res, 200, { ok: true, id: record.id })
        } catch (err) {
          sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'bad_request' })
        }
        return true
      }

      if (method === 'DELETE') {
        const token =
          req.headers['x-edit-token'] || parsedUrl.searchParams.get('editToken') || ''
        try {
          const meta = JSON.parse(await fsp.readFile(path.join(pagesDir, `${id}.json`), 'utf8'))
          if (!verifyTokenHash(String(token), meta.editTokenHash)) {
            sendJson(res, 403, { ok: false, error: 'forbidden' })
            return true
          }
          await fsp.rm(subFile, { force: true })
          sendJson(res, 200, { ok: true })
        } catch {
          sendJson(res, 404, { ok: false, error: 'page_not_found' })
        }
        return true
      }
    }

    // 6. 图片上传落盘：POST /lowcode/api/upload
    if (method === 'POST' && subPath === '/api/upload') {
      try {
        const ct = String(req.headers['content-type'] || '')
        let imgBuf = null
        let mime = ''

        if (ct.includes('multipart/form-data')) {
          const rawBuf = await readRawBody(req, MAX_UPLOAD_BYTES)
          imgBuf = extractFirstMultipartFile(rawBuf, ct)
          mime = detectRasterMimeFromMagic(imgBuf)
        } else {
          const body = await readJsonBody(req, MAX_UPLOAD_BYTES)
          const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl.trim() : ''
          const m = /^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i.exec(dataUrl)
          if (m) {
            imgBuf = Buffer.from(m[2], 'base64')
            mime = detectRasterMimeFromMagic(imgBuf) || m[1].toLowerCase()
          }
        }

        const ext = IMAGE_MIME_TO_EXT[mime]
        if (!imgBuf || !imgBuf.length || !ext) {
          sendJson(res, 400, { ok: false, error: 'unsupported_image_format' })
          return true
        }

        const hash = crypto.createHash('sha256').update(imgBuf).digest('hex').slice(0, 20)
        const filename = `${hash}.${ext}`
        const targetFile = path.join(uploadsDir, filename)
        if (!fs.existsSync(targetFile)) {
          await atomicWriteFile(targetFile, imgBuf)
        }
        sendJson(res, 200, {
          ok: true,
          url: `${basePrefix}/uploads/${filename}`,
        })
      } catch (err) {
        sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'upload_failed' })
      }
      return true
    }

    // 7. 已上传图片静态读取：GET /lowcode/uploads/:filename
    const uploadMatch = /^\/uploads\/([a-f0-9]{16,40}\.(?:webp|png|jpg|gif))$/i.exec(subPath)
    if (method === 'GET' && uploadMatch) {
      const filename = uploadMatch[1].toLowerCase()
      if (!SAFE_UPLOAD_FILE_RE.test(filename)) {
        res.statusCode = 400
        res.end('Bad Request')
        return true
      }
      const filePath = path.join(uploadsDir, filename)
      try {
        const stat = await fsp.stat(filePath)
        if (!stat.isFile()) throw new Error('not_file')
        const ext = path.extname(filename).toLowerCase()
        res.statusCode = 200
        res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream')
        res.setHeader('Content-Length', String(stat.size))
        res.setHeader('X-Content-Type-Options', 'nosniff')
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        fs.createReadStream(filePath).pipe(res)
      } catch {
        res.statusCode = 404
        res.end('Not Found')
      }
      return true
    }

    return false
  }
}

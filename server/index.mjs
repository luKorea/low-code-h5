/**
 * 生产环境一体化轻量服务端（零外部运行时依赖）：
 *
 * 统一在 `/lowcode/` 前缀下承载：
 *  1. 搭建工作台静态资源与 SPA 路由 (`/lowcode/`, `/lowcode/preview?id=...`)
 *  2. 真机扫码/客户外发纯净短链直出 (`/lowcode/p/:id`)
 *  3. 页面发布/更新、图片上传与表单线索回流 API (`/lowcode/api/*`, `/lowcode/uploads/*`)
 *
 * 启动方式：
 *   pnpm build
 *   PORT=3000 DATA_DIR=./data pnpm start
 */
/* oxlint-disable no-console -- 生产服务启动日志输出 */
import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createLowcodeApiHandler } from './lowcodeApi.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '0.0.0.0'
const BASE_PREFIX = (process.env.BASE_PREFIX || '/lowcode').replace(/\/$/, '')
const DIST_DIR = path.resolve(process.env.DIST_DIR || path.join(ROOT_DIR, 'dist'))
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'))

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}

const handleApi = createLowcodeApiHandler({
  basePrefix: BASE_PREFIX,
  dataDir: DATA_DIR,
})

async function serveStaticOrSpa(req, res) {
  const method = (req.method || 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405
    res.end('Method Not Allowed')
    return
  }

  const parsedUrl = new URL(req.url || '/', 'http://localhost')
  const pathname = parsedUrl.pathname

  // 根路径 `/` 自动跳转到 `/lowcode/`
  if (pathname === '/' || pathname === BASE_PREFIX) {
    res.statusCode = 302
    res.setHeader('Location', `${BASE_PREFIX}/${parsedUrl.search}`)
    res.end()
    return
  }

  if (!pathname.startsWith(`${BASE_PREFIX}/`)) {
    res.statusCode = 404
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end(`Not Found. Studio is mounted at ${BASE_PREFIX}/`)
    return
  }

  const relPath = decodeURIComponent(pathname.slice(BASE_PREFIX.length + 1))
  const candidate = path.resolve(DIST_DIR, relPath || 'index.html')

  // 防目录穿越（严格校验路径边界，防止访问同前缀兄弟目录如 lowcode-data）
  if (candidate !== DIST_DIR && !candidate.startsWith(`${DIST_DIR}${path.sep}`)) {
    res.statusCode = 403
    res.end('Forbidden')
    return
  }

  let targetFile = candidate
  try {
    const stat = await fsp.stat(targetFile)
    if (stat.isDirectory()) {
      targetFile = path.join(targetFile, 'index.html')
      await fsp.access(targetFile)
    }
  } catch {
    // 若请求带有静态资源扩展名（如 .js/.css/.png）但不存在，返回 404；否则按 SPA History 回退到 index.html
    if (path.extname(relPath)) {
      res.statusCode = 404
      res.end('Asset Not Found')
      return
    }
    targetFile = path.join(DIST_DIR, 'index.html')
  }

  try {
    const stat = await fsp.stat(targetFile)
    const ext = path.extname(targetFile).toLowerCase()
    const isImmutableAsset = relPath.startsWith('assets/') && ext !== '.html'
    res.statusCode = 200
    res.setHeader('Content-Type', STATIC_MIME[ext] || 'application/octet-stream')
    res.setHeader('Content-Length', String(stat.size))
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Cache-Control',
      isImmutableAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    )
    if (method === 'HEAD') {
      res.end()
      return
    }
    fs.createReadStream(targetFile).pipe(res)
  } catch {
    res.statusCode = 503
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('dist/ build artifacts not found. Run `pnpm build` first.')
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const handled = await handleApi(req, res)
    if (handled) return
    await serveStaticOrSpa(req, res)
  } catch (err) {
    console.error('[lowcode-server] unhandled error:', err)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end('{"ok":false,"error":"internal_server_error"}')
    }
  }
})

server.listen(PORT, HOST, () => {
  console.log(`[lowcode-server] Ready at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}${BASE_PREFIX}/`)
  console.log(`[lowcode-server] Short-link pages served at ${BASE_PREFIX}/p/:id (data dir: ${DATA_DIR})`)
})

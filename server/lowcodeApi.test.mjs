import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs/promises'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { createLowcodeApiHandler } from './lowcodeApi.mjs'

describe('lowcodeApi lightweight server under /lowcode/', () => {
  let tmpDir = ''
  /** @type {import('node:http').Server | null} */
  let server = null
  let baseUrl = ''

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lowcode-api-test-'))
    const handler = createLowcodeApiHandler({
      basePrefix: '/lowcode',
      dataDir: tmpDir,
    })
    server = http.createServer((req, res) => {
      void handler(req, res).then((handled) => {
        if (!handled) {
          res.statusCode = 404
          res.end('Unhandled')
        }
      })
    })
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve)
    })
    const addr = server.address()
    const port = typeof addr === 'object' && addr ? addr.port : 0
    baseUrl = `http://127.0.0.1:${port}`
  })

  afterEach(async () => {
    if (server) {
      server.closeAllConnections?.()
      await new Promise((resolve) => server.close(resolve))
      server = null
    }
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true })
    }
  })

  it('responds to /lowcode/api/health and stripped /api/health', async () => {
    const res1 = await fetch(`${baseUrl}/lowcode/api/health`)
    expect(res1.status).toBe(200)
    expect(await res1.json()).toEqual({ ok: true, mode: 'server', basePrefix: '/lowcode' })

    const res2 = await fetch(`${baseUrl}/api/health`)
    expect(res2.status).toBe(200)
    expect((await res2.json()).ok).toBe(true)
  })

  it('publishes short-link pages, updates with matching editToken, and serves pure HTML on /lowcode/p/:id', async () => {
    const createRes = await fetch(`${baseUrl}/lowcode/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '春季焕新活动',
        html: '<main class="h5-page"><h1>春季大促</h1></main>',
        css: '.h5-page { color: #165dff; }',
        settings: { title: '春季焕新活动', bgColor: '#ffffff' },
        fullHtml: '<!doctype html><html><body><main class="h5-page"><h1>春季大促</h1></main></body></html>',
      }),
    })
    expect(createRes.status).toBe(200)
    const created = await createRes.json()
    expect(created.ok).toBe(true)
    expect(created.id).toMatch(/^[a-z0-9]{8}$/)
    expect(created.editToken).toHaveLength(48)
    expect(created.shortPath).toBe(`/lowcode/p/${created.id}`)
    expect(created.previewPath).toBe(`/lowcode/preview?id=${created.id}`)

    // Direct mobile short link serves standalone HTML stamped with data-lowcode-page-id
    const htmlRes = await fetch(`${baseUrl}/lowcode/p/${created.id}`)
    expect(htmlRes.status).toBe(200)
    expect(htmlRes.headers.get('content-type')).toContain('text/html')
    const htmlText = await htmlRes.text()
    expect(htmlText).toContain(`data-lowcode-page-id="${created.id}"`)
    expect(htmlText).toContain('春季大促')

    // JSON metadata strips editTokenHash
    const metaRes = await fetch(`${baseUrl}/lowcode/api/pages/${created.id}`)
    expect(metaRes.status).toBe(200)
    const meta = await metaRes.json()
    expect(meta.id).toBe(created.id)
    expect(meta.title).toBe('春季焕新活动')
    expect(meta.editTokenHash).toBeUndefined()

    // Updating with matching editToken reuses the same ID
    const updateRes = await fetch(`${baseUrl}/lowcode/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: created.id,
        editToken: created.editToken,
        title: '春季焕新活动 v2',
        html: '<main class="h5-page"><h1>限时加码</h1></main>',
        css: '.h5-page { color: #00b42a; }',
        fullHtml: '<!doctype html><html><body><main class="h5-page"><h1>限时加码</h1></main></body></html>',
      }),
    })
    const updated = await updateRes.json()
    expect(updated.id).toBe(created.id)
    expect(await (await fetch(`${baseUrl}/lowcode/p/${created.id}`)).text()).toContain('限时加码')

    // Updating with wrong editToken or mode='new' mints a fresh short ID instead of overwriting
    const wrongTokenRes = await fetch(`${baseUrl}/lowcode/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: created.id,
        editToken: 'wrong-token',
        title: '他人另存副本',
        html: '<main>副本</main>',
        fullHtml: '<!doctype html><html><body><main>副本</main></body></html>',
      }),
    })
    const forked = await wrongTokenRes.json()
    expect(forked.ok).toBe(true)
    expect(forked.id).not.toBe(created.id)
    // Original page remains intact
    expect(await (await fetch(`${baseUrl}/lowcode/p/${created.id}`)).text()).toContain('限时加码')

    // Unknown ID returns styled 404 HTML
    const missingRes = await fetch(`${baseUrl}/lowcode/p/zzzz9999`)
    expect(missingRes.status).toBe(404)
    expect(await missingRes.text()).toContain('未找到该预览或活动页面')
  })

  it('collects and clears form submissions per page ID with editToken protection', async () => {
    const { id, editToken } = await (
      await fetch(`${baseUrl}/lowcode/api/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: '峰会报名',
          html: '<form></form>',
          fullHtml: '<!doctype html><html><body><form></form></body></html>',
        }),
      })
    ).json()

    const postSub = await fetch(`${baseUrl}/lowcode/api/pages/${id}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'sub_test_001',
        formTitle: '参会报名',
        pageTitle: '峰会报名',
        data: { 姓名: '林工', 手机: '13800138000' },
      }),
    })
    expect(postSub.status).toBe(200)

    const listRes = await fetch(`${baseUrl}/lowcode/api/pages/${id}/submissions`)
    const listJson = await listRes.json()
    expect(listJson.submissions).toHaveLength(1)
    expect(listJson.submissions[0].data).toEqual({ 姓名: '林工', 手机: '13800138000' })

    // Forbidden without valid token
    const badDel = await fetch(`${baseUrl}/lowcode/api/pages/${id}/submissions`, {
      method: 'DELETE',
      headers: { 'X-Edit-Token': 'bad' },
    })
    expect(badDel.status).toBe(403)

    // Allowed with valid editToken
    const okDel = await fetch(`${baseUrl}/lowcode/api/pages/${id}/submissions`, {
      method: 'DELETE',
      headers: { 'X-Edit-Token': editToken },
    })
    expect(okDel.status).toBe(200)
    const afterDel = await (await fetch(`${baseUrl}/lowcode/api/pages/${id}/submissions`)).json()
    expect(afterDel.submissions).toEqual([])
  })

  it('uploads raster images via dataUrl and serves them from /lowcode/uploads/:filename', async () => {
    // 1x1 transparent PNG
    const pngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    const upRes = await fetch(`${baseUrl}/lowcode/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: `data:image/png;base64,${pngBase64}` }),
    })
    expect(upRes.status).toBe(200)
    const upJson = await upRes.json()
    expect(upJson.ok).toBe(true)
    expect(upJson.url).toMatch(/^\/lowcode\/uploads\/[a-f0-9]{20}\.png$/)

    const getImg = await fetch(`${baseUrl}${upJson.url}`)
    expect(getImg.status).toBe(200)
    expect(getImg.headers.get('content-type')).toBe('image/png')
    const bytes = new Uint8Array(await getImg.arrayBuffer())
    expect(bytes[0]).toBe(0x89)
    expect(bytes[1]).toBe(0x50)
  })
})

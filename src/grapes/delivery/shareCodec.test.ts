import { describe, expect, it } from 'vitest'
import {
  QR_SAFE_HASH_LIMIT,
  decodeShareSnapshot,
  encodeShareSnapshot,
} from './shareCodec'

describe('shareCodec', () => {
  it('压缩并无损还原页面快照（含中文与页面配置）', async () => {
    const source = {
      t: '数据大屏驾驶舱',
      h: '<section class="h5-page"><div class="kpi">实时 GMV ¥1,280,500</div></section>',
      c: '.h5-page { background: #0b1120; color: #f8fafc; }',
      s: { title: '数据大屏驾驶舱', bgColor: '#0b1120' },
    }
    const encoded = await encodeShareSnapshot(source)
    expect(encoded).toBeTruthy()
    expect(encoded!.length).toBeLessThan(QR_SAFE_HASH_LIMIT)

    const decoded = await decodeShareSnapshot(`#snap=${encoded}`)
    expect(decoded).toEqual(source)
  })

  it('非法或损坏的分享串安全返回 null 不抛错', async () => {
    expect(await decodeShareSnapshot('')).toBeNull()
    expect(await decodeShareSnapshot('gz.!!!not-valid-base64!!!')).toBeNull()
    expect(await decodeShareSnapshot('unknown.abcdef')).toBeNull()
  })

  it('支持解析 raw. 前缀的无压缩 Base64URL 降级快照', async () => {
    const payload = JSON.stringify({ t: '极简页', h: '<div>Hello</div>', c: '' })
    const b64 = Buffer.from(payload, 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
    const out = await decodeShareSnapshot(`#snap=raw.${b64}`)
    expect(out?.t).toBe('极简页')
    expect(out?.h).toBe('<div>Hello</div>')
  })
})

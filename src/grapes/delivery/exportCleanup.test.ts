import { describe, expect, it } from 'vitest'
import { cleanExportHtml } from './exportCleanup'

describe('cleanExportHtml', () => {
  it('去掉 data-gjs-* 属性（含带值形式）', () => {
    expect(
      cleanExportHtml(
        '<div data-gjs-type="h5-btn" data-gjs-highlightable="true" class="h5-btn">x</div>',
      ),
    ).toBe('<div class="h5-btn">x</div>')
  })

  it('去掉 draggable 属性', () => {
    expect(cleanExportHtml('<a id="irrbf" draggable="true" href="#nav">首页</a>')).toBe(
      '<a id="irrbf" href="#nav">首页</a>',
    )
  })

  it('保留组件 id（脚本锚点，删除会导致交互失效）', () => {
    const out = cleanExportHtml('<form id="irrbf" class="h5-form"><p class="h5-form__done">x</p></form>')
    expect(out).toContain('id="irrbf"')
    expect(out).toContain('class="h5-form__done"')
  })

  it('去掉内部标记属性 data-img-target（编辑器元数据不外泄）', () => {
    expect(
      cleanExportHtml(
        '<div data-img-target="bg" class="h5-banner">x</div>',
      ),
    ).toBe('<div class="h5-banner">x</div>')
  })

  it('嵌套结构逐层清理', () => {
    const input = [
      '<section class="h5-page">',
      '  <div data-gjs-type="h5-carousel" id="ic6k" draggable="true">',
      '    <div data-gjs-highlightable="true" class="h5-carousel__slide">Banner</div>',
      '  </div>',
      '</section>',
    ].join('\n')
    const out = cleanExportHtml(input)
    expect(out).not.toContain('data-gjs-')
    expect(out).not.toContain('draggable')
    expect(out).toContain('id="ic6k"')
    expect(out).toContain('class="h5-carousel__slide"')
  })

  it('没有痕迹时原样返回（去除首尾空白）', () => {
    expect(cleanExportHtml('  <div class="a">x</div>  ')).toBe('<div class="a">x</div>')
  })

  it('净化内联事件属性与混淆型 javascript:/vbscript:/data:text/html 协议链接', () => {
    const dirty =
      '<a href="java&#10;script:alert(1)" onclick="evil()">点我</a><a href="vbscript:msgbox(1)">vb</a><img src="x" onerror="alert(2)">'
    const out = cleanExportHtml(dirty)
    expect(out).not.toContain('onclick')
    expect(out).not.toContain('onerror')
    expect(out).not.toContain('javascript')
    expect(out).not.toContain('vbscript')
    expect(out).toContain('href="#"')
  })

  it('移除外部 src 脚本但保留 Grapes 组件内联脚本', () => {
    const html =
      '<div id="c1"></div><script src="https://evil.example/x.js"></script><script>(function(){})()</script>'
    const out = cleanExportHtml(html)
    expect(out).not.toContain('evil.example')
    expect(out).toContain('<script>(function(){})()</script>')
  })

  it('AST 白名单移除 iframe/object/embed/base 等高危嵌入标签', () => {
    const html =
      '<div class="safe">ok<iframe src="https://evil.example"></iframe><object data="x.swf"></object><embed src="y.swf"><base href="https://evil.example/"></div>'
    const out = cleanExportHtml(html)
    expect(out).toContain('<div class="safe">ok</div>')
    expect(out).not.toContain('<iframe')
    expect(out).not.toContain('<object')
    expect(out).not.toContain('<embed')
    expect(out).not.toContain('<base')
  })

  it('拦截 formaction 与 data:text/html 负载但保留合法的 data:image/* 图片', () => {
    const html =
      '<form><button formaction="javascript:alert(1)">提交</button></form><a href="data:text/html,<script>alert(1)</script>">bad</a><img src="data:image/webp;base64,UklGRg==" alt="ok">'
    const out = cleanExportHtml(html)
    expect(out).not.toContain('javascript:')
    expect(out).not.toContain('data:text/html')
    expect(out).toContain('src="data:image/webp;base64,UklGRg=="')
  })
})

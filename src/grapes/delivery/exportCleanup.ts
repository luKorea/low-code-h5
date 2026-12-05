/**
 * 导出/预览 HTML 净化器（DOMParser AST 白名单遍历 + 纯文本环境确定性兜底）：
 * 1. 剥离 GrapesJS 编辑器痕迹（data-gjs-*、data-img-target、draggable="true"）
 * 2. 移除危险标签（带外部 src 的 <script>、<iframe>、<object>、<embed>）
 * 3. 移除全部 on* 内联事件处理器，净化 href/src/action/formaction/xlink:href 中的危险协议
 *
 * 注意：保留组件自动 id 与合法内联组件交互 <script>（轮播、倒计时、折叠、表单校验依赖）。
 */

const DANGEROUS_PROTOCOL_RE =
  /^(?:[\s]|&#x?[0-9a-f]+;)*(?:(?:javascript|vbscript)\s*:|data\s*:\s*text\/html\b)/i
const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href'])
const FORBIDDEN_TAGS = new Set(['iframe', 'object', 'embed', 'applet', 'base'])

function sanitizeViaRegex(html: string): string {
  return html
    .replace(/\s+data-gjs-[a-zA-Z0-9-]+(="[^"]*")?/g, '')
    .replace(/\s+data-img-target(="[^"]*")?/g, '')
    .replace(/\s+draggable="true"/g, '')
    .replace(/\s+on[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /(\s+(?:href|src|action|formaction|xlink:href)\s*=\s*["'])(?:\s|&#x?[0-9a-f]+;)*(?:(?:javascript|vbscript)\s*:|data\s*:\s*text\/html\b)[^"']*(["'])/gi,
      '$1#$2',
    )
    .replace(/<script\b[^>]*\bsrc\s*=\s*[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<(iframe|object|embed|applet|base)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|applet|base)\b[^>]*\/?>/gi, '')
    .trim()
}

export function cleanExportHtml(html: string): string {
  const preCleaned = sanitizeViaRegex(html)
  if (typeof DOMParser === 'undefined') {
    return preCleaned
  }

  try {
    const parser = new DOMParser()
    const doc = parser.parseFromString(`<body>${preCleaned}</body>`, 'text/html')
    const toRemove: Element[] = []

    const walk = (root: ParentNode) => {
      for (const el of Array.from(root.children)) {
        const tag = el.tagName.toLowerCase()
        if (FORBIDDEN_TAGS.has(tag)) {
          toRemove.push(el)
          continue
        }
        if (tag === 'script' && el.hasAttribute('src')) {
          toRemove.push(el)
          continue
        }

        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase()
          if (
            name.startsWith('data-gjs-') ||
            name === 'data-img-target' ||
            (name === 'draggable' && attr.value === 'true') ||
            name.startsWith('on')
          ) {
            el.removeAttribute(attr.name)
            continue
          }
          if (URL_ATTRS.has(name) && DANGEROUS_PROTOCOL_RE.test(attr.value)) {
            el.setAttribute(attr.name, '#')
          }
        }
        walk(el)
      }
    }

    walk(doc.body)
    toRemove.forEach((el) => el.remove())
    return doc.body.innerHTML.trim()
  } catch {
    return preCleaned
  }
}

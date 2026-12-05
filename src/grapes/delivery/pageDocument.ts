import { cleanExportHtml } from './exportCleanup'
import { RUNTIME_ACTIONS_CSS, runtimeActionsScript } from './runtimeActions'
import { FRAME_CHROME_CSS } from '@/grapes/templates/sampleContent'
import { escapeHtml, loadPageSettings, neutralizeStyleBreakout } from '@/grapes/persistence/storage'

export const EXPORT_HEAVY_CHARS = 1_500_000

export type PageDocumentSource = {
  html: string
  css: string
  title: string
}

export type PageDocumentOptions = {
  parentOrigin?: string
  includeFrameChrome?: boolean
  serverPageId?: string
}

/** 只接受绝对 http(s)。相对地址和 javascript: 在 srcdoc 里都会指错地方。 */
export function httpEndpoint(value: string | undefined): string {
  const text = (value ?? '').trim()
  if (!text) return ''
  try {
    const url = new URL(text)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return url.href
  } catch {
    return ''
  }
}

export function isHeavyExport(html: string): boolean {
  return html.length >= EXPORT_HEAVY_CHARS
}

export function buildPageDocument(source: PageDocumentSource, options: PageDocumentOptions = {}): string {
  const settings = loadPageSettings(source.title)
  const metaDesc = settings.description
    ? `<meta name="description" content="${escapeHtml(settings.description)}"/>\n<meta property="og:description" content="${escapeHtml(settings.description)}"/>`
    : ''
  const ogTitle = `<meta property="og:title" content="${escapeHtml(settings.title || source.title)}"/>`
  const ogImg = settings.coverImg
    ? `<meta property="og:image" content="${escapeHtml(settings.coverImg)}"/>`
    : ''
  const endpoint = httpEndpoint(settings.formEndpoint)
  const bgmUrl = settings.bgMusicUrl ? escapeHtml(settings.bgMusicUrl) : ''
  const safeBg = (settings.bgColor || '').trim().replace(/[^#a-zA-Z0-9(),.%\s-]/g, '')
  const bodyBgCss = safeBg ? `body, .h5-page { background-color: ${safeBg}; }\n` : ''
  const safeServerPageId = (options.serverPageId || '').trim().replace(/[^a-z0-9]/gi, '')
  const bodyAttrs = [
    safeServerPageId ? `data-lowcode-page-id="${escapeHtml(safeServerPageId)}"` : '',
    bgmUrl ? `data-bgm-url="${bgmUrl}"` : '',
    bgmUrl ? `data-bgm-autoplay="${settings.bgMusicAutoPlay ? 'true' : 'false'}"` : '',
    endpoint ? `data-form-endpoint="${escapeHtml(endpoint)}"` : '',
  ]
    .filter(Boolean)
    .join(' ')
  const chrome = options.includeFrameChrome ? `${neutralizeStyleBreakout(FRAME_CHROME_CSS)}\n` : ''

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"/>
<title>${escapeHtml(settings.title || source.title)}</title>
${metaDesc}
${ogTitle}
${ogImg}
<style>
${chrome}${neutralizeStyleBreakout(source.css)}
${bodyBgCss}${RUNTIME_ACTIONS_CSS}
</style>
</head>
<body${bodyAttrs ? ` ${bodyAttrs}` : ''}>
${cleanExportHtml(source.html)}
<script>
${runtimeActionsScript(options.parentOrigin ?? '')}
</script>
</body>
</html>`
}

/**
 * 导出/预览 HTML 净化：
 * 1. 去掉 GrapesJS 编辑器可见痕迹（data-gjs-*、data-img-target、draggable="true"）
 * 2. 过滤潜在的危险内联事件属性（on*）与 javascript: 协议链接，防范恶意注入引起的 XSS
 *
 * 注意：
 * - 组件自动 id（形如 irrbf）会保留 —— Grapes 生成的组件脚本依赖 `document.querySelectorAll('#id')` 定位元素。
 * - Grapes 生成的合法组件交互 `<script>` 保留，但剔除外部未知 src 脚本和内联 on* 事件处理器。
 */
export function cleanExportHtml(html: string): string {
  return html
    .replace(/\s+data-gjs-[a-zA-Z0-9-]+(="[^"]*")?/g, '')
    .replace(/\s+data-img-target(="[^"]*")?/g, '')
    .replace(/\s+draggable="true"/g, '')
    // 移除内联事件处理器（如 onerror="..." onload='...' onclick=...）
    .replace(/\s+on[a-zA-Z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // 净化 href/src 中的 javascript: 协议
    .replace(/(\s+(?:href|src|action)\s*=\s*["'])\s*javascript:[^"']*(\1|[#"'])/gi, '$1#$2')
    .replace(/(\s+(?:href|src|action)\s*=\s*["'])\s*javascript:[^"']*(["'])/gi, '$1#$2')
    // 移除带外部 src 的可疑 <script src="..."> 标签（Grapes 组件交互脚本均为内联无 src）
    .replace(/<script\b[^>]*\bsrc\s*=\s*[^>]*>[\s\S]*?<\/script>/gi, '')
    .trim()
}

/**
 * 导出/预览 HTML 净化：去掉 GrapesJS 编辑器可见痕迹，让产物更接近手写页面。
 *
 * - data-gjs-* 属性（类型标记、高亮等）
 * - draggable="true"（编辑器拖拽属性）
 *
 * 注意：组件自动 id（形如 irrbf）会保留 —— Grapes 生成的组件脚本
 * 依赖 `document.querySelectorAll('#id')` 定位元素，删掉 id 会让
 * 表单提交、轮播等交互脚本在导出页失效。
 */
export function cleanExportHtml(html: string): string {
  return html
    .replace(/\s+data-gjs-[a-zA-Z0-9-]+(="[^"]*")?/g, '')
    .replace(/\s+data-img-target(="[^"]*")?/g, '')
    .replace(/\s+draggable="true"/g, '')
    .trim()
}

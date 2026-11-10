import type { Editor, Plugin } from 'grapesjs'
import basicBlocksMod from 'grapesjs-blocks-basic'
import zh from 'grapesjs/locale/zh.mjs'
import { webpageBlocksPlugin } from './webpageBlocks'

export function resolvePlugin(mod: unknown): Plugin {
  if (typeof mod === 'function') return mod as Plugin
  if (mod && typeof (mod as { default?: unknown }).default === 'function') {
    return (mod as { default: Plugin }).default
  }
  throw new Error('Invalid GrapesJS plugin module')
}

const basicBlocks = resolvePlugin(basicBlocksMod)

/** grapesjs 自带的 zh locale 文案，供 i18n 配置合并用。 */
export const zhMessages = ((zh as { default?: Record<string, unknown> }).default ??
  zh) as Record<string, unknown>

export const basicBlocksPlugin: Plugin = (editor: Editor) =>
  basicBlocks(editor, {
    // 只保留真正可用的基础块；视频/地图的裸块是废块（空 <video>/外链 iframe），
    // 视频用自研 h5-video（占位+可配地址），见 display.ts
    blocks: ['column1', 'column2', 'column3', 'text', 'link', 'image'],
    flexGrid: true,
    category: '基础',
    labelColumn1: '1 列',
    labelColumn2: '2 列',
    labelColumn3: '3 列',
    labelText: '文本',
    labelLink: '链接',
    labelImage: '图片',
  })

/** 图片块占位图：避免拖出无 src 的破图，选中后用「资源」面板替换。 */
export const IMAGE_PLACEHOLDER_SRC =
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='300'%20height='180'%3E%3Crect%20width='300'%20height='180'%20fill='%23e8f1ff'/%3E%3Ctext%20x='150'%20y='95'%20font-size='14'%20fill='%23165dff'%20text-anchor='middle'%20font-family='sans-serif'%3E图片占位·选中后从资源插入%3C/text%3E%3C/svg%3E"

/**
 * 替换基础「图片」区块：自带可见占位图 + 限宽，避免拖出破图。
 */
export function upgradeImageBlock(editor: Editor) {
  const imgBlock = editor.BlockManager.get('image')
  if (!imgBlock) return
  imgBlock.set('content', {
    type: 'image',
    style: { 'max-width': '100%', display: 'block', height: 'auto' },
    attributes: { src: IMAGE_PLACEHOLDER_SRC },
  })
}

export { webpageBlocksPlugin }

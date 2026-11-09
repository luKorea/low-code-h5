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
    blocks: ['column1', 'column2', 'column3', 'text', 'link', 'image', 'video', 'map'],
    flexGrid: true,
    category: '基础',
    labelColumn1: '1 列',
    labelColumn2: '2 列',
    labelColumn3: '3 列',
    labelText: '文本',
    labelLink: '链接',
    labelImage: '图片',
    labelVideo: '视频',
    labelMap: '地图',
  })

export { webpageBlocksPlugin }

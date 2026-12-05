import type { Editor } from 'grapesjs'
import { registerBasicTypes } from './button'
import { registerChartBlocks } from './charts'
import { installComponentBehavior } from './define'
import { registerDisplayBlocks } from './display'
import { registerFormBlocks } from './form'
import { registerMarketingExtraBlocks } from './marketingExtras'

/** 注册全部低代码业务物料（基础排版 + 营销扩展 + 数据大屏图表 + 表单收集）。 */
export function registerH5Blocks(editor: Editor) {
  installComponentBehavior(editor)
  registerBasicTypes(editor)
  registerDisplayBlocks(editor)
  registerMarketingExtraBlocks(editor)
  registerChartBlocks(editor)
  registerFormBlocks(editor)
}

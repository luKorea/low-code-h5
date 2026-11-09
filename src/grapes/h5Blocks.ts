import type { Editor } from 'grapesjs'
import { registerBasicTypes } from './components/button'
import { installComponentBehavior } from './components/define'
import { registerDisplayBlocks } from './components/display'
import { registerFormBlocks } from './components/form'

/** 注册业务组件。一个类型对应一个区块，属性写在类型上。 */
export function registerH5Blocks(editor: Editor) {
  installComponentBehavior(editor)
  registerBasicTypes(editor)
  registerDisplayBlocks(editor)
  registerFormBlocks(editor)
}

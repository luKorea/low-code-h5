import type { Editor } from 'grapesjs'
import { defineComponent } from './define'
import { textContentTrait } from './text'

const linkTraits = [
  { type: 'text' as const, name: 'id', label: '标识', placeholder: '可选，如 nav-me' },
  textContentTrait('标题'),
  { type: 'text' as const, name: 'href', label: '链接地址', placeholder: 'eg. https://… 或 #section' },
  {
    type: 'select' as const,
    name: 'target',
    label: '打开方式',
    options: [
      { id: '', label: '当前窗口' },
      { id: '_blank', label: '新窗口' },
    ],
  },
]

const buttonStyle = {
  display: 'inline-block',
  background: '#165DFF',
  color: '#fff',
  'text-decoration': 'none',
  padding: '12px 22px',
  'border-radius': '8px',
  'font-weight': '700',
  'font-size': '15px',
}

/** 链接、文本和按钮。按钮是第一个迁到类型定义上的业务组件。 */
export function registerBasicTypes(editor: Editor) {
  const dc = editor.DomComponents

  dc.addType('link', {
    extend: 'link',
    isComponent: (el: HTMLElement) => {
      if (el?.tagName === 'A' && !el.classList?.contains('h5-btn')) return { type: 'link' }
      return false
    },
    model: {
      defaults: {
        name: '链接',
        traits: linkTraits,
      },
    },
  })

  if (dc.getType('text')) {
    dc.addType('text', {
      extend: 'text',
      model: {
        defaults: {
          traits: [{ type: 'text', name: 'id', label: '标识' }, textContentTrait('文本内容')],
        },
      },
    })
  }

  defineComponent(editor, {
    type: 'h5-button',
    label: '按钮',
    extend: 'link',
    tagName: 'a',
    className: 'h5-btn',
    attributes: { href: '#' },
    traits: linkTraits,
    style: buttonStyle,
    selectRoot: true,
    droppable: false,
    match: (el) => el?.tagName === 'A' && !!el.classList?.contains('h5-btn'),
    block: {
      category: 'H5 组件',
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,19H5V5H19V19Z"/></svg>`,
      content: { type: 'h5-button', content: '马上逛逛' },
    },
  })
}

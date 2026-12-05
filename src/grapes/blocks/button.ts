import type { Component, Editor } from 'grapesjs'
import { defineComponent } from './define'
import type { SlotProps } from './shared'
import { textContentTrait } from './text'

const actionTypeOptions = [
  { id: 'url', label: '网页跳转' },
  { id: 'tel', label: '拨打电话' },
  { id: 'copy', label: '复制文案' },
  { id: 'scroll', label: '平滑滚动到锚点' },
  { id: 'modal', label: '营销弹窗提示' },
]

export const linkTraits = [
  { type: 'text' as const, name: 'id', label: '组件 ID', placeholder: '可选，如 btn-buy' },
  textContentTrait('按钮标题'),
  {
    type: 'select' as const,
    name: 'actionType',
    label: '交互动作',
    options: actionTypeOptions,
    default: 'url',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-h5-action'] || 'url'
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const type = String(value || 'url')
      component.addAttributes({ 'data-h5-action': type })
      if (type === 'tel') {
        const tel = component.getAttributes()?.['data-tel'] || '400-800-8820'
        component.addAttributes({ href: `tel:${tel}` })
      } else if (type === 'scroll') {
        const target = component.getAttributes()?.['data-scroll-target'] || '#h5-form'
        component.addAttributes({ href: target })
      } else if (type === 'copy' || type === 'modal') {
        component.addAttributes({ href: '#' })
      }
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'href',
    label: '跳转链接',
    placeholder: 'https://… 或 #section',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.href || '#'
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      component.addAttributes({ href: String(value || '#') })
      emitUpdate()
    },
  },
  {
    type: 'select' as const,
    name: 'target',
    label: '打开方式',
    options: [
      { id: '', label: '当前窗口' },
      { id: '_blank', label: '新窗口' },
    ],
  },
  {
    type: 'text' as const,
    name: 'telNumber',
    label: '拨打电话',
    placeholder: '如 400-800-8820 或 13800138000',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-tel'] || ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const tel = String(value || '')
      component.addAttributes({ 'data-tel': tel, href: tel ? `tel:${tel}` : '#' })
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'copyText',
    label: '复制内容',
    placeholder: '如淘口令、微信号、优惠券兑换码',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-copy-text'] || ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      component.addAttributes({ 'data-copy-text': String(value || '') })
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'copyToast',
    label: '复制成功提示',
    placeholder: '如：口令已复制，快去打开App吧',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-copy-toast'] || '已成功复制到剪贴板'
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      component.addAttributes({ 'data-copy-toast': String(value || '已成功复制到剪贴板') })
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'scrollTarget',
    label: '滚动目标选择器',
    placeholder: '如 #h5-form 或 .h5-form',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-scroll-target'] || ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const target = String(value || '')
      component.addAttributes({ 'data-scroll-target': target, href: target.startsWith('#') ? target : '#' })
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'modalTitle',
    label: '弹窗标题',
    placeholder: '如：恭喜获得立减券',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-modal-title'] || '活动提示'
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      component.addAttributes({ 'data-modal-title': String(value || '活动提示') })
      emitUpdate()
    },
  },
  {
    type: 'text' as const,
    name: 'modalContent',
    label: '弹窗详细说明',
    placeholder: '如：已发放至账户，请在有效期内使用。',
    getValue: ({ component }: { component: Component }) => {
      return component.getAttributes()?.['data-modal-content'] || ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      component.addAttributes({ 'data-modal-content': String(value || '') })
      emitUpdate()
    },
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

/** 链接、文本和按钮。按钮与链接支持完整的移动端交互动作。 */
export function registerBasicTypes(editor: Editor) {
  const dc = editor.DomComponents

  dc.addType('link', {
    extend: 'link',
    isComponent: (el: HTMLElement) => {
      if (
        el?.tagName === 'A' &&
        (!el.classList?.contains('h5-btn') ||
          el.classList?.contains('h5-action-card') ||
          el.classList?.contains('h5-hero__cta'))
      ) {
        return { type: 'link' }
      }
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
    attributes: { href: '#', 'data-h5-action': 'url' },
    traits: linkTraits,
    style: buttonStyle,
    selectRoot: true,
    droppable: false,
    match: (el) =>
      el?.tagName === 'A' &&
      !!el.classList?.contains('h5-btn') &&
      !el.classList?.contains('h5-action-card') &&
      !el.classList?.contains('h5-hero__cta'),
    block: {
      category: 'H5 组件',
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,19H5V5H19V19Z"/></svg>`,
      content: { type: 'h5-button', content: '马上逛逛' },
    },
  })
}

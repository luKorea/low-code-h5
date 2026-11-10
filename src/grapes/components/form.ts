import type { Component, Editor } from 'grapesjs'
import { defineComponent, lockedChild } from './define'
import { type SlotProps } from './shared'
import { findAllByClass, findByClass, getCompText, setCompText, textSlotTrait } from './text'

const CAT = '表单'

const fieldStyle = {
  display: 'flex',
  'flex-direction': 'column',
  gap: '6px',
  padding: '10px 12px',
  background: '#fff',
}

const controlStyle = {
  width: '100%',
  'box-sizing': 'border-box',
  border: '1px solid #E5E6EB',
  'border-radius': '8px',
  padding: '8px 12px',
  'font-size': '14px',
  color: '#1D2129',
  background: '#fff',
  outline: 'none',
}

const labelStyle = {
  'font-size': '13px',
  'font-weight': '600',
  color: '#1D2129',
}

function labelNode(text: string) {
  return lockedChild({
    type: 'text',
    tagName: 'span',
    classes: ['h5-field__label'],
    content: text,
    style: labelStyle,
  })
}

function controlNode(
  tagName: 'input' | 'textarea' | 'select',
  attributes: Record<string, string>,
  style?: Record<string, string>,
  children?: unknown[],
) {
  return lockedChild({
    tagName,
    void: tagName === 'input',
    attributes: { class: 'h5-field__control', ...attributes },
    style: { ...controlStyle, ...style },
    ...(children ? { components: children } : {}),
  })
}

function controlsOf(component: Component): Component[] {
  const byClass = findAllByClass(component, 'h5-field__control')
  if (byClass.length) return byClass
  const found: Component[] = []
  const walk = (current: Component) => {
    current.components?.().forEach((child: Component) => {
      const tag = String(child.get('tagName') || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') found.push(child)
      else walk(child)
    })
  }
  walk(component)
  return found
}

function splitList(value: unknown): string[] {
  const parts = String(value ?? '')
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean)
  return parts.length ? parts : ['选项 1']
}

function labelTrait() {
  return {
    type: 'text' as const,
    name: 'fieldLabel',
    label: '标题',
    placeholder: '字段标题',
    getValue: ({ component }: { component: Component }) => {
      const label = findByClass(component, 'h5-field__label')
      return label ? getCompText(label) : ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const text = String(value ?? '')
      const label = findByClass(component, 'h5-field__label')
      if (label) {
        setCompText(label, text)
        emitUpdate()
        return
      }
      const list = component.components() as unknown as {
        add?: (item: unknown, opts?: { at?: number }) => Component | Component[]
      }
      list.add?.(labelNode(text), { at: 0 })
      emitUpdate()
    },
  }
}

function placeholderTrait() {
  return {
    type: 'text' as const,
    name: 'fieldPlaceholder',
    label: '占位提示',
    getValue: ({ component }: { component: Component }) => {
      const control = controlsOf(component)[0]
      return String(control?.getAttributes()?.placeholder ?? '')
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const control = controlsOf(component)[0]
      if (!control) return
      control.addAttributes({ placeholder: String(value ?? '') })
      emitUpdate()
    },
  }
}

function nameTrait() {
  return {
    type: 'text' as const,
    name: 'fieldName',
    label: '字段名',
    placeholder: '提交时的 name',
    getValue: ({ component }: { component: Component }) => {
      const control = controlsOf(component)[0]
      return String(control?.getAttributes()?.name ?? '')
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const name = String(value ?? '')
      controlsOf(component).forEach((control) => control.addAttributes({ name }))
      emitUpdate()
    },
  }
}

function requiredTrait() {
  return {
    type: 'checkbox' as const,
    name: 'fieldRequired',
    label: '必填',
    getValue: ({ component }: { component: Component }) => {
      const control = controlsOf(component)[0]
      const required = control?.getAttributes()?.required
      return required === true || required === 'required' || required === ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const on = value === true || value === 'true' || value === 'required'
      controlsOf(component).forEach((control, index) => {
        // 单选多选只给第一项加 required，否则每一项都要勾。
        if (index > 0) return
        if (on) control.addAttributes({ required: 'required' })
        else control.removeAttributes('required')
      })
      emitUpdate()
    },
  }
}

function optionNodes(texts: string[]) {
  return texts.map((text) =>
    lockedChild({
      tagName: 'option',
      attributes: { value: text },
      content: text,
    }),
  )
}

function choiceItem(text: string, inputType: 'radio' | 'checkbox', name: string) {
  return lockedChild({
    tagName: 'label',
    classes: ['h5-choice__item'],
    style: { display: 'flex', 'align-items': 'center', gap: '8px', 'font-size': '14px', color: '#1D2129' },
    components: [
      lockedChild({
        tagName: 'input',
        void: true,
        attributes: { type: inputType, name, class: 'h5-field__control' },
      }),
      lockedChild({
        type: 'text',
        tagName: 'span',
        classes: ['h5-choice__text'],
        content: text,
      }),
    ],
  })
}

function choiceKind(component: Component): 'radio' | 'checkbox' {
  return component.getAttributes()?.['data-field'] === 'checkbox' ? 'checkbox' : 'radio'
}

function optionsTrait() {
  return {
    type: 'text' as const,
    name: 'options',
    label: '选项',
    placeholder: '用逗号分隔',
    getValue: ({ component }: { component: Component }) => {
      const kind = String(component.getAttributes()?.['data-field'] || '')
      if (kind === 'select') {
        const select = controlsOf(component)[0]
        if (!select) return ''
        const texts: string[] = []
        select.components().forEach((child: Component) => texts.push(getCompText(child)))
        return texts.filter(Boolean).join(', ')
      }
      return findAllByClass(component, 'h5-choice__text')
        .map((item) => getCompText(item))
        .filter(Boolean)
        .join(', ')
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const texts = splitList(value)
      const kind = String(component.getAttributes()?.['data-field'] || '')
      if (kind === 'select') {
        const select = controlsOf(component)[0]
        select?.components(optionNodes(texts))
        emitUpdate()
        return
      }
      const list = findByClass(component, 'h5-choice__list')
      const inputType = choiceKind(component)
      const name = String(controlsOf(component)[0]?.getAttributes()?.name ?? '')
      list?.components(texts.map((text) => choiceItem(text, inputType, name)))
      emitUpdate()
    },
  }
}

function fieldKind(el: HTMLElement): string {
  if (!el || typeof el.getAttribute !== 'function') return ''
  return el.getAttribute('data-field') || ''
}

function fieldMatch(kind: string) {
  return (el: HTMLElement) => !!el.classList?.contains('h5-field') && fieldKind(el) === kind
}

const inputTraits = [labelTrait(), placeholderTrait(), nameTrait(), requiredTrait()]

/** 表单容器和字段。编辑器里控件不吃点击，预览页仍是原生表单。 */
export function registerFormBlocks(editor: Editor) {
  defineComponent(editor, {
    type: 'h5-form',
    label: '表单',
    tagName: 'form',
    className: 'h5-form',
    attributes: { action: '#', method: 'post' },
    droppable: '.h5-field, .h5-submit',
    style: {
      display: 'flex',
      'flex-direction': 'column',
      background: '#fff',
      padding: '8px 0 16px',
    },
    traits: [
      textSlotTrait('formTitle', '表单标题', 'h5-form__title'),
      textSlotTrait('submitText', '按钮文案', 'h5-submit__btn'),
      textSlotTrait('doneText', '提交后提示', 'h5-form__done'),
      { type: 'text', name: 'action', label: '提交地址', placeholder: 'https://… 留空则只做本地校验' },
      {
        type: 'select',
        name: 'method',
        label: '提交方式',
        options: [
          { id: 'post', label: 'POST' },
          { id: 'get', label: 'GET' },
        ],
      },
    ],
    components: [
      lockedChild({
        type: 'text',
        tagName: 'div',
        classes: ['h5-form__title'],
        content: '活动报名',
        style: { padding: '8px 12px 4px', 'font-size': '16px', 'font-weight': '800', color: '#1D2129' },
      }),
      { type: 'h5-field' },
      { type: 'h5-submit' },
      lockedChild({
        type: 'text',
        tagName: 'p',
        classes: ['h5-form__done'],
        content: '提交成功，我们会尽快联系你',
        style: {
          display: 'none',
          margin: '8px 12px 0',
          'font-size': '12px',
          color: '#00B42A',
        },
      }),
    ],
    script: function (this: unknown) {
      // 表单提交：必填校验 + 提交后显示成功提示 + 可选真实提交
      const form = this as unknown as HTMLFormElement
      if (!form || form.dataset.h5FormInit) return
      form.dataset.h5FormInit = '1'
      // 关闭浏览器原生必填校验，交给下面的统一校验（红边框提示）
      form.noValidate = true
      form.addEventListener('submit', function (e) {
        e.preventDefault()
        const controls = Array.prototype.slice.call(
          form.querySelectorAll('.h5-field__control'),
        ) as HTMLInputElement[]
        let valid = true
        controls.forEach((c) => {
          if (c.hasAttribute('required') && (!c.value || !String(c.value).trim())) {
            valid = false
            // 用完整 border 简写，避免被 inline 的 border 简写覆盖
            c.style.border = '1px solid #F53F3F'
          } else {
            c.style.border = ''
          }
        })
        if (!valid) return
        const done = form.querySelector('.h5-form__done') as HTMLElement | null
        if (done) done.style.display = 'block'
        const action = form.getAttribute('action') || ''
        if (action && action !== '#' && action.trim() !== '') {
          fetch(action, { method: form.method || 'POST', body: new FormData(form) }).catch(
            function () {
              /* 网络失败时保留本地成功提示 */
            },
          )
        }
      })
    },
    match: (el) => el.tagName === 'FORM' && el.classList?.contains('h5-form'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,19H5V5H19V19M17,17H7V15H17V17M17,13H7V11H17V13M17,9H7V7H17V9Z"/></svg>`,
      content: { type: 'h5-form' },
    },
  })

  defineComponent(editor, {
    type: 'h5-field',
    label: '单行输入',
    tagName: 'div',
    className: 'h5-field',
    attributes: { 'data-field': 'text' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: inputTraits,
    components: [labelNode('姓名'), controlNode('input', { type: 'text', name: 'name', placeholder: '请输入' })],
    match: (el) => {
      const kind = fieldKind(el)
      return !!el?.classList?.contains('h5-field') && (kind === 'text' || kind === 'tel' || kind === 'search' || kind === '')
    },
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4,6H20V8H4V6M4,11H20V13H4V11M4,16H14V18H4V16Z"/></svg>`,
      content: { type: 'h5-field' },
    },
  })

  const bm = editor.BlockManager
  bm.add('h5-field-tel', {
    label: '手机号',
    category: CAT,
    media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.62,10.79C8.06,13.62 10.38,15.94 13.21,17.38L15.41,15.18C15.69,14.9 16.08,14.82 16.43,14.93C17.55,15.3 18.75,15.5 20,15.5A1,1 0 0,1 21,16.5V20A1,1 0 0,1 20,21A17,17 0 0,1 3,4A1,1 0 0,1 4,3H7.5A1,1 0 0,1 8.5,4C8.5,5.25 8.7,6.45 9.07,7.57C9.18,7.92 9.1,8.31 8.82,8.59L6.62,10.79Z"/></svg>`,
    content: {
      type: 'h5-field',
      attributes: { class: 'h5-field', 'data-field': 'tel' },
      components: [labelNode('手机号'), controlNode('input', { type: 'tel', name: 'mobile', placeholder: '请输入手机号' })],
    },
  })

  bm.add('h5-search', {
    label: '搜索框',
    category: CAT,
    media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>`,
    content: {
      type: 'h5-field',
      name: '搜索框',
      attributes: { class: 'h5-field', 'data-field': 'search' },
      components: [
        controlNode(
          'input',
          { type: 'search', name: 'q', placeholder: '搜索商品 / 活动' },
          { border: '0', 'border-radius': '20px', background: '#F2F3F5', padding: '8px 14px', 'font-size': '13px' },
        ),
      ],
    },
  })

  defineComponent(editor, {
    type: 'h5-textarea',
    label: '多行输入',
    tagName: 'div',
    className: 'h5-field',
    attributes: { 'data-field': 'textarea' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: inputTraits,
    components: [
      labelNode('备注'),
      controlNode('textarea', { name: 'remark', placeholder: '请输入', rows: '4' }, { resize: 'vertical', 'min-height': '88px' }),
    ],
    match: fieldMatch('textarea'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4,4H20V6H4V4M4,9H20V11H4V9M4,14H20V16H4V14M4,19H14V21H4V19Z"/></svg>`,
      content: { type: 'h5-textarea' },
    },
  })

  defineComponent(editor, {
    type: 'h5-select',
    label: '下拉选择',
    tagName: 'div',
    className: 'h5-field',
    attributes: { 'data-field': 'select' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: [labelTrait(), nameTrait(), requiredTrait(), optionsTrait()],
    components: [
      labelNode('城市'),
      controlNode('select', { name: 'city' }, {}, optionNodes(['北京', '上海', '广州'])),
    ],
    match: fieldMatch('select'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7,10L12,15L17,10H7Z"/></svg>`,
      content: { type: 'h5-select' },
    },
  })

  const choiceStyle = { ...fieldStyle, gap: '8px' }
  const choiceList = (inputType: 'radio' | 'checkbox', name: string, texts: string[]) =>
    lockedChild({
      tagName: 'div',
      classes: ['h5-choice__list'],
      style: { display: 'flex', 'flex-direction': 'column', gap: '8px' },
      components: texts.map((text) => choiceItem(text, inputType, name)),
    })

  defineComponent(editor, {
    type: 'h5-radio',
    label: '单选',
    tagName: 'div',
    className: 'h5-field h5-choice',
    attributes: { 'data-field': 'radio' },
    selectRoot: true,
    droppable: false,
    style: choiceStyle,
    traits: [labelTrait(), nameTrait(), requiredTrait(), optionsTrait()],
    components: [labelNode('性别'), choiceList('radio', 'gender', ['男', '女'])],
    match: fieldMatch('radio'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z"/></svg>`,
      content: { type: 'h5-radio' },
    },
  })

  defineComponent(editor, {
    type: 'h5-checkbox',
    label: '多选',
    tagName: 'div',
    className: 'h5-field h5-choice',
    attributes: { 'data-field': 'checkbox' },
    selectRoot: true,
    droppable: false,
    style: choiceStyle,
    traits: [labelTrait(), nameTrait(), requiredTrait(), optionsTrait()],
    components: [labelNode('兴趣'), choiceList('checkbox', 'interest', ['设计', '摄影', '旅行'])],
    match: fieldMatch('checkbox'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z"/></svg>`,
      content: { type: 'h5-checkbox' },
    },
  })

  defineComponent(editor, {
    type: 'h5-agree',
    label: '协议勾选',
    tagName: 'label',
    className: 'h5-field h5-agree',
    attributes: { 'data-field': 'agree' },
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      'align-items': 'flex-start',
      gap: '8px',
      padding: '10px 12px',
      background: '#fff',
      'font-size': '13px',
      color: '#4E5969',
    },
    traits: [textSlotTrait('agreeText', '协议文案', 'h5-choice__text'), nameTrait(), requiredTrait()],
    components: [
      lockedChild({
        tagName: 'input',
        void: true,
        attributes: { type: 'checkbox', name: 'agree', class: 'h5-field__control' },
        style: { 'margin-top': '2px' },
      }),
      lockedChild({
        type: 'text',
        tagName: 'span',
        classes: ['h5-choice__text'],
        content: '我已阅读并同意活动协议',
        style: { 'line-height': '1.5' },
      }),
    ],
    match: fieldMatch('agree'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/></svg>`,
      content: { type: 'h5-agree' },
    },
  })

  defineComponent(editor, {
    type: 'h5-submit',
    label: '提交按钮',
    tagName: 'div',
    className: 'h5-submit',
    selectRoot: true,
    droppable: false,
    style: { padding: '12px 12px 0' },
    traits: [textSlotTrait('text', '按钮文案', 'h5-submit__btn')],
    components: [
      lockedChild({
        tagName: 'button',
        attributes: { type: 'submit', class: 'h5-submit__btn' },
        content: '提交',
        style: {
          display: 'block',
          width: '100%',
          border: '0',
          background: '#165DFF',
          color: '#fff',
          padding: '12px 22px',
          'border-radius': '8px',
          'font-weight': '700',
          'font-size': '15px',
        },
      }),
    ],
    match: (el) => el.classList?.contains('h5-submit'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2,21L23,12L2,3V10L17,12L2,14V21Z"/></svg>`,
      content: { type: 'h5-submit' },
    },
  })
}

import type { Component, Editor } from 'grapesjs'
import { defineComponent, lockedChild } from './define'
import { findAllByClass, findByClass, getCompText, setCompText, textSlotTrait } from './text'

const CAT = '表单'

const fieldStyle = {
  display: 'flex',
  'flex-direction': 'column',
  gap: '6px',
  padding: '0',
  'margin-bottom': '12px',
  background: 'transparent',
}

const controlStyle = {
  width: '100%',
  'box-sizing': 'border-box',
  border: '1px solid #E5E6EB',
  'border-radius': '6px',
  padding: '8px 12px',
  'font-size': '14px',
  color: '#1D2129',
  background: '#F7F8FA',
  outline: 'none',
}

const labelStyle = {
  'font-size': '13px',
  'font-weight': '600',
  color: '#1D2129',
}

const errorStyle = {
  display: 'none',
  'font-size': '12px',
  color: '#F53F3F',
  'line-height': '1.4',
  'margin-top': '2px',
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

function errorNode(text = '此项为必填项') {
  return lockedChild({
    type: 'text',
    tagName: 'div',
    classes: ['h5-field__error'],
    content: text,
    style: errorStyle,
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

/**
 * 同步组件必填状态：在组件模型、DOM、以及标题前星号节点上保持一致，
 * 确保多个字段同时开启必填时每一项都可靠展示红色 * 号，且在预览和导出中一致保留。
 */
export function syncFieldRequiredVisual(component: Component, on: boolean) {
  controlsOf(component).forEach((control, index) => {
    // 单选多选只给第一项加 required，否则每一项都要勾
    if (index > 0) return
    if (on) control.addAttributes({ required: 'required' })
    else control.removeAttributes('required')
    try {
      const ctrlEl = control.getEl?.()
      if (ctrlEl) {
        if (on) ctrlEl.setAttribute('required', 'required')
        else ctrlEl.removeAttribute('required')
      }
    } catch {
      /* ignore */
    }
  })

  if (on) {
    component.addClass('is-required')
    component.addAttributes({ 'data-required': 'true' })
    try {
      const el = component.getEl?.()
      if (el) {
        el.classList.add('is-required')
        el.setAttribute('data-required', 'true')
      }
    } catch {
      /* ignore */
    }
  } else {
    component.removeClass('is-required')
    component.removeAttributes('data-required')
    try {
      const el = component.getEl?.()
      if (el) {
        el.classList.remove('is-required')
        el.removeAttribute('data-required')
      }
    } catch {
      /* ignore */
    }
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
  const isRadio = inputType === 'radio'
  return lockedChild({
    tagName: 'label',
    classes: [isRadio ? 'arco-radio' : 'arco-checkbox', 'h5-choice__item'],
    style: {
      display: 'inline-flex',
      'align-items': 'center',
      gap: '8px',
      'font-size': '14px',
      color: '#1D2129',
      cursor: 'pointer',
      'user-select': 'none',
      'margin-bottom': '4px',
    },
    components: [
      lockedChild({
        tagName: 'input',
        void: true,
        attributes: {
          type: inputType,
          name,
          value: text,
          class: `${isRadio ? 'arco-radio-original' : 'arco-checkbox-original'} h5-field__control h5-choice__control`,
        },
      }),
      lockedChild({
        tagName: 'span',
        classes: [isRadio ? 'arco-radio-mask' : 'arco-checkbox-mask'],
        ...(isRadio
          ? {}
          : {
              components: [
                lockedChild({
                  tagName: 'svg',
                  attributes: { class: 'arco-checkbox-mask-icon', viewBox: '0 0 16 16', fill: 'currentColor' },
                  components: [
                    lockedChild({
                      tagName: 'path',
                      attributes: { d: 'M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z' },
                    }),
                  ],
                }),
              ],
            }),
      }),
      lockedChild({
        type: 'text',
        tagName: 'span',
        classes: [isRadio ? 'arco-radio-text' : 'arco-checkbox-text', 'h5-choice__text'],
        content: text,
      }),
    ],
  })
}

function choiceKind(component: Component): 'radio' | 'checkbox' {
  return component.getAttributes()?.['data-field'] === 'checkbox' ? 'checkbox' : 'radio'
}

function fieldKind(el: HTMLElement): string {
  if (!el || typeof el.getAttribute !== 'function') return ''
  return el.getAttribute('data-field') || ''
}

function fieldMatch(kind: string) {
  return (el: HTMLElement) => !!el.classList?.contains('h5-field') && fieldKind(el) === kind
}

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
      padding: '16px 14px',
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
      // 表单提交：必填校验（支持文本/下拉/单选/多选/协议勾选）+ 错误文案回显 + 提交后显示成功提示
      const form = this as unknown as HTMLFormElement
      if (!form || form.dataset.h5FormInit) return
      form.dataset.h5FormInit = '1'
      form.noValidate = true

      const hideFieldError = (fieldWrap: HTMLElement | null) => {
        if (!fieldWrap) return
        fieldWrap.classList.remove('is-error')
        const inputWrap = fieldWrap.querySelector('.arco-input-wrapper, .arco-select-wrapper, .arco-textarea-wrapper') as HTMLElement | null
        if (inputWrap) inputWrap.style.borderColor = ''
        const mask = fieldWrap.querySelector('.arco-checkbox-mask, .arco-radio-mask') as HTMLElement | null
        if (mask) mask.style.borderColor = ''
        const errEl = fieldWrap.querySelector('.h5-field__error') as HTMLElement | null
        if (errEl) errEl.style.display = 'none'
      }

      const showFieldError = (fieldWrap: HTMLElement | null) => {
        if (!fieldWrap) return
        fieldWrap.classList.add('is-error')
        const customMsg = fieldWrap.getAttribute('data-error-msg')
        const labelEl = fieldWrap.querySelector('.h5-field__label') as HTMLElement | null
        const fallbackMsg =
          customMsg ||
          (labelEl && labelEl.textContent
            ? `请完善${labelEl.textContent.replace(/^\*\s*/, '').trim()}`
            : '此项为必填项')
        let errEl = fieldWrap.querySelector('.h5-field__error') as HTMLElement | null
        if (!errEl) {
          errEl = document.createElement('div')
          errEl.className = 'h5-field__error arco-form-message arco-form-message-error'
          errEl.style.fontSize = '12px'
          errEl.style.color = '#F53F3F'
          errEl.style.lineHeight = '1.4'
          errEl.style.marginTop = '4px'
          fieldWrap.appendChild(errEl)
        }
        if (customMsg || !errEl.textContent?.trim()) {
          errEl.textContent = fallbackMsg
        }
        errEl.style.display = 'block'
      }

      const clearError = (el: HTMLElement) => {
        el.style.borderColor = ''
        const fieldWrap = el.closest('.h5-field') as HTMLElement | null
        hideFieldError(fieldWrap)
      }

      form.addEventListener('input', function (e) {
        if (e.target instanceof HTMLElement) clearError(e.target)
      })
      form.addEventListener('change', function (e) {
        if (e.target instanceof HTMLElement) clearError(e.target)
      })

      form.addEventListener('submit', function (e) {
        e.preventDefault()
        const controls = Array.prototype.slice.call(
          form.querySelectorAll('.h5-field__control'),
        ) as HTMLInputElement[]
        let valid = true
        controls.forEach((c) => {
          const fieldWrap = c.closest('.h5-field') as HTMLElement | null
          const isRequired =
            c.hasAttribute('required') ||
            fieldWrap?.classList.contains('is-required') ||
            fieldWrap?.getAttribute('data-required') === 'true'
          const isCheckable = c.type === 'checkbox' || c.type === 'radio'
          let fieldInvalid = false
          if (isRequired) {
            if (isCheckable) {
              const name = c.getAttribute('name')
              if (name) {
                const anyChecked = controls.some(
                  (item) => (item.type === 'checkbox' || item.type === 'radio') && item.name === name && item.checked,
                )
                fieldInvalid = !anyChecked
              } else {
                fieldInvalid = !c.checked
              }
            } else {
              fieldInvalid = !c.value || !String(c.value).trim()
            }
          }
          if (fieldInvalid) {
            valid = false
            const inputWrap = fieldWrap?.querySelector('.arco-input-wrapper, .arco-select-wrapper, .arco-textarea-wrapper') as HTMLElement | null
            if (inputWrap) {
              inputWrap.style.borderColor = '#F53F3F'
            } else {
              c.style.borderColor = '#F53F3F'
            }
            if (isCheckable && fieldWrap) {
              const mask = fieldWrap.querySelector('.arco-checkbox-mask, .arco-radio-mask') as HTMLElement | null
              if (mask) mask.style.borderColor = '#F53F3F'
            }
            showFieldError(fieldWrap)
          } else {
            const inputWrap = fieldWrap?.querySelector('.arco-input-wrapper, .arco-select-wrapper, .arco-textarea-wrapper') as HTMLElement | null
            if (inputWrap) inputWrap.style.borderColor = ''
            c.style.borderColor = ''
            hideFieldError(fieldWrap)
          }
        })
        if (!valid) return
        const done = form.querySelector('.h5-form__done') as HTMLElement | null
        if (done) {
          done.style.display = 'block'
          try {
            done.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          } catch {
            /* ignore */
          }
        }
        const action = (form.getAttribute('action') || '').trim()
        if (action && action !== '#') {
          try {
            const url = new URL(action, window.location.href)
            if (url.protocol === 'http:' || url.protocol === 'https:') {
              fetch(url.href, { method: form.method || 'POST', body: new FormData(form) }).catch(
                function () {
                  /* 网络失败时保留本地成功提示 */
                },
              )
            }
          } catch {
            /* action 不是合法 URL 时只保留本地校验结果 */
          }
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
    attributes: { 'data-field': 'text', 'data-error-msg': '请输入姓名' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: [],
    components: [
      labelNode('姓名'),
      controlNode('input', { type: 'text', name: 'name', placeholder: '请输入' }),
      errorNode('请输入姓名'),
    ],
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
      attributes: { class: 'h5-field', 'data-field': 'tel', 'data-error-msg': '请输入手机号' },
      components: [
        labelNode('手机号'),
        controlNode('input', { type: 'tel', name: 'mobile', placeholder: '请输入手机号' }),
        errorNode('请输入手机号'),
      ],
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
    attributes: { 'data-field': 'textarea', 'data-error-msg': '请输入备注内容' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: [],
    components: [
      labelNode('备注'),
      controlNode('textarea', { name: 'remark', placeholder: '请输入', rows: '4' }, { resize: 'vertical', 'min-height': '88px' }),
      errorNode('请输入备注内容'),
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
    attributes: { 'data-field': 'select', 'data-error-msg': '请选择一项' },
    selectRoot: true,
    droppable: false,
    style: fieldStyle,
    traits: [],
    components: [
      labelNode('城市'),
      controlNode('select', { name: 'city' }, {}, optionNodes(['北京', '上海', '广州'])),
      errorNode('请选择一项'),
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
    attributes: { 'data-field': 'radio', 'data-error-msg': '请选择一个选项' },
    selectRoot: true,
    droppable: false,
    style: choiceStyle,
    traits: [],
    components: [labelNode('性别'), choiceList('radio', 'gender', ['男', '女']), errorNode('请选择一个选项')],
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
    attributes: { 'data-field': 'checkbox', 'data-error-msg': '请至少选择一项' },
    selectRoot: true,
    droppable: false,
    style: choiceStyle,
    traits: [],
    components: [labelNode('兴趣'), choiceList('checkbox', 'interest', ['设计', '摄影', '旅行']), errorNode('请至少选择一项')],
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
    className: 'h5-field h5-agree arco-checkbox',
    attributes: { 'data-field': 'agree', 'data-error-msg': '请先阅读并勾选协议' },
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      'flex-direction': 'row',
      'flex-wrap': 'wrap',
      'align-items': 'flex-start',
      gap: '8px',
      padding: '0',
      'margin-bottom': '12px',
      background: 'transparent',
      'font-size': '13px',
      color: '#4E5969',
      cursor: 'pointer',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'input',
        void: true,
        attributes: { type: 'checkbox', name: 'agree', class: 'arco-checkbox-original h5-field__control h5-choice__control' },
      }),
      lockedChild({
        tagName: 'span',
        classes: ['arco-checkbox-mask'],
        style: { 'margin-top': '3px', 'flex-shrink': '0' },
        components: [
          lockedChild({
            tagName: 'svg',
            attributes: { class: 'arco-checkbox-mask-icon', viewBox: '0 0 16 16', fill: 'currentColor' },
            components: [
              lockedChild({
                tagName: 'path',
                attributes: { d: 'M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z' },
              }),
            ],
          }),
        ],
      }),
      lockedChild({
        type: 'text',
        tagName: 'span',
        classes: ['arco-checkbox-text', 'h5-choice__text'],
        content: '我已阅读并同意活动协议',
        style: { 'line-height': '1.5', flex: '1' },
      }),
      lockedChild({
        type: 'text',
        tagName: 'div',
        classes: ['arco-form-message', 'arco-form-message-error', 'h5-field__error'],
        content: '请先阅读并勾选协议',
        style: { ...errorStyle, width: '100%' },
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
    style: { padding: '4px 0 0' },
    traits: [textSlotTrait('text', '按钮文案', 'h5-submit__btn')],
    components: [
      lockedChild({
        tagName: 'button',
        attributes: { type: 'submit', class: 'arco-btn arco-btn-primary arco-btn-size-large h5-submit__btn' },
        content: '提交',
        style: {
          display: 'block',
          width: '100%',
          border: '0',
          background: '#C41818',
          color: '#fff',
          height: '44px',
          'border-radius': '8px',
          'font-weight': '600',
          'font-size': '15px',
          cursor: 'pointer',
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


// ============================================================================
// 表单属性与选项便捷读写辅助函数（供右侧可视化属性面板直接调用）
// ============================================================================

export function readFormOptions(component: Component): string[] {
  const kind = String(component.getAttributes()?.['data-field'] || '')
  if (kind === 'select') {
    const select = controlsOf(component)[0]
    if (!select) return []
    const texts: string[] = []
    select.components().forEach((child: Component) => texts.push(getCompText(child)))
    return texts.filter(Boolean)
  }
  return findAllByClass(component, 'h5-choice__text')
    .map((item) => getCompText(item))
    .filter(Boolean)
}

export function writeFormOptions(component: Component, options: string[]) {
  const kind = String(component.getAttributes()?.['data-field'] || '')
  if (kind === 'select') {
    const select = controlsOf(component)[0]
    select?.components(optionNodes(options))
    return
  }
  const list = findByClass(component, 'h5-choice__list')
  const inputType = choiceKind(component)
  const firstControl = controlsOf(component)[0]
  const name = String(firstControl?.getAttributes()?.name ?? '')
  const isRequired = firstControl?.getAttributes()?.required
  const items = options.map((text) => choiceItem(text, inputType, name))
  list?.components(items)
  if (isRequired === true || isRequired === 'required' || isRequired === '') {
    controlsOf(component)[0]?.addAttributes({ required: 'required' })
  }
}

export function readFieldLabel(component: Component): string {
  const label = findByClass(component, 'h5-field__label')
  return label ? getCompText(label) : ''
}

export function writeFieldLabel(component: Component, text: string) {
  const label = findByClass(component, 'h5-field__label')
  if (label) {
    setCompText(label, text)
    return
  }
  const list = component.components() as unknown as {
    add?: (item: unknown, opts?: { at?: number }) => Component | Component[]
  }
  list.add?.(labelNode(text), { at: 0 })
}

export function readFieldRequired(component: Component): boolean {
  const control = controlsOf(component)[0]
  const required = control?.getAttributes()?.required
  const compReq = component.getAttributes()?.['data-required']
  const classes = component.getClasses?.() || []
  return (
    required === true ||
    required === 'required' ||
    required === '' ||
    compReq === 'true' ||
    classes.includes('is-required')
  )
}

export function writeFieldRequired(component: Component, on: boolean) {
  syncFieldRequiredVisual(component, on)
}

export function readFieldPlaceholder(component: Component): string {
  const control = controlsOf(component)[0]
  return String(control?.getAttributes()?.placeholder ?? '')
}

export function writeFieldPlaceholder(component: Component, placeholder: string) {
  const control = controlsOf(component)[0]
  if (control) control.addAttributes({ placeholder })
}

export function readFieldErrorMsg(component: Component): string {
  const attrMsg = component.getAttributes()?.['data-error-msg']
  if (attrMsg) return String(attrMsg)
  const errNode = findByClass(component, 'h5-field__error')
  if (errNode) return getCompText(errNode)
  const label = findByClass(component, 'h5-field__label')
  const title = label ? getCompText(label) : ''
  return title ? `请完善${title}` : '此项为必填项'
}

export function writeFieldErrorMsg(component: Component, msg: string) {
  component.addAttributes({ 'data-error-msg': msg })
  try {
    component.getEl?.()?.setAttribute('data-error-msg', msg)
  } catch {
    /* ignore */
  }
  let errComp = findByClass(component, 'h5-field__error')
  if (errComp) {
    setCompText(errComp, msg)
  } else {
    const list = component.components() as unknown as {
      add?: (item: unknown) => Component | Component[]
    }
    list.add?.(errorNode(msg))
  }
}

export function readFieldName(component: Component): string {
  const control = controlsOf(component)[0]
  return String(control?.getAttributes()?.name ?? '')
}

export function writeFieldName(component: Component, name: string) {
  controlsOf(component).forEach((control) => control.addAttributes({ name }))
}


export function readAgreeText(component: Component): string {
  const target = findByClass(component, 'h5-choice__text')
  return target ? getCompText(target) : ''
}

export function writeAgreeText(component: Component, text: string) {
  const target = findByClass(component, 'h5-choice__text')
  if (target) {
    setCompText(target, text)
  }
}

export type FormLayoutMode = 'vertical' | 'horizontal'
export type FieldLayoutMode = 'inherit' | 'vertical' | 'horizontal'

export function readFormLayout(component: Component): FormLayoutMode {
  const classes = component.getClasses?.() || []
  return classes.includes('is-horizontal') ? 'horizontal' : 'vertical'
}

export function writeFormLayout(component: Component, mode: FormLayoutMode) {
  if (mode === 'horizontal') {
    component.addClass('is-horizontal')
    component.addAttributes({ 'data-layout': 'horizontal' })
  } else {
    component.removeClass('is-horizontal')
    component.addAttributes({ 'data-layout': 'vertical' })
  }
}

export function readFieldLayout(component: Component): FieldLayoutMode {
  const classes = component.getClasses?.() || []
  if (classes.includes('is-horizontal')) return 'horizontal'
  if (classes.includes('is-vertical')) return 'vertical'
  return 'inherit'
}

export function writeFieldLayout(component: Component, mode: FieldLayoutMode) {
  component.removeClass('is-horizontal')
  component.removeClass('is-vertical')
  if (mode === 'horizontal') component.addClass('is-horizontal')
  else if (mode === 'vertical') component.addClass('is-vertical')
}

export function readChoiceInline(component: Component): boolean {
  const classes = component.getClasses?.() || []
  return classes.includes('is-inline')
}

export function writeChoiceInline(component: Component, inline: boolean) {
  if (inline) component.addClass('is-inline')
  else component.removeClass('is-inline')
}

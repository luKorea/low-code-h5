import type { Component, Editor } from 'grapesjs'
import { Message } from '@arco-design/web-react'
import { defineComponent, lockedChild } from './define'
import {
  fileToDataUrl,
  imageUploadTrait,
  imageUrlTrait,
  refreshTraits,
  type SlotProps,
} from './shared'
import { findAllByClass, findByClass, getCompText, setCompText, textContentTrait, textSlotTrait } from './text'

const CAT = 'H5 组件'

function indexedSlot(name: string, label: string, className: string, index: number) {
  return {
    type: 'text' as const,
    name,
    label,
    getValue: ({ component }: { component: Component }) => {
      const target = findAllByClass(component, className)[index]
      return target ? getCompText(target) : ''
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const target = findAllByClass(component, className)[index]
      if (!target) return
      setCompText(target, String(value ?? ''))
      emitUpdate()
    },
  }
}

function statCell(value: string, label: string, color: string) {
  return lockedChild({
    tagName: 'div',
    style: { flex: '1', 'text-align': 'center' },
    components: [
      lockedChild({
        type: 'text',
        tagName: 'div',
        classes: ['h5-stat__value'],
        content: value,
        style: { 'font-size': '20px', 'font-weight': '800', color },
      }),
      lockedChild({
        type: 'text',
        tagName: 'div',
        classes: ['h5-stat__label'],
        content: label,
        style: { 'font-size': '12px', color: '#86909C', 'margin-top': '4px' },
      }),
    ],
  })
}

const SLIDE_COLORS = ['#165DFF,#94BFFF', '#00B42A,#7BE188', '#FF7D00,#FFB65D']

export function readSlideImages(component: Component): string[] {
  try {
    const raw = String(component.getAttributes()?.['data-slide-images'] || '')
    const arr: unknown = JSON.parse(raw)
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function slideNode(text: string, index: number, image?: string) {
  const pair = SLIDE_COLORS[index % SLIDE_COLORS.length] ?? SLIDE_COLORS[0]
  return lockedChild({
    type: 'text',
    tagName: 'div',
    classes: ['h5-carousel__slide'],
    content: text,
    style: {
      ...(image
        ? {
            'background-image': `url("${image}")`,
            'background-size': 'cover',
            'background-position': 'center',
          }
        : { background: `linear-gradient(135deg,${pair})` }),
      flex: '0 0 100%',
      'scroll-snap-align': 'start',
      height: '160px',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      color: '#fff',
      'font-weight': '700',
      'text-shadow': image ? '0 1px 4px rgba(0,0,0,0.45)' : undefined,
    },
  })
}

function slideTexts(component: Component): string[] {
  const texts = findAllByClass(component, 'h5-carousel__slide').map((slide) => getCompText(slide))
  return texts.length ? texts : ['Banner 1']
}

function setSlides(component: Component, texts: string[]) {
  const images = readSlideImages(component)
  const next = texts.map((text) => text.trim()).filter(Boolean)
  component.components(
    next.length ? next.map((text, i) => slideNode(text, i, images[i])) : [slideNode('新的一帧', 0, images[0])],
  )
}

/** 展示类区块。外观写在组件 style 上，空白页不依赖示例样式表。 */
export function registerDisplayBlocks(editor: Editor) {
  defineComponent(editor, {
    type: 'h5-notice',
    label: '公告条',
    extend: 'text',
    tagName: 'div',
    className: 'h5-notice',
    selectRoot: true,
    droppable: false,
    traits: [textContentTrait('公告内容')],
    style: {
      padding: '10px 14px',
      background: '#FFF7E8',
      color: '#D25F00',
      'font-size': '13px',
      'border-bottom': '1px solid #FFE4BA',
    },
    match: (el) => !!el.classList?.contains('h5-notice'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10A2,2 0 0,1 6,8H18M18,10H6V20H18V10M12,2A4,4 0 0,1 16,6H14A2,2 0 0,0 12,4A2,2 0 0,0 10,6H8A4,4 0 0,1 12,2Z"/></svg>`,
      content: { type: 'h5-notice', content: '春季大促进行中，全场满 299 减 50！' },
    },
  })

  defineComponent(editor, {
    type: 'h5-title',
    label: '标题文本',
    extend: 'text',
    tagName: 'div',
    className: 'h5-title',
    selectRoot: true,
    droppable: false,
    traits: [textContentTrait('标题')],
    style: {
      margin: '16px 12px 8px',
      'font-size': '18px',
      'font-weight': '800',
      color: '#1D2129',
    },
    match: (el) => !!el.classList?.contains('h5-title'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5,4V7H10.5V19H13.5V7H19V4H5Z"/></svg>`,
      content: { type: 'h5-title', content: '区块标题' },
    },
  })

  defineComponent(editor, {
    type: 'h5-divider',
    label: '分割线',
    tagName: 'div',
    className: 'h5-divider',
    droppable: false,
    style: { height: '1px', margin: '16px 12px', background: '#E5E6EB' },
    match: (el) => !!el.classList?.contains('h5-divider'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,11H21V13H3V11Z"/></svg>`,
      content: { type: 'h5-divider' },
    },
  })

  defineComponent(editor, {
    type: 'h5-spacer',
    label: '间距',
    tagName: 'div',
    className: 'h5-spacer',
    droppable: false,
    style: { height: '24px', width: '100%' },
    traits: [
      {
        type: 'number',
        name: 'gap',
        label: '高度',
        placeholder: '24',
        getValue: ({ component }: { component: Component }) => {
          const style = component.getStyle() as unknown as Record<string, string>
          return Number.parseInt(style.height || '24', 10) || 24
        },
        setValue: ({ component, value, emitUpdate }: SlotProps) => {
          const height = Number(value)
          if (!Number.isFinite(height)) return
          component.addStyle({ height: `${height}px` })
          emitUpdate()
        },
      },
    ],
    match: (el) => !!el.classList?.contains('h5-spacer'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8,18H11V15H2V13H22V15H13V18H16L12,22L8,18M12,2L8,6H11V9H2V11H22V9H13V6H16L12,2Z"/></svg>`,
      content: { type: 'h5-spacer' },
    },
  })

  defineComponent(editor, {
    type: 'h5-list-item',
    label: '图文条目',
    tagName: 'div',
    className: 'h5-list-item',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      gap: '12px',
      padding: '12px',
      'border-bottom': '1px solid #F2F3F5',
      'align-items': 'center',
      background: '#fff',
    },
    traits: [
      textSlotTrait('itemTitle', '标题', 'h5-list__title'),
      textSlotTrait('itemDesc', '简介', 'h5-list__desc'),
      imageUrlTrait('itemThumb', '缩略图', 'h5-list__thumb'),
      imageUploadTrait('itemThumbUpload', '上传图片', 'h5-list__thumb'),
    ],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-list__thumb'],
        attributes: { 'data-img-target': 'bg' },
        style: {
          width: '56px',
          height: '56px',
          'border-radius': '8px',
          background: 'linear-gradient(135deg,#94BFFF,#165DFF)',
          'background-size': 'cover',
          'background-position': 'center',
          'flex-shrink': '0',
        },
      }),
      lockedChild({
        tagName: 'div',
        style: { flex: '1', 'min-width': '0' },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-list__title'],
            content: '条目标题',
            style: { 'font-size': '14px', 'font-weight': '700', color: '#1D2129' },
          }),
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-list__desc'],
            content: '这里是简介文案，在右侧属性里改。',
            style: { 'margin-top': '4px', 'font-size': '12px', color: '#86909C', 'line-height': '1.5' },
          }),
        ],
      }),
    ],
    match: (el) => !!el.classList?.contains('h5-list-item'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M11,11H21V13H11V11M11,19H21V21H11V19M3,13H9V19H3V13M5,15V17H7V15H5Z"/></svg>`,
      content: { type: 'h5-list-item' },
    },
  })

  defineComponent(editor, {
    type: 'h5-stats',
    label: '数据三列',
    tagName: 'div',
    className: 'h5-stats',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      gap: '8px',
      padding: '16px 12px',
      'border-top': '1px solid #F2F3F5',
      'border-bottom': '1px solid #F2F3F5',
    },
    traits: [
      indexedSlot('stat1', '数值 1', 'h5-stat__value', 0),
      indexedSlot('stat1label', '说明 1', 'h5-stat__label', 0),
      indexedSlot('stat2', '数值 2', 'h5-stat__value', 1),
      indexedSlot('stat2label', '说明 2', 'h5-stat__label', 1),
      indexedSlot('stat3', '数值 3', 'h5-stat__value', 2),
      indexedSlot('stat3label', '说明 3', 'h5-stat__label', 2),
    ],
    components: [
      statCell('12.5k', '今日访客', '#165DFF'),
      statCell('3.2k', '成交订单', '#00B42A'),
      statCell('4.8%', '转化率', '#FF7D00'),
    ],
    match: (el) => !!el.classList?.contains('h5-stats'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M22,21H2V3H4V19H6V17H10V19H12V16H16V19H18V17H22V21M16,8H18V15H16V8M12,2H14V15H12V2M8,11H10V15H8V11Z"/></svg>`,
      content: { type: 'h5-stats' },
    },
  })

  defineComponent(editor, {
    type: 'h5-product',
    label: '商品卡',
    tagName: 'div',
    className: 'h5-product',
    selectRoot: true,
    droppable: false,
    style: {
      border: '1px solid #E5E6EB',
      'border-radius': '12px',
      overflow: 'hidden',
      background: '#fff',
      'max-width': '180px',
    },
    traits: [
      textSlotTrait('productTitle', '标题', 'h5-product__title'),
      textSlotTrait('productPrice', '现价', 'h5-product__price'),
      textSlotTrait('productCompare', '原价', 'h5-product__compare'),
      imageUrlTrait('productImage', '图片地址', 'h5-product__img'),
      imageUploadTrait('productImageUpload', '上传图片', 'h5-product__img'),
    ],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-product__img'],
        attributes: { 'data-img-target': 'bg' },
        style: {
          height: '96px',
          background: 'linear-gradient(135deg,#94BFFF,#165DFF)',
          'background-size': 'cover',
          'background-position': 'center',
        },
      }),
      lockedChild({
        tagName: 'div',
        style: { padding: '10px' },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-product__title'],
            content: '商品标题',
            style: { 'font-size': '13px', 'font-weight': '700', color: '#1D2129' },
          }),
          lockedChild({
            tagName: 'div',
            style: { 'margin-top': '6px' },
            components: [
              lockedChild({
                type: 'text',
                tagName: 'span',
                classes: ['h5-product__price'],
                content: '¥99',
                style: { color: '#F53F3F', 'font-weight': '800', 'font-size': '15px' },
              }),
              lockedChild({
                type: 'text',
                tagName: 'span',
                classes: ['h5-product__compare'],
                content: '¥199',
                style: {
                  color: '#C9CDD4',
                  'font-size': '12px',
                  'font-weight': '500',
                  'text-decoration': 'line-through',
                  'margin-left': '6px',
                },
              }),
            ],
          }),
        ],
      }),
    ],
    match: (el) => !!el.classList?.contains('h5-product'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12,18H6V14H12M21,14V12L20,7H4L3,12V14H4V20H14V14H18V20H20V14M20,4H4V6H20V4Z"/></svg>`,
      content: { type: 'h5-product' },
    },
  })

  defineComponent(editor, {
    type: 'h5-carousel',
    label: '轮播图',
    tagName: 'div',
    className: 'h5-carousel',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      'overflow-x': 'auto',
      'scroll-snap-type': 'x mandatory',
      '-webkit-overflow-scrolling': 'touch',
      'border-radius': '12px',
      margin: '12px',
      background: '#1D2129',
    },
    components: [slideNode('Banner 1', 0), slideNode('Banner 2', 1), slideNode('Banner 3', 2)],
    traits: [
      {
        type: 'text',
        name: 'slides',
        label: '帧文案',
        placeholder: '用逗号分隔',
        getValue: ({ component }: { component: Component }) => slideTexts(component).join(', '),
        setValue: ({ component, value, emitUpdate }: SlotProps) => {
          setSlides(component, String(value ?? '').split(/[,，]/))
          emitUpdate()
        },
      },
      {
        type: 'text',
        name: 'slideImages',
        label: '帧图片',
        placeholder: '用逗号分隔的图片 URL（可留空）',
        getValue: ({ component }: { component: Component }) => readSlideImages(component).join(', '),
        setValue: ({ component, value, emitUpdate }: SlotProps) => {
          const images = String(value ?? '')
            .split(/[,，]/)
            .map((u) => u.trim())
            .filter(Boolean)
          component.addAttributes({ 'data-slide-images': JSON.stringify(images) })
          setSlides(component, slideTexts(component))
          emitUpdate()
        },
      },
      {
        type: 'button',
        name: 'add-slide',
        text: '添加一帧',
        full: true,
        command: (_ed: Editor, trait: { component?: Component }) => {
          const component = trait.component
          if (!component) return
          setSlides(component, [...slideTexts(component), '新的一帧'])
          refreshTraits(component)
        },
      },
      {
        type: 'button',
        name: 'remove-slide',
        text: '删除最后一帧',
        full: true,
        command: (_ed: Editor, trait: { component?: Component }) => {
          const component = trait.component
          if (!component) return
          const texts = slideTexts(component)
          if (texts.length <= 1) return
          setSlides(component, texts.slice(0, -1))
          refreshTraits(component)
        },
      },
    ],
    script: function (this: unknown) {
      // 自动轮播：导出/预览/画布内都会执行，this 即组件元素
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5CarouselInit) return
      root.dataset.h5CarouselInit = '1'
      const slides = Array.prototype.slice.call(
        root.querySelectorAll('.h5-carousel__slide'),
      ) as HTMLElement[]
      if (slides.length < 2) return
      let idx = 0
      const timer = setInterval(() => {
        idx = (idx + 1) % slides.length
        root.scrollLeft = slides[idx].offsetLeft - root.offsetLeft
      }, 3000)
      root.addEventListener('touchstart', () => clearInterval(timer), { passive: true })
    },
    match: (el) => !!el.classList?.contains('h5-carousel'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4,16H20V8H4M4,6H20A2,2 0 0,1 22,8V16A2,2 0 0,1 20,18H4A2,2 0 0,1 2,16V8A2,2 0 0,1 4,6M6,9H8V15H6V9M10,9H18V11H10V9M10,13H16V15H10V13Z"/></svg>`,
      content: { type: 'h5-carousel' },
    },
  })

  defineComponent(editor, {
    type: 'h5-hero',
    label: '活动头图',
    tagName: 'section',
    className: 'h5-hero',
    selectRoot: true,
    droppable: false,
    style: { padding: '28px 20px', background: 'linear-gradient(160deg,#E8F3FF,#fff)' },
    traits: [
      textSlotTrait('heroTitle', '主标题', 'h5-hero__title'),
      textSlotTrait('heroDesc', '副标题', 'h5-hero__desc'),
      imageUrlTrait('heroImage', '背景图'),
      imageUploadTrait('heroImageUpload', '上传图片'),
    ],
    attributes: { 'data-img-target': 'bg' },
    components: [
      {
        type: 'text',
        tagName: 'h1',
        classes: ['h5-hero__title'],
        content: '春季焕新好物节',
        style: { margin: '0 0 10px', 'font-size': '26px', 'font-weight': '800', color: '#1D2129' },
      },
      {
        type: 'text',
        tagName: 'p',
        classes: ['h5-hero__desc'],
        content: '精选好物，一站式春日焕新。',
        style: { margin: '0 0 18px', 'font-size': '14px', 'line-height': '1.7', color: '#86909C' },
      },
      { type: 'h5-button', content: '马上逛逛' },
    ],
    match: (el) => !!el?.classList?.contains('h5-hero'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z"/></svg>`,
      content: { type: 'h5-hero' },
    },
  })

  defineComponent(editor, {
    type: 'h5-banner',
    label: '横幅图',
    tagName: 'div',
    className: 'h5-banner',
    selectRoot: true,
    droppable: false,
    style: { width: '100%', height: '168px', background: 'linear-gradient(135deg,#94BFFF,#165DFF)', 'background-size': 'cover', 'background-position': 'center' },
    traits: [imageUrlTrait('bannerImage', '图片地址'), imageUploadTrait('bannerImageUpload', '上传图片')],
    attributes: { 'data-img-target': 'bg' },
    match: (el) => !!el?.classList?.contains('h5-banner'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,19H5V5H19M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z"/></svg>`,
      content: { type: 'h5-banner' },
    },
  })

  // ---------- 图文混排（图 + 标题 + 简介 + 按钮） ----------
  defineComponent(editor, {
    type: 'h5-media',
    label: '图文混排',
    tagName: 'div',
    className: 'h5-media',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      gap: '12px',
      padding: '14px 12px',
      'align-items': 'center',
      background: '#fff',
      'border-bottom': '1px solid #F2F3F5',
    },
    traits: [
      textSlotTrait('mediaTitle', '标题', 'h5-media__title'),
      textSlotTrait('mediaDesc', '简介', 'h5-media__desc'),
      textSlotTrait('mediaBtn', '按钮文案', 'h5-media__btn'),
      imageUrlTrait('mediaImage', '图片地址', 'h5-media__img'),
      imageUploadTrait('mediaImageUpload', '上传图片', 'h5-media__img'),
    ],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-media__img'],
        attributes: { 'data-img-target': 'bg' },
        style: {
          width: '96px',
          height: '96px',
          'border-radius': '8px',
          background: 'linear-gradient(135deg,#94BFFF,#165DFF)',
          'background-size': 'cover',
          'background-position': 'center',
          'flex-shrink': '0',
        },
      }),
      lockedChild({
        tagName: 'div',
        style: { flex: '1', 'min-width': '0' },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-media__title'],
            content: '图文混排标题',
            style: { 'font-size': '15px', 'font-weight': '700', color: '#1D2129' },
          }),
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-media__desc'],
            content: '这里是简介文案，可以放一段说明文字，双列展示更紧凑。',
            style: { 'margin-top': '4px', 'font-size': '12px', color: '#86909C', 'line-height': '1.6' },
          }),
          lockedChild({
            tagName: 'a',
            classes: ['h5-media__btn'],
            attributes: { href: '#' },
            content: '了解更多',
            style: {
              display: 'inline-block',
              'margin-top': '8px',
              background: '#165DFF',
              color: '#fff',
              padding: '6px 14px',
              'border-radius': '999px',
              'font-size': '12px',
              'text-decoration': 'none',
            },
          }),
        ],
      }),
    ],
    match: (el) => !!el?.classList?.contains('h5-media'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19,5V19H5V5H19M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M11,9H7V11H11V9M13,11H17V9H13V11M11,13H7V15H11V13M13,15H17V13H13V15Z"/></svg>`,
      content: { type: 'h5-media' },
    },
  })

  // ---------- 视频（占位 + 可配地址，导出可播放） ----------
  const videoSrcTrait = {
    type: 'text' as const,
    name: 'videoSrc',
    label: '视频地址',
    placeholder: 'https://…（mp4 / webm / ogg 直链）',
    getValue: ({ component }: { component: Component }) =>
      String(component.getAttributes()?.['data-video-src'] || ''),
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const url = String(value ?? '').trim()
      component.addAttributes({ 'data-video-src': url })
      const player = findByClass(component, 'h5-video__player')
      const ph = findByClass(component, 'h5-video__ph')
      if (player) {
        if (url) {
          player.addAttributes({ src: url, controls: 'controls' })
          player.addStyle({ display: 'block' })
        } else {
          player.removeAttributes('src')
          player.addStyle({ display: 'none' })
        }
      }
      if (ph) ph.addStyle({ display: url ? 'none' : 'flex' })
      emitUpdate()
    },
  }

  const videoFlagTrait = (name: string, label: string, attr: string) => ({
    type: 'checkbox' as const,
    name,
    label,
    getValue: ({ component }: { component: Component }) => {
      const player = findByClass(component, 'h5-video__player')
      return player?.getAttributes()?.[attr] === attr
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const player = findByClass(component, 'h5-video__player')
      if (!player) return
      if (value === true || value === 'true') player.addAttributes({ [attr]: attr })
      else player.removeAttributes(attr)
      emitUpdate()
    },
  })

  /** 「上传本地视频」按钮 trait：属性面板直接选本地视频文件。 */
  const videoUploadTrait = {
    type: 'button' as const,
    name: 'videoUpload',
    text: '上传本地视频',
    full: true,
    command: (_editor: Editor, trait: { component?: Component }) => {
      const component = trait.component
      if (!component) return
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'video/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        if (file.size > 2.5 * 1024 * 1024) {
          Message.warning('视频超过 2.5MB，本地存储可能放不下，建议改用外链地址')
        }
        void fileToDataUrl(file).then((url) => {
          component.addAttributes({ 'data-video-src': url })
          const player = findByClass(component, 'h5-video__player')
          const ph = findByClass(component, 'h5-video__ph')
          if (player) {
            player.addAttributes({ src: url, controls: 'controls' })
            player.addStyle({ display: 'block' })
          }
          if (ph) ph.addStyle({ display: 'none' })
          refreshTraits(component)
        })
      }
      input.click()
    },
  }

  defineComponent(editor, {
    type: 'h5-video',
    label: '视频',
    tagName: 'div',
    className: 'h5-video',
    selectRoot: true,
    droppable: false,
    style: {
      position: 'relative',
      background: '#1D2129',
      aspectRatio: '16 / 9',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      overflow: 'hidden',
    },
    traits: [videoSrcTrait, videoUploadTrait, videoFlagTrait('videoAutoplay', '自动播放', 'autoplay'), videoFlagTrait('videoLoop', '循环播放', 'loop')],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-video__ph'],
        style: {
          display: 'flex',
          'flex-direction': 'column',
          'align-items': 'center',
          'justify-content': 'center',
          gap: '6px',
          color: '#C9CDD4',
          'font-size': '12px',
          width: '100%',
          height: '100%',
        },
        components: [
          lockedChild({
            tagName: 'span',
            content: '▶',
            style: { 'font-size': '30px', color: '#fff', opacity: '0.85', 'line-height': '1' },
          }),
          lockedChild({
            type: 'text',
            tagName: 'span',
            content: '视频占位 · 在右侧属性填视频地址',
            style: { color: '#C9CDD4' },
          }),
        ],
      }),
      lockedChild({
        tagName: 'video',
        classes: ['h5-video__player'],
        attributes: { controls: 'controls' },
        style: { display: 'none', position: 'absolute', inset: '0', width: '100%', height: '100%', background: '#000' },
      }),
    ],
    match: (el) => !!el?.classList?.contains('h5-video'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z"/></svg>`,
      content: { type: 'h5-video' },
    },
  })
}

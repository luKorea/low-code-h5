import type { Component, Editor } from 'grapesjs'
import { Message } from '@arco-design/web-react'
import { defineComponent, editableChild, lockedChild } from './define'
import {
  cssUrl,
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
      editableChild({
        type: 'text',
        tagName: 'div',
        classes: ['h5-stat__value'],
        content: value,
        style: { 'font-size': '20px', 'font-weight': '800', color },
      }),
      editableChild({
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

export function slideNode(text: string, index: number, image?: string) {
  const pair = SLIDE_COLORS[index % SLIDE_COLORS.length] ?? SLIDE_COLORS[0]
  return lockedChild({
    type: 'text',
    tagName: 'div',
    classes: ['h5-carousel__slide'],
    content: text,
    style: {
      ...(image
        ? {
            'background-image': cssUrl(image),
            'background-size': 'cover',
            'background-position': 'center',
          }
        : { background: `linear-gradient(135deg,${pair})` }),
      flex: '0 0 100%',
      width: '100%',
      'scroll-snap-align': 'start',
      height: '176px',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      color: '#fff',
      'font-size': '16px',
      'font-weight': '700',
      'text-shadow': image ? '0 1px 4px rgba(0,0,0,0.45)' : undefined,
    },
  })
}

export type SlideDetail = {
  tag: string
  title: string
  sub: string
}

export function richSlideNode(detail: SlideDetail, index: number, image?: string) {
  const pair = SLIDE_COLORS[index % SLIDE_COLORS.length] ?? SLIDE_COLORS[0]
  return lockedChild({
    tagName: 'div',
    classes: ['h5-carousel__slide'],
    style: {
      ...(image
        ? {
            'background-image': cssUrl(image),
            'background-size': 'cover',
            'background-position': 'center',
          }
        : { background: `linear-gradient(135deg,${pair})` }),
      flex: '0 0 100%',
      width: '100%',
      'scroll-snap-align': 'start',
      height: '176px',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      color: '#fff',
      'text-align': 'center',
      padding: '0 20px',
      'text-shadow': image ? '0 1px 4px rgba(0,0,0,0.45)' : undefined,
    },
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-slide-content'],
        components: [
          ...(detail.tag
            ? [
                lockedChild({
                  type: 'text',
                  tagName: 'div',
                  classes: ['h5-slide-tag'],
                  content: detail.tag,
                }),
              ]
            : []),
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-slide-title'],
            content: detail.title || `Banner ${index + 1}`,
          }),
          ...(detail.sub
            ? [
                lockedChild({
                  type: 'text',
                  tagName: 'div',
                  classes: ['h5-slide-sub'],
                  content: detail.sub,
                }),
              ]
            : []),
        ],
      }),
    ],
  })
}

export function readSlideDetails(component: Component): SlideDetail[] {
  const slides = findAllByClass(component, 'h5-carousel__slide')
  if (!slides.length) return [{ tag: '', title: 'Banner 1', sub: '' }]
  return slides.map((slide, i) => {
    const tagComp = findByClass(slide, 'h5-slide-tag')
    const titleComp = findByClass(slide, 'h5-slide-title')
    const subComp = findByClass(slide, 'h5-slide-sub')
    if (titleComp || tagComp || subComp) {
      return {
        tag: tagComp ? getCompText(tagComp) : '',
        title: titleComp ? getCompText(titleComp) : '',
        sub: subComp ? getCompText(subComp) : '',
      }
    }
    return { tag: '', title: getCompText(slide) || `Banner ${i + 1}`, sub: '' }
  })
}

export function setSlideDetails(component: Component, details: SlideDetail[], customImages?: string[]) {
  const images = customImages ?? readSlideImages(component)
  if (customImages) {
    component.addAttributes({ 'data-slide-images': JSON.stringify(customImages) })
  }
  const existing = findAllByClass(component, 'h5-carousel__slide')
  const list = details.length ? details : [{ tag: '', title: 'Banner 1', sub: '' }]
  const canUpdateInPlace = existing.length === list.length
  if (canUpdateInPlace) {
    list.forEach((d, i) => {
      const slide = existing[i]
      const img = images[i]
      const pair = SLIDE_COLORS[i % SLIDE_COLORS.length] ?? SLIDE_COLORS[0]
      if (img) {
        slide.addStyle({
          'background-image': cssUrl(img),
          'background-size': 'cover',
          'background-position': 'center',
        })
      } else {
        const curStyle = (slide.getStyle() as Record<string, string>) || {}
        if (customImages || (!curStyle.background && !curStyle['background-image'])) {
          slide.addStyle({
            'background-image': '',
            background: `linear-gradient(135deg,${pair})`,
          })
        }
      }
      const tagComp = findByClass(slide, 'h5-slide-tag')
      const titleComp = findByClass(slide, 'h5-slide-title')
      const subComp = findByClass(slide, 'h5-slide-sub')
      if (titleComp) {
        setCompText(titleComp, d.title)
        if (tagComp) setCompText(tagComp, d.tag)
        if (subComp) setCompText(subComp, d.sub)
      } else if (!d.tag && !d.sub) {
        setCompText(slide, d.title)
      } else {
        component.components(
          list.map((item, idx) =>
            item.tag || item.sub ? richSlideNode(item, idx, images[idx]) : slideNode(item.title, idx, images[idx]),
          ),
        )
      }
    })
    return
  }
  component.components(
    list.map((item, i) =>
      item.tag || item.sub ? richSlideNode(item, i, images[i]) : slideNode(item.title, i, images[i]),
    ),
  )
}

export function slideTexts(component: Component): string[] {
  return readSlideDetails(component).map((d) => d.title || 'Banner 1')
}

export function setSlides(component: Component, texts: string[], customImages?: string[]) {
  const images = customImages ?? readSlideImages(component)
  if (customImages) {
    component.addAttributes({ 'data-slide-images': JSON.stringify(customImages) })
  }
  const next = texts.map((text) => text.trim()).filter(Boolean)
  const finalTexts = next.length ? next : ['Banner 1']
  component.components(finalTexts.map((text, i) => slideNode(text, i, images[i])))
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
    selectRoot: true,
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
    selectRoot: true,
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
      imageUploadTrait('itemThumbUpload', '上传缩略图', 'h5-list__thumb'),
      imageUrlTrait('itemThumb', '外链缩略图地址', 'h5-list__thumb'),
    ],
    components: [
      editableChild({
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
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-list__title'],
            content: '条目标题',
            style: { 'font-size': '14px', 'font-weight': '700', color: '#1D2129' },
          }),
          editableChild({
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
    },
    traits: [
      textSlotTrait('productTitle', '标题', 'h5-product__title'),
      textSlotTrait('productPrice', '现价', 'h5-product__price'),
      textSlotTrait('productCompare', '原价', 'h5-product__compare'),
      imageUploadTrait('productImageUpload', '上传商品图', 'h5-product__img'),
      imageUrlTrait('productImage', '外链图片地址', 'h5-product__img'),
    ],
    components: [
      editableChild({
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
          editableChild({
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
              editableChild({
                type: 'text',
                tagName: 'span',
                classes: ['h5-product__price'],
                content: '¥99',
                style: { color: '#F53F3F', 'font-weight': '800', 'font-size': '15px' },
              }),
              editableChild({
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

  // ---------- 轮播图（默认 100% 占满全宽，右侧由可视化帧列表编辑器接管） ----------
  defineComponent(editor, {
    type: 'h5-carousel',
    label: '轮播图',
    tagName: 'div',
    className: 'h5-carousel',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'flex',
      width: '100%',
      'box-sizing': 'border-box',
      'overflow-x': 'auto',
      'scroll-snap-type': 'x mandatory',
      'scroll-behavior': 'smooth',
      '-webkit-overflow-scrolling': 'touch',
      margin: '0',
      'border-radius': '0',
      background: '#1D2129',
    },
    components: [slideNode('Banner 1', 0), slideNode('Banner 2', 1), slideNode('Banner 3', 2)],
    traits: [],
    script: function (this: unknown) {
      // 自动轮播：导出/预览/画布内都会执行，this 即组件元素
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5CarouselInit) return
      root.dataset.h5CarouselInit = '1'
      const getSlides = () =>
        Array.prototype.slice.call(root.querySelectorAll('.h5-carousel__slide')) as HTMLElement[]
      if (getSlides().length < 2) return
      let idx = 0
      let timer: ReturnType<typeof setInterval> | null = null
      const start = () => {
        if (timer) clearInterval(timer)
        timer = setInterval(() => {
          const slides = getSlides()
          if (slides.length < 2) return
          idx = (idx + 1) % slides.length
          root.scrollLeft = slides[idx].offsetLeft - root.offsetLeft
        }, 3000)
      }
      const stop = () => {
        if (timer) {
          clearInterval(timer)
          timer = null
        }
      }
      start()
      root.addEventListener('touchstart', stop, { passive: true })
      root.addEventListener('touchend', start, { passive: true })
      root.addEventListener('touchcancel', start, { passive: true })
      root.addEventListener('mouseenter', stop)
      root.addEventListener('mouseleave', start)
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
      imageUploadTrait('heroImageUpload', '上传背景图'),
      imageUrlTrait('heroImage', '外链背景图地址'),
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
    style: { width: 'auto', 'min-height': '112px', margin: '10px 12px', padding: '18px 16px', 'border-radius': '12px', 'box-sizing': 'border-box', background: 'linear-gradient(135deg,#A81313 0%,#C41818 60%,#8E131C 100%)', 'background-size': 'cover', 'background-position': 'center' },
    traits: [imageUploadTrait('bannerImageUpload', '上传横幅图片'), imageUrlTrait('bannerImage', '外链图片地址')],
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
      imageUploadTrait('mediaImageUpload', '上传配图', 'h5-media__img'),
      imageUrlTrait('mediaImage', '外链图片地址', 'h5-media__img'),
    ],
    components: [
      editableChild({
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
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-media__title'],
            content: '图文混排标题',
            style: { 'font-size': '15px', 'font-weight': '700', color: '#1D2129' },
          }),
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-media__desc'],
            content: '这里是简介文案，可以放一段说明文字，双列展示更紧凑。',
            style: { 'margin-top': '4px', 'font-size': '12px', color: '#86909C', 'line-height': '1.6' },
          }),
          editableChild({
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

  // ---------- 视频（占位 + 可配地址，导出可播放，不双写大体积 Base64） ----------
  const readVideoPlayerSrc = (component: Component): string => {
    const player = findByClass(component, 'h5-video__player')
    return String(
      player?.getAttributes()?.src || component.getAttributes()?.['data-video-src'] || '',
    )
  }

  const writeVideoPlayerSrc = (component: Component, url: string) => {
    const player = findByClass(component, 'h5-video__player')
    const ph = findByClass(component, 'h5-video__ph')
    if (url.startsWith('data:')) {
      component.removeAttributes('data-video-src')
    } else if (url) {
      component.addAttributes({ 'data-video-src': url })
    } else {
      component.removeAttributes('data-video-src')
    }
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
  }

  const videoSrcTrait = {
    type: 'text' as const,
    name: 'videoSrc',
    label: '外链视频地址',
    placeholder: 'https://…（mp4 / webm / ogg 直链）',
    getValue: ({ component }: { component: Component }) => {
      const raw = readVideoPlayerSrc(component)
      return raw.startsWith('data:') ? '' : raw
    },
    setValue: ({ component, value, emitUpdate }: SlotProps) => {
      const url = String(value ?? '').trim()
      const cur = readVideoPlayerSrc(component)
      if (!url && cur.startsWith('data:')) return
      writeVideoPlayerSrc(component, url)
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
        if (file.size > 15 * 1024 * 1024) {
          Message.warning('本地视频请控制在 15MB 以内，大视频建议使用 https 直链')
          return
        }
        if (file.size > 2.5 * 1024 * 1024) {
          Message.warning('视频体积较大，已自动通过 IndexedDB 扩容存储')
        }
        void fileToDataUrl(file).then((url) => {
          writeVideoPlayerSrc(component, url)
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
    traits: [videoUploadTrait, videoSrcTrait, videoFlagTrait('videoAutoplay', '自动播放', 'autoplay'), videoFlagTrait('videoLoop', '循环播放', 'loop')],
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
        attributes: { controls: 'controls', playsinline: 'playsinline' },
        style: { display: 'none', position: 'absolute', inset: '0', width: '100%', height: '100%', background: '#000' },
      }),
    ],
    script: function (this: unknown) {
      var root = this as unknown as HTMLElement
      if (!root || root.dataset.h5VideoInit) return
      root.dataset.h5VideoInit = '1'
      var ph = root.querySelector('.h5-video__ph') as HTMLElement | null
      var player = root.querySelector('.h5-video__player') as HTMLVideoElement | null
      if (!player) return
      var initialSrc = root.getAttribute('data-video-src') || player.getAttribute('src') || ''
      if (initialSrc && player.hasAttribute('autoplay') && !player.getAttribute('src')) {
        player.setAttribute('src', initialSrc)
      }
      if (ph) {
        ph.style.cursor = 'pointer'
        ph.addEventListener('click', function () {
          var src = root.getAttribute('data-video-src') || player!.getAttribute('src') || ''
          if (!src) return
          if (!player!.getAttribute('src')) player!.setAttribute('src', src)
          ph!.style.display = 'none'
          player!.style.display = 'block'
          var p = player!.play()
          if (p && typeof p.catch === 'function') p.catch(function () {})
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-video'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z"/></svg>`,
      content: { type: 'h5-video' },
    },
  })

  // ---------- 倒计时秒杀组件 (h5-countdown) ----------
  defineComponent(editor, {
    type: 'h5-countdown',
    label: '限时倒计时',
    tagName: 'div',
    className: 'h5-countdown',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      padding: '14px 16px',
      background: 'linear-gradient(135deg, #1D2129 0%, #272E3B 100%)',
      'border-radius': '12px',
      color: '#fff',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      'box-shadow': '0 4px 12px rgba(0,0,0,0.12)',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-countdown__title'],
        style: { 'font-size': '13px', 'font-weight': '700', color: '#FFECE8', display: 'flex', 'align-items': 'center', gap: '4px' },
        content: '⚡ 距特惠活动截止仅剩',
      }),
      lockedChild({
        tagName: 'div',
        classes: ['h5-countdown__digits'],
        style: { display: 'flex', 'align-items': 'center', gap: '4px', 'font-size': '12px', color: '#C9CDD4' },
        components: [
          lockedChild({
            tagName: 'span',
            classes: ['h5-countdown__num', 'h5-cd__d'],
            style: { background: '#F53F3F', color: '#fff', padding: '3px 6px', 'border-radius': '4px', 'font-weight': '800', 'font-size': '13px' },
            content: '02',
          }),
          lockedChild({ tagName: 'span', content: '天' }),
          lockedChild({
            tagName: 'span',
            classes: ['h5-countdown__num', 'h5-cd__h'],
            style: { background: '#F53F3F', color: '#fff', padding: '3px 6px', 'border-radius': '4px', 'font-weight': '800', 'font-size': '13px' },
            content: '18',
          }),
          lockedChild({ tagName: 'span', content: '时' }),
          lockedChild({
            tagName: 'span',
            classes: ['h5-countdown__num', 'h5-cd__m'],
            style: { background: '#F53F3F', color: '#fff', padding: '3px 6px', 'border-radius': '4px', 'font-weight': '800', 'font-size': '13px' },
            content: '45',
          }),
          lockedChild({ tagName: 'span', content: '分' }),
          lockedChild({
            tagName: 'span',
            classes: ['h5-countdown__num', 'h5-cd__s'],
            style: { background: '#F53F3F', color: '#fff', padding: '3px 6px', 'border-radius': '4px', 'font-weight': '800', 'font-size': '13px' },
            content: '32',
          }),
          lockedChild({ tagName: 'span', content: '秒' }),
        ],
      }),
    ],
    script: function (this: unknown) {
      var root = this as unknown as HTMLElement
      if (!root || root.dataset.h5CdInit) return
      root.dataset.h5CdInit = '1'
      var dEl = root.querySelector('.h5-cd__d') as HTMLElement | null
      var hEl = root.querySelector('.h5-cd__h') as HTMLElement | null
      var mEl = root.querySelector('.h5-cd__m') as HTMLElement | null
      var sEl = root.querySelector('.h5-cd__s') as HTMLElement | null
      var fallbackTime = Date.now() + 2 * 24 * 3600 * 1000 + 18 * 3600 * 1000 + 45 * 60 * 1000
      var resolveTarget = function () {
        var raw = root.getAttribute('data-deadline') || ''
        if (raw) {
          var parsed = new Date(raw).getTime()
          if (!isNaN(parsed)) return parsed
        }
        return fallbackTime
      }
      var tick = function () {
        var targetTime = resolveTarget()
        var remain = Math.max(0, Math.floor((targetTime - Date.now()) / 1000))
        var d = Math.floor(remain / 86400)
        var h = Math.floor((remain % 86400) / 3600)
        var m = Math.floor((remain % 3600) / 60)
        var s = remain % 60
        var pad = function (n: number) {
          return (n < 10 ? '0' : '') + n
        }
        if (dEl) dEl.textContent = pad(d)
        if (hEl) hEl.textContent = pad(h)
        if (mEl) mEl.textContent = pad(m)
        if (sEl) sEl.textContent = pad(s)
      }
      tick()
      setInterval(tick, 1000)
    },
    match: (el) => !!el?.classList?.contains('h5-countdown'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 20c4.4 0 8-3.6 8-8s-3.6-8-8-8-8 3.6-8 8 3.6 8 8 8m0-18c5.5 0 10 4.5 10 10s-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2m.5 5v5.2l4.5 2.7-.8 1.2-5.2-3.1V7h1.5z"/></svg>`,
      content: { type: 'h5-countdown' },
    },
  })

  // ---------- 大促专享神券 (h5-coupon) ----------
  defineComponent(editor, {
    type: 'h5-coupon',
    label: '营销优惠券',
    tagName: 'div',
    className: 'h5-coupon',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      padding: '12px 14px',
      background: 'linear-gradient(135deg, #FFF1F0 0%, #FFF7E8 100%)',
      border: '1px dashed #F53F3F',
      'border-radius': '10px',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      gap: '12px',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-coupon__left'],
        style: { display: 'flex', 'flex-direction': 'column', 'align-items': 'center', 'flex-shrink': '0' },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-coupon__amount'],
            style: { 'font-size': '24px', 'font-weight': '800', color: '#F53F3F', 'line-height': '1' },
            content: '¥50',
          }),
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-coupon__limit'],
            style: { 'font-size': '11px', color: '#86909C', 'margin-top': '4px' },
            content: '满 299 可用',
          }),
        ],
      }),
      lockedChild({
        tagName: 'div',
        classes: ['h5-coupon__center'],
        style: { flex: '1', 'min-width': '0', 'border-left': '1px dashed #FFCCC7', 'padding-left': '12px' },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-coupon__name'],
            style: { 'font-size': '13px', 'font-weight': '700', color: '#1D2129' },
            content: '大促限定专享立减券',
          }),
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-coupon__desc'],
            style: { 'font-size': '11px', color: '#86909C', 'margin-top': '3px' },
            content: '全场商品通用 · 数量有限领完即止',
          }),
        ],
      }),
      lockedChild({
        tagName: 'button',
        classes: ['h5-coupon__btn', 'arco-btn', 'arco-btn-primary'],
        attributes: { type: 'button' },
        style: {
          background: '#F53F3F',
          color: '#fff',
          border: 'none',
          padding: '6px 14px',
          'border-radius': '999px',
          'font-size': '12px',
          'font-weight': '600',
          cursor: 'pointer',
          'white-space': 'nowrap',
          'flex-shrink': '0',
        },
        content: '立即领取',
      }),
    ],
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5CouponInit) return
      root.dataset.h5CouponInit = '1'
      const btn = root.querySelector('.h5-coupon__btn') as HTMLElement | null
      if (btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault()
          if (!btn || btn.classList.contains('is-received')) return
          btn.classList.add('is-received')
          btn.textContent = '已领取'
          btn.style.background = '#86909C'
          const toast = document.createElement('div')
          toast.className = 'h5-runtime-toast is-show'
          toast.textContent = '领取成功！已放入您的卡券包'
          document.body.appendChild(toast)
          setTimeout(function() { toast.remove() }, 1800)
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-coupon'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21 10c-1.1 0-2-.9-2-2s.9-2 2-2V4H3v2c1.1 0 2 .9 2 2s-.9 2-2 2v4c1.1 0 2 .9 2 2s-.9 2-2 2v2h18v-2c-1.1 0-2-.9-2-2s.9-2 2-2v-4m0-4.5c-.8.4-1.5 1.1-1.8 2-.3.9-.3 1.9 0 2.8.3.9 1 1.6 1.8 2v1.5H3v-1.5c.8-.4 1.5-1.1 1.8-2 .3-.9.3-1.9 0-2.8-.3-.9-1-1.6-1.8-2V5.5h18z"/></svg>`,
      content: { type: 'h5-coupon' },
    },
  })

  // ---------- 吸底悬浮快捷转化栏 (h5-fixed-bottom) ----------
  defineComponent(editor, {
    type: 'h5-fixed-bottom',
    label: '吸底悬浮栏',
    tagName: 'div',
    className: 'h5-fixed-bottom',
    selectRoot: true,
    droppable: false,
    style: {
      position: 'fixed',
      bottom: '0',
      left: '0',
      right: '0',
      width: '100%',
      background: 'rgba(255, 255, 255, 0.96)',
      'backdrop-filter': 'blur(12px)',
      '-webkit-backdrop-filter': 'blur(12px)',
      'border-top': '1px solid #E5E6EB',
      'z-index': '999',
      display: 'flex',
      'align-items': 'center',
      padding: '10px 14px calc(10px + max(24px, env(safe-area-inset-bottom, 0px)))',
      'box-shadow': '0 -3px 14px rgba(0,0,0,0.08)',
      gap: '12px',
      'box-sizing': 'border-box',
      margin: '0',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-fixed-actions'],
        style: { display: 'flex', gap: '16px', color: '#4E5969', 'font-size': '11px', 'text-align': 'center' },
        components: [
          lockedChild({
            tagName: 'div',
            classes: ['h5-fixed-act-item'],
            style: { cursor: 'pointer', display: 'flex', 'flex-direction': 'column', 'align-items': 'center' },
            components: [
              lockedChild({ tagName: 'span', classes: ['h5-fixed-act-icon'], style: { 'font-size': '16px' }, content: '💬' }),
              lockedChild({ tagName: 'span', classes: ['h5-fixed-act-label'], content: '客服' }),
            ],
          }),
          lockedChild({
            tagName: 'div',
            classes: ['h5-fixed-act-item'],
            style: { cursor: 'pointer', display: 'flex', 'flex-direction': 'column', 'align-items': 'center' },
            components: [
              lockedChild({ tagName: 'span', classes: ['h5-fixed-act-icon'], style: { 'font-size': '16px' }, content: '⭐' }),
              lockedChild({ tagName: 'span', classes: ['h5-fixed-act-label'], content: '收藏' }),
            ],
          }),
        ],
      }),
      lockedChild({
        tagName: 'button',
        classes: ['h5-fixed-btn', 'arco-btn', 'arco-btn-primary'],
        attributes: { type: 'button' },
        style: {
          flex: '1',
          height: '40px',
          background: 'linear-gradient(135deg, #FF7D00 0%, #F53F3F 100%)',
          color: '#ffffff',
          border: 'none',
          'border-radius': '999px',
          'font-size': '14px',
          'font-weight': '700',
          cursor: 'pointer',
        },
        content: '立即报名抢购',
      }),
    ],
    script: function (this: unknown) {
      var root = this as unknown as HTMLElement
      if (!root || root.dataset.h5FixedInit) return
      root.dataset.h5FixedInit = '1'
      var btn = root.querySelector('.h5-fixed-btn') as HTMLElement | null
      if (btn) {
        btn.addEventListener('click', function(e) {
          if (btn!.getAttribute('data-h5-action')) return
          e.preventDefault()
          var form = document.querySelector('.h5-form, #h5-form')
          if (form) form.scrollIntoView({ behavior: 'smooth' })
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-fixed-bottom'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 18h16v2H4v-2m0-4h16v2H4v-2m14-8v5l-6-4.5L6 11V6h12z"/></svg>`,
      content: { type: 'h5-fixed-bottom' },
    },
  })

  // ---------- FAQ 规则折叠面板 (h5-collapse) ----------
  defineComponent(editor, {
    type: 'h5-collapse',
    label: '折叠规则问答',
    tagName: 'div',
    className: 'h5-collapse',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      background: '#ffffff',
      border: '1px solid #E5E6EB',
      'border-radius': '10px',
      overflow: 'hidden',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-collapse__head'],
        style: {
          padding: '12px 14px',
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'space-between',
          cursor: 'pointer',
          background: '#F7F8FA',
          'user-select': 'none',
        },
        components: [
          lockedChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-collapse__title'],
            style: { 'font-size': '13px', 'font-weight': '600', color: '#1D2129' },
            content: '📌 活动规则与常见疑问解答',
          }),
          lockedChild({
            tagName: 'span',
            classes: ['h5-collapse__arrow'],
            style: { 'font-size': '12px', color: '#86909C', transition: 'transform 0.2s ease' },
            content: '▼',
          }),
        ],
      }),
      lockedChild({
        tagName: 'div',
        classes: ['h5-collapse__body'],
        style: {
          padding: '12px 14px',
          'font-size': '12px',
          color: '#4E5969',
          'line-height': '1.7',
          'border-top': '1px solid #E5E6EB',
          display: 'block',
        },
        content: '1. 优惠券领取后 3 日内有效，每单限用一张；\n2. 活动限定礼品数量有限，先到先得；\n3. 如需退换请联系在线客服处理。',
      }),
    ],
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5CollapseInit) return
      root.dataset.h5CollapseInit = '1'
      const head = root.querySelector('.h5-collapse__head') as HTMLElement | null
      const body = root.querySelector('.h5-collapse__body') as HTMLElement | null
      const arrow = root.querySelector('.h5-collapse__arrow') as HTMLElement | null
      if (head && body) {
        head.addEventListener('click', function() {
          if (!body) return
          const isOpen = body.style.display !== 'none'
          body.style.display = isOpen ? 'none' : 'block'
          if (arrow) arrow.style.transform = isOpen ? 'rotate(-90deg)' : 'rotate(0deg)'
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-collapse'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 4h18v2H3V4m0 7h18v2H3v-2m0 7h18v2H3v-2z"/></svg>`,
      content: { type: 'h5-collapse' },
    },
  })

  // ---------- 顶部吸顶导航栏 (h5-nav) ----------
  defineComponent(editor, {
    type: 'h5-nav',
    label: '吸顶导航栏',
    tagName: 'nav',
    className: 'h5-nav',
    selectRoot: true,
    droppable: false,
    style: {
      position: 'sticky',
      top: '0',
      'z-index': '50',
      display: 'flex',
      'align-items': 'flex-end',
      'min-height': '94px',
      padding: '54px 8px 0',
      background: 'rgba(255, 255, 255, 0.95)',
      'backdrop-filter': 'blur(12px)',
      '-webkit-backdrop-filter': 'blur(12px)',
      'border-bottom': '1px solid #E5E6EB',
    },
    traits: [],
    components: [
      editableChild({
        type: 'text',
        tagName: 'a',
        classes: ['h5-nav__item', 'is-active'],
        attributes: { href: '#home' },
        content: '活动主场',
      }),
      editableChild({
        type: 'text',
        tagName: 'a',
        classes: ['h5-nav__item'],
        attributes: { href: '#gifts' },
        content: '精选好礼',
      }),
      editableChild({
        type: 'text',
        tagName: 'a',
        classes: ['h5-nav__item'],
        attributes: { href: '#events' },
        content: '福利规则',
      }),
    ],
    match: (el) => !!el?.classList?.contains('h5-nav'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 6h18v2H3V6m0 5h6v2H3v-2m8 0h10v2H11v-2m-8 5h18v2H3v-2z"/></svg>`,
      content: { type: 'h5-nav' },
    },
  })

  // ---------- 快捷交互金刚区 (h5-action-grid) ----------
  const actionCardNode = (title: string, desc: string, action: string, extraAttrs: Record<string, string>) =>
    editableChild({
      tagName: 'a',
      classes: ['h5-btn', 'h5-action-card'],
      attributes: { 'data-h5-action': action, ...extraAttrs },
      style: {
        display: 'flex',
        'flex-direction': 'column',
        'align-items': 'center',
        'justify-content': 'center',
        padding: '14px 10px',
        background: '#ffffff',
        'border-radius': '12px',
        border: '1px solid #E5E6EB',
        'text-decoration': 'none',
        cursor: 'pointer',
      },
      components: [
        editableChild({
          type: 'text',
          tagName: 'span',
          classes: ['h5-action-card__title'],
          content: title,
          style: { 'font-size': '13px', 'font-weight': '700', color: '#1D2129' },
        }),
        editableChild({
          type: 'text',
          tagName: 'span',
          classes: ['h5-action-card__desc'],
          content: desc,
          style: { 'font-size': '11px', color: '#86909C', 'margin-top': '2px' },
        }),
      ],
    })

  defineComponent(editor, {
    type: 'h5-action-grid',
    label: '快捷金刚区',
    tagName: 'div',
    className: 'h5-action-grid',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'grid',
      'grid-template-columns': 'repeat(2, 1fr)',
      gap: '10px',
      padding: '0 12px',
      margin: '10px 0',
    },
    traits: [],
    components: [
      actionCardNode('领 50 元礼券', '点击弹窗领取', 'modal', {
        'data-modal-title': '专属 50 元礼遇券',
        'data-modal-content': '恭喜获得 50 元礼券！全场满 199 元即可抵扣。',
      }),
      actionCardNode('复制专属口令', '写入剪贴板', 'copy', {
        'data-copy-text': 'VIP-2026-GIFT',
        'data-copy-toast': '已成功复制专属口令！',
      }),
      actionCardNode('客服咨询热线', '一键调起拨号', 'tel', {
        'data-tel': '400-888-2026',
        href: 'tel:400-888-2026',
      }),
      actionCardNode('直达报名表单', '平滑滚动定位', 'scroll', {
        'data-scroll-target': '.h5-form',
      }),
    ],
    match: (el) => !!el?.classList?.contains('h5-action-grid'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 3h8v8H3V3m2 2v4h4V5H5m8-2h8v8h-8V3m2 2v4h4V5h-4M3 13h8v8H3v-8m2 2v4h4v-4H5m8-2h8v8h-8v-8m2 2v4h4v-4h-4z"/></svg>`,
      content: { type: 'h5-action-grid' },
    },
  })
}

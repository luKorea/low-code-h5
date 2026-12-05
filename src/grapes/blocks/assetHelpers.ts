import type { Component, Editor } from 'grapesjs'
import { Message } from '@arco-design/web-react'
import { cssUrl } from './shared'
import { readSlideDetails, readSlideImages, setSlideDetails } from './display'
import { findAllByClass } from './text'

export function applyImageToComponent(editor: Editor, src: string, target?: Component | null) {
  const IMG_FIT = { width: '100%', 'max-width': '100%', display: 'block', height: 'auto' }
  const sel = target || editor.getSelected()

  // 1. 如果目标是 image 组件
  if (sel && (String(sel.get('type')) === 'image' || sel.get('tagName') === 'img')) {
    sel.set('src', src)
    sel.addAttributes({ src })
    sel.addStyle(IMG_FIT)
    editor.trigger('component:toggled')
    Message.success('已更换图片')
    return
  }

  // 2. 如果目标是带背景图的组件（商品卡背景图/Banner）
  if (sel) {
    const findBg = (comp: Component): Component | undefined => {
      if ((comp.getAttributes?.() || {})['data-img-target'] === 'bg') return comp
      let hit: Component | undefined
      comp.components()?.forEach?.((c: Component) => {
        if (!hit) hit = findBg(c)
      })
      return hit
    }
    const bgComp = findBg(sel)
    if (bgComp) {
      bgComp.addStyle({
        'background-image': cssUrl(src),
        'background-size': 'cover',
        'background-position': 'center',
      })
      editor.trigger('component:toggled')
      Message.success('已更换组件背景图')
      return
    }
  }

  // 3. 如果是轮播图（保留富文本三段式结构）
  if (sel && String(sel.get('type')) === 'h5-carousel') {
    const slides = findAllByClass(sel, 'h5-carousel__slide')
    if (slides.length > 0) {
      const images = readSlideImages(sel)
      const details = readSlideDetails(sel)
      const firstEmpty = images.findIndex((u) => !u)
      const targetIdx = firstEmpty >= 0 ? Math.min(firstEmpty, slides.length - 1) : 0
      const next = [...images]
      while (next.length < slides.length) next.push('')
      next[targetIdx] = src
      setSlideDetails(sel, details, next)
      editor.trigger('component:toggled')
      Message.success(`已应用到轮播第 ${targetIdx + 1} 帧`)
      return
    }
  }

  // 4. 没有选中或非图片组件：追加插入一张新图片到 .h5-page 容器末尾
  const wrapper = editor.getWrapper()
  if (!wrapper) {
    editor.addComponents({ type: 'image', attributes: { src }, style: IMG_FIT })
    Message.success('图片已插入页面')
    return
  }
  let page: Component | undefined
  wrapper.components().forEach((c: Component) => {
    if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
  })
  const dest: Component = page || wrapper
  const added = dest.append({ type: 'image', attributes: { src }, style: IMG_FIT })
  const comp = Array.isArray(added) ? added[0] : added
  if (comp && typeof comp.addStyle === 'function') {
    comp.addStyle(IMG_FIT)
  }
  Message.success('图片已插入页面')
}

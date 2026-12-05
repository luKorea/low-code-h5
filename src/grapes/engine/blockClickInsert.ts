import type { Component, Editor } from 'grapesjs'
import { Message } from '@arco-design/web-react'

/**
 * 为左侧物料卡片赋能「拖拽 + 单击插入」双模交互：
 * - 按住拖动超过 5px：保持 GrapesJS 原生自由拖拽落位；
 * - 轻点单击卡片：自动读取对应 Block 内容，追加到当前选中组件后方（或 .h5-page 末尾），并自动选中与滚动居中。
 */
export function installBlockClickInsert(editor: Editor, blocksRoot: HTMLElement): () => void {
  let downPos: { x: number; y: number; el: HTMLElement } | null = null

  const findBlockModelByEl = (cardEl: HTMLElement) => {
    const labelText = (cardEl.querySelector('.gjs-block-label')?.textContent || cardEl.textContent || '').trim()
    if (!labelText) return null
    const all = editor.BlockManager.getAll() as unknown as {
      find?: (fn: (b: { get: (k: string) => unknown }) => boolean) => { get: (k: string) => unknown } | undefined
      models?: { get: (k: string) => unknown }[]
    }
    const list = Array.isArray(all?.models) ? all.models : []
    return (
      list.find((b) => String(b.get('label') || '').trim() === labelText) ||
      all.find?.((b) => String(b.get('label') || '').trim() === labelText) ||
      null
    )
  }

  const insertBlockContent = (content: unknown, label: string) => {
    if (!content) return
    const sel = editor.getSelected()
    const wrapper = editor.getWrapper()
    let page: Component | undefined
    wrapper?.components().forEach((c: Component) => {
      if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
    })
    const host = page || wrapper
    if (!host) return

    let added: Component | Component[] | undefined
    const parent = sel?.parent?.()
    if (sel && parent && parent === host) {
      const siblings = parent.components()
      let idx = -1
      siblings.forEach((sib: Component, i: number) => {
        if (sib === sel) idx = i
      })
      if (idx >= 0) {
        added = parent.append(content as never, { at: idx + 1 })
      }
    }

    if (!added) {
      added = host.append(content as never)
    }

    const comp = Array.isArray(added) ? added[0] : added
    if (comp) {
      editor.select(comp)
      setTimeout(() => {
        comp.getEl?.()?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      }, 40)
      Message.success(`已添加「${label}」`)
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    const card = (e.target as HTMLElement | null)?.closest('.gjs-block') as HTMLElement | null
    if (!card) return
    downPos = { x: e.clientX, y: e.clientY, el: card }
  }

  const onPointerUp = (e: PointerEvent) => {
    if (!downPos) return
    const prev = downPos
    downPos = null
    const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y)
    if (dist > 5) return // 发生了拖拽移动，交给 Grapes 原生拖放
    const card = (e.target as HTMLElement | null)?.closest('.gjs-block') as HTMLElement | null
    if (!card || card !== prev.el) return
    const model = findBlockModelByEl(card)
    if (!model) return
    const label = String(model.get('label') || '组件')
    insertBlockContent(model.get('content'), label)
  }

  blocksRoot.addEventListener('pointerdown', onPointerDown)
  blocksRoot.addEventListener('pointerup', onPointerUp)
  return () => {
    blocksRoot.removeEventListener('pointerdown', onPointerDown)
    blocksRoot.removeEventListener('pointerup', onPointerUp)
  }
}

import { useEffect, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Message } from '@arco-design/web-react'
import {
  IconArrowDown,
  IconArrowUp,
  IconCopy,
  IconDelete,
  IconStar,
  IconUp,
  IconBrush,
} from '@arco-design/web-react/icon'
import { addSavedBlock } from '@/grapes/persistence/savedBlocks'
import { selectRootTarget } from '@/grapes/blocks/define'

type Props = {
  editor: Editor | null
  ready: boolean
  onSavedBlockAdded?: () => void
}

type MenuState = {
  x: number
  y: number
  comp: Component
  label: string
}

export function CanvasContextMenu({ editor, ready, onSavedBlockAdded }: Props) {
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [copiedStyle, setCopiedStyle] = useState<Record<string, string> | null>(null)

  useEffect(() => {
    if (!editor || !ready) return

    const closeMenu = () => setMenu(null)

    const attachFrameMenu = () => {
      const doc = editor.Canvas.getDocument()
      const frameEl = editor.Canvas.getFrameEl()
      if (!doc || !frameEl) return

      const onContextMenu = (e: MouseEvent) => {
        const hitEl = e.target as HTMLElement | null
        if (!hitEl) return
        e.preventDefault()

        // 定位对应的 Grapes 组件实例
        let targetComp: Component | null = null
        let curEl: HTMLElement | null = hitEl
        while (curEl && curEl !== doc.body) {
          const maybe = (curEl as unknown as { __gjsv?: { model?: Component } }).__gjsv?.model
          if (maybe) {
            targetComp = maybe
            break
          }
          curEl = curEl.parentElement
        }
        if (!targetComp) targetComp = editor.getSelected() || editor.getWrapper() || null
        if (!targetComp) return

        // 若命中原子组件内部锁定节点，自动提升到业务根组件
        if (targetComp.get('selectable') === false) {
          targetComp = selectRootTarget(targetComp) || targetComp
        }

        editor.select(targetComp)

        const rect = frameEl.getBoundingClientRect()
        const scaleX = frameEl.offsetWidth ? rect.width / frameEl.offsetWidth : 1
        const scaleY = frameEl.offsetHeight ? rect.height / frameEl.offsetHeight : 1
        const rawX = rect.left + e.clientX * scaleX
        const rawY = rect.top + e.clientY * scaleY
        const menuW = 196
        const menuH = 264
        const x = Math.min(rawX, window.innerWidth - menuW - 12)
        const y = Math.min(rawY, window.innerHeight - menuH - 12)
        const label = String(targetComp.get('name') || targetComp.get('tagName') || '组件')

        setMenu({ x, y, comp: targetComp, label })
      }

      doc.addEventListener('contextmenu', onContextMenu)
      doc.addEventListener('click', closeMenu)
      return () => {
        doc.removeEventListener('contextmenu', onContextMenu)
        doc.removeEventListener('click', closeMenu)
      }
    }

    let cleanupFrame = attachFrameMenu()
    const onFrameLoad = () => {
      cleanupFrame?.()
      cleanupFrame = attachFrameMenu()
    }

    editor.on('canvas:frame:load', onFrameLoad)
    window.addEventListener('click', closeMenu)
    window.addEventListener('keydown', closeMenu)
    return () => {
      cleanupFrame?.()
      editor.off('canvas:frame:load', onFrameLoad)
      window.removeEventListener('click', closeMenu)
      window.removeEventListener('keydown', closeMenu)
    }
  }, [editor, ready])

  if (!menu || !editor) return null

  const { comp, label } = menu
  const isRoot =
    String(comp.get('type') || '') === 'wrapper' ||
    (comp.getClasses?.() || []).includes('h5-page')

  const runAndClose = (fn: () => void) => {
    fn()
    setMenu(null)
  }

  const moveSibling = (delta: -1 | 1) => {
    const parent = comp.parent?.()
    if (!parent) return
    const list: Component[] = []
    parent.components().forEach((c: Component) => list.push(c))
    const idx = list.indexOf(comp)
    const nextIdx = idx + delta
    if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return
    comp.move(parent, { at: delta > 0 ? nextIdx + 1 : nextIdx })
  }

  return (
    <div
      className="studio-context-menu"
      style={{ left: menu.x, top: menu.y }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="studio-context-menu__head">{label}</div>

      {!isRoot && comp.parent?.() && (
        <button
          type="button"
          className="studio-context-menu__item"
          onClick={() =>
            runAndClose(() => {
              const p = comp.parent?.()
              if (p) editor.select(p)
            })
          }
        >
          <IconUp />
          <span>选中父级容器</span>
        </button>
      )}

      {!isRoot && (
        <>
          <button
            type="button"
            className="studio-context-menu__item"
            onClick={() => runAndClose(() => moveSibling(-1))}
          >
            <IconArrowUp />
            <span>上移一层</span>
          </button>
          <button
            type="button"
            className="studio-context-menu__item"
            onClick={() => runAndClose(() => moveSibling(1))}
          >
            <IconArrowDown />
            <span>下移一层</span>
          </button>
          <button
            type="button"
            className="studio-context-menu__item"
            onClick={() =>
              runAndClose(() => {
                const parent = comp.parent?.()
                if (!parent) return
                const list: Component[] = []
                parent.components().forEach((c: Component) => list.push(c))
                const idx = list.indexOf(comp)
                const cloned = comp.clone()
                parent.append(cloned, { at: idx >= 0 ? idx + 1 : undefined })
                editor.select(cloned)
                Message.success(`已复制「${label}」`)
              })
            }
          >
            <IconCopy />
            <span>克隆复制组件</span>
          </button>
        </>
      )}

      <div className="studio-context-menu__sep" />

      <button
        type="button"
        className="studio-context-menu__item"
        onClick={() =>
          runAndClose(() => {
            setCopiedStyle({ ...((comp.getStyle() || {}) as Record<string, string>) })
            Message.success('已复制组件样式')
          })
        }
      >
        <IconBrush />
        <span>复制当前样式</span>
      </button>

      <button
        type="button"
        className="studio-context-menu__item"
        disabled={!copiedStyle}
        onClick={() =>
          runAndClose(() => {
            if (!copiedStyle) return
            comp.addStyle(copiedStyle)
            Message.success('已粘贴组件样式')
          })
        }
      >
        <IconBrush />
        <span>粘贴样式到此</span>
      </button>

      {!isRoot && (
        <>
          <button
            type="button"
            className="studio-context-menu__item"
            onClick={() =>
              runAndClose(() => {
                void addSavedBlock({
                  name: `${label} 收藏`,
                  html: comp.toHTML(),
                }).then((saved) => {
                  if (saved) {
                    window.dispatchEvent(new CustomEvent('h5:saved-blocks-updated'))
                    onSavedBlockAdded?.()
                    Message.success(`已收藏「${saved.name}」到左侧我的收藏`)
                  }
                })
              })
            }
          >
            <IconStar />
            <span>收藏到我的区块</span>
          </button>

          <div className="studio-context-menu__sep" />

          <button
            type="button"
            className="studio-context-menu__item is-danger"
            onClick={() =>
              runAndClose(() => {
                comp.remove()
                Message.success(`已删除「${label}」`)
              })
            }
          >
            <IconDelete />
            <span>删除组件</span>
          </button>
        </>
      )}
    </div>
  )
}

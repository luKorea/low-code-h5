import { useMemo, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import { Modal, Message } from '@arco-design/web-react'
import {
  IconApps,
  IconCode,
  IconDesktop,
  IconEye,
  IconLaunch,
  IconMobile,
  IconMoon,
  IconSearch,
  IconSettings,
  IconSun,
  IconUnorderedList,
} from '@arco-design/web-react/icon'
import { STUDIO_TEMPLATES, type TemplateMeta } from '@/grapes/templates/registry'
import type { DeviceId } from '@/grapes/ui/useGrapesEditor'

type CommandItem = {
  id: string
  group: string
  title: string
  subtitle: string
  icon: React.ReactNode
  run: () => void
}

type Props = {
  visible: boolean
  onClose: () => void
  editor: Editor | null
  studioTheme: 'light' | 'dark'
  onToggleTheme: () => void
  foldLine: boolean
  onToggleFoldLine: () => void
  onDevice: (d: DeviceId) => void
  onApplyTemplate: (tpl: TemplateMeta, mode: 'switch' | 'new') => void
  onOpenTemplates: () => void
  onOpenSettings: () => void
  onOpenLogic: () => void
  onOpenQr: () => void
  onPreview: () => void
  onExportHtml: () => void
  onExportJson: () => void
}

function insertBlockFromPalette(editor: Editor, content: unknown, label: string) {
  const wrapper = editor.getWrapper()
  let page: Component | undefined
  wrapper?.components().forEach((c: Component) => {
    if (!page && (c.getClasses?.() || []).includes('h5-page')) page = c
  })
  const host = page || wrapper
  if (!host) return
  const added = host.append(content as never)
  const comp = Array.isArray(added) ? added[0] : added
  if (comp) {
    editor.select(comp)
    setTimeout(() => {
      comp.getEl?.()?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
    }, 40)
    Message.success(`已插入「${label}」`)
  }
}

export function CommandPaletteModal({
  visible,
  onClose,
  editor,
  studioTheme,
  onToggleTheme,
  foldLine,
  onToggleFoldLine,
  onDevice,
  onApplyTemplate,
  onOpenTemplates,
  onOpenSettings,
  onOpenLogic,
  onOpenQr,
  onPreview,
  onExportHtml,
  onExportJson,
}: Props) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)

  const commands = useMemo<CommandItem[]>(() => {
    if (!visible) return []
    const list: CommandItem[] = [
      {
        id: 'act-templates',
        group: '工作台动作',
        title: '打开模板中心（含数据大屏/秒杀/峰会）',
        subtitle: '浏览全部 8 套多场景行业模板',
        icon: <IconApps />,
        run: onOpenTemplates,
      },
      {
        id: 'act-theme',
        group: '工作台动作',
        title: studioTheme === 'light' ? '切换为沉浸深色工作台 (Dark Mode)' : '切换为清爽浅色工作台 (Light Mode)',
        subtitle: '仅切换编辑器外壳明暗，不影响画布内 H5 页面配色',
        icon: studioTheme === 'light' ? <IconMoon /> : <IconSun />,
        run: onToggleTheme,
      },
      {
        id: 'act-fold',
        group: '工作台动作',
        title: foldLine ? '隐藏手机首屏折叠参考线' : '开启手机首屏折叠参考线 (667px)',
        subtitle: '辅助判断核心转化按钮是否落在首屏内',
        icon: <IconMobile />,
        run: onToggleFoldLine,
      },
      {
        id: 'dev-mobile',
        group: '视口切换',
        title: '切换为手机视口 (375 × 812)',
        subtitle: '标准移动端 H5 视图',
        icon: <IconMobile />,
        run: () => onDevice('mobile'),
      },
      {
        id: 'dev-desktop',
        group: '视口切换',
        title: '切换为桌面/数据大屏视口 (1024 × 768)',
        subtitle: '适合数据驾驶舱与宽屏看板编辑',
        icon: <IconDesktop />,
        run: () => onDevice('desktop'),
      },
      {
        id: 'act-preview',
        group: '预览与交付',
        title: '在新标签页打开多视口预览台',
        subtitle: '支持 375 / 430 / 768 真机交互测试',
        icon: <IconEye />,
        run: onPreview,
      },
      {
        id: 'act-qr',
        group: '预览与交付',
        title: '生成手机扫码预览二维码',
        subtitle: '支持局域网同步与免后端 #snap 跨端直连',
        icon: <IconMobile />,
        run: onOpenQr,
      },
      {
        id: 'act-export-html',
        group: '预览与交付',
        title: '导出可独立部署的单文件 HTML',
        subtitle: '自动剥离编辑器痕迹并内联运行时脚本',
        icon: <IconLaunch />,
        run: onExportHtml,
      },
      {
        id: 'act-export-json',
        group: '预览与交付',
        title: '导出完整项目工程 JSON (V2)',
        subtitle: '包含组件树、样式与微信分享/BGM 配置',
        icon: <IconCode />,
        run: onExportJson,
      },
      {
        id: 'act-settings',
        group: '全局面板',
        title: '打开页面分享与背景音乐设置',
        subtitle: '微信群聊卡片仿真、画布底色、BGM 与云端接口',
        icon: <IconSettings />,
        run: onOpenSettings,
      },
      {
        id: 'act-logic',
        group: '全局面板',
        title: '打开表单线索与交互体检面板',
        subtitle: '导出 Excel CSV、检测全页锚点有效性',
        icon: <IconUnorderedList />,
        run: onOpenLogic,
      },
    ]

    for (const tpl of STUDIO_TEMPLATES) {
      list.push({
        id: `tpl-${tpl.id}`,
        group: '精选模板',
        title: `套用模板：${tpl.pageTitle}`,
        subtitle: `${tpl.categoryLabel} · ${tpl.badge}`,
        icon: tpl.defaultDevice === 'desktop' ? <IconDesktop /> : <IconApps />,
        run: () => onApplyTemplate(tpl, 'switch'),
      })
    }

    if (editor) {
      const allBlocks = editor.BlockManager.getAll() as unknown as {
        models?: { get: (k: string) => unknown }[]
      }
      const models = Array.isArray(allBlocks?.models) ? allBlocks.models : []
      models.forEach((b, i) => {
        const label = String(b.get('label') || '').trim()
        const content = b.get('content')
        if (!label || !content) return
        list.push({
          id: `blk-${i}-${label}`,
          group: '插入物料组件',
          title: `插入组件：${label}`,
          subtitle: '一键追加到当前画布底部',
          icon: <IconApps />,
          run: () => insertBlockFromPalette(editor, content, label),
        })
      })
    }

    return list
  }, [
    visible,
    editor,
    studioTheme,
    foldLine,
    onToggleTheme,
    onToggleFoldLine,
    onDevice,
    onApplyTemplate,
    onOpenTemplates,
    onOpenSettings,
    onOpenLogic,
    onOpenQr,
    onPreview,
    onExportHtml,
    onExportJson,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands.slice(0, 18)
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    )
  }, [commands, query])

  const execute = (item: CommandItem | undefined) => {
    if (!item) return
    onClose()
    setQuery('')
    setTimeout(() => item.run(), 20)
  }

  return (
    <Modal
      title={null}
      visible={visible}
      onCancel={onClose}
      footer={null}
      closable={false}
      style={{ width: 600, maxWidth: '92vw', top: '12vh' }}
      className="cmd-palette-modal"
      unmountOnExit
      alignCenter={false}
      maskClosable
      focusLock={false}
    >
      <div
        className="cmd-palette"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
          } else if (e.key === 'Enter') {
            e.preventDefault()
            execute(filtered[activeIdx])
          }
        }}
      >
        <div className="cmd-palette__search">
          <IconSearch className="cmd-palette__search-icon" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIdx(0)
            }}
            placeholder="输入指令、模板名或组件名称（如：数据大屏、深色、优惠券、导出）..."
            className="cmd-palette__input"
          />
          <kbd className="cmd-palette__esc" onClick={onClose}>
            ESC
          </kbd>
        </div>

        <div className="cmd-palette__list">
          {filtered.length === 0 ? (
            <div className="cmd-palette__empty">未找到匹配的命令或组件</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cmd-palette__item${idx === activeIdx ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => execute(item)}
              >
                <span className="cmd-palette__item-icon">{item.icon}</span>
                <div className="cmd-palette__item-body">
                  <span className="cmd-palette__item-title">{item.title}</span>
                  <span className="cmd-palette__item-sub">{item.subtitle}</span>
                </div>
                <span className="cmd-palette__item-group">{item.group}</span>
              </button>
            ))
          )}
        </div>

        <div className="cmd-palette__foot">
          <span>↑↓ 选择</span>
          <span>↵ 执行</span>
          <span>⌘K 随时呼出</span>
        </div>
      </div>
    </Modal>
  )
}

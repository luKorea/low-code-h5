import { useEffect, useReducer } from 'react'
import type { Component, Editor } from 'grapesjs'
import {
  Button,
  Input,
  Message,
  Radio,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  Tooltip,
} from '@arco-design/web-react'
import {
  IconArrowDown,
  IconArrowUp,
  IconDelete,
  IconPlus,
  IconUpload,
  IconLink,
  IconPhone,
  IconCopy,
  IconToBottom,
  IconNotification,
} from '@arco-design/web-react/icon'
import {
  fileToDataUrl,
  readComponentImageSrc,
  refreshTraits,
  writeComponentImageSrc,
} from '@/grapes/blocks/shared'
import { readSlideDetails, readSlideImages, setSlideDetails, type SlideDetail } from '@/grapes/blocks/display'
import {
  readAgreeText,
  readFieldErrorMsg,
  readFieldLabel,
  readFieldName,
  readFormOptions,
  readFieldPlaceholder,
  readFieldRequired,
  writeAgreeText,
  writeFieldErrorMsg,
  writeFieldLabel,
  writeFieldName,
  writeFormOptions,
  writeFieldPlaceholder,
  writeFieldRequired,
  readFormLayout,
  writeFormLayout,
  readFieldLayout,
  writeFieldLayout,
  readChoiceInline,
  writeChoiceInline,
  type FormLayoutMode,
  type FieldLayoutMode,
} from '@/grapes/blocks/form'
import { findAllByClass, findByClass, getCompText, hasClass, setCompText } from '@/grapes/blocks/text'
import { EXTRA_MARKETING_TYPES, ExtraMarketingTraits } from '@/grapes/ui/inspector/traits/ExtraMarketingTraits'
import { CHART_COMPONENT_TYPES, ChartScreenTraits } from '@/grapes/ui/inspector/traits/ChartScreenTraits'

type Props = {
  editor: Editor | null
  ready: boolean
}

const IMAGE_TARGET_CLASS: Record<string, string | undefined> = {
  image: undefined,
  'h5-banner': undefined,
  'h5-hero': undefined,
  'h5-product': 'h5-product__img',
  'h5-list-item': 'h5-list__thumb',
  'h5-media': 'h5-media__img',
}

const OPTION_FIELD_KINDS = new Set(['select', 'radio', 'checkbox'])
const ALL_FORM_TYPES = new Set([
  'h5-field',
  'h5-textarea',
  'h5-select',
  'h5-radio',
  'h5-checkbox',
  'h5-agree',
])

const CUSTOM_HANDLED_TYPES = new Set([
  'h5-field',
  'h5-textarea',
  'h5-select',
  'h5-radio',
  'h5-checkbox',
  'h5-agree',
  'h5-carousel',
  'h5-button',
  'link',
  'h5-title',
  'h5-notice',
  'h5-spacer',
  'h5-divider',
  'h5-product',
  'h5-video',
  'h5-stats',
  'h5-countdown',
  'h5-coupon',
  'h5-fixed-bottom',
  'h5-collapse',
  'h5-media',
  'h5-list-item',
  'h5-hero',
  'h5-banner',
  'h5-nav',
  'h5-action-grid',
  'h5-product-grid',
  'h5-marquee',
  'h5-tabs',
  'h5-steps',
  'h5-qrcode-card',
  'chart-header',
  'chart-kpi',
  'chart-line',
  'chart-pie',
  'chart-bar',
  'chart-feed',
])

function formatFutureLocalDatetime(hoursFromNow: number): string {
  const d = new Date(Date.now() + hoursFromNow * 3600 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function syncCountdownPreviewDigits(comp: Component, deadlineStr: string) {
  const targetMs = deadlineStr ? new Date(deadlineStr).getTime() : NaN
  if (Number.isNaN(targetMs)) return
  const remain = Math.max(0, Math.floor((targetMs - Date.now()) / 1000))
  const d = Math.floor(remain / 86400)
  const h = Math.floor((remain % 86400) / 3600)
  const m = Math.floor((remain % 3600) / 60)
  const s = remain % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  const dComp = findByClass(comp, 'h5-cd__d')
  const hComp = findByClass(comp, 'h5-cd__h')
  const mComp = findByClass(comp, 'h5-cd__m')
  const sComp = findByClass(comp, 'h5-cd__s')
  if (dComp) setCompText(dComp, pad(d))
  if (hComp) setCompText(hComp, pad(h))
  if (mComp) setCompText(mComp, pad(m))
  if (sComp) setCompText(sComp, pad(s))
}

export function TraitVisualExtras({ editor, ready }: Props) {
  const [, bump] = useReducer((n: number) => n + 1, 0)

  useEffect(() => {
    if (!editor || !ready) return
    const syncTraitsDisplay = () => {
      const cur = editor.getSelected()
      const t = String(cur?.get('type') || '')
      const fk = String(cur?.getAttributes()?.['data-field'] || '')
      const tag = String(cur?.get('tagName') || '').toLowerCase()
      const isImgTarget = cur?.getAttributes?.()?.['data-img-target'] === 'bg'
      const isInnerBtn =
        !!cur &&
        (hasClass(cur, 'h5-btn') ||
          hasClass(cur, 'h5-media__btn') ||
          hasClass(cur, 'h5-hero__cta') ||
          hasClass(cur, 'h5-coupon__btn') ||
          hasClass(cur, 'h5-fixed-btn') ||
          hasClass(cur, 'h5-nav__item'))
      const isCustom =
        CUSTOM_HANDLED_TYPES.has(t) ||
        OPTION_FIELD_KINDS.has(fk) ||
        t in IMAGE_TARGET_CLASS ||
        isImgTarget ||
        (tag === 'a' && isInnerBtn) ||
        isInnerBtn

      const traitsEl =
        (editor.getContainer()?.closest('.editor-shell')?.querySelector('.gjs-mount--traits') as HTMLElement | null) ||
        (document.querySelector('.gjs-mount--traits') as HTMLElement | null)
      if (traitsEl) {
        traitsEl.style.display = isCustom ? 'none' : ''
      }
    }
    syncTraitsDisplay()

    editor.on('component:selected', syncTraitsDisplay)
    editor.on('component:deselected', syncTraitsDisplay)
    editor.on('component:selected', bump)
    editor.on('component:deselected', bump)
    editor.on('component:toggled', bump)
    editor.on('component:update', bump)
    editor.on('component:styleUpdate', bump)
    return () => {
      editor.off('component:selected', syncTraitsDisplay)
      editor.off('component:deselected', syncTraitsDisplay)
      editor.off('component:selected', bump)
      editor.off('component:deselected', bump)
      editor.off('component:toggled', bump)
      editor.off('component:update', bump)
      editor.off('component:styleUpdate', bump)
      const traitsEl = document.querySelector('.gjs-mount--traits') as HTMLElement | null
      if (traitsEl) traitsEl.style.display = ''
    }
  }, [editor, ready])

  const sel: Component | undefined = editor?.getSelected()
  if (!editor || !ready || !sel) return null

  const type = String(sel.get('type') || '')
  const tag = String(sel.get('tagName') || '').toLowerCase()
  const fieldKind = String(sel.getAttributes()?.['data-field'] || '')
  const isFormItem = ALL_FORM_TYPES.has(type) || OPTION_FIELD_KINDS.has(fieldKind)
  const isOptionItem =
    type === 'h5-select' ||
    type === 'h5-radio' ||
    type === 'h5-checkbox' ||
    OPTION_FIELD_KINDS.has(fieldKind)
  const isButton =
    type === 'h5-button' ||
    type === 'link' ||
    hasClass(sel, 'h5-btn') ||
    hasClass(sel, 'h5-media__btn') ||
    hasClass(sel, 'h5-hero__cta') ||
    hasClass(sel, 'h5-coupon__btn') ||
    hasClass(sel, 'h5-fixed-btn') ||
    hasClass(sel, 'h5-nav__item') ||
    (tag === 'a' && hasClass(sel, 'h5-btn'))

  const syncChange = () => {
    refreshTraits(sel)
    bump()
  }

  if (CHART_COMPONENT_TYPES.has(type)) {
    return <ChartScreenTraits sel={sel} editor={editor} type={type} syncChange={syncChange} />
  }

  if (EXTRA_MARKETING_TYPES.has(type)) {
    return <ExtraMarketingTraits sel={sel} editor={editor} type={type} syncChange={syncChange} />
  }

  // 1. 按钮与链接 (h5-button / link) 可视化属性配置卡片
  if (isButton) {
    const isActionCard = hasClass(sel, 'h5-action-card')
    const cardTitleComp = isActionCard ? findByClass(sel, 'h5-action-card__title') : undefined
    const cardDescComp = isActionCard ? findByClass(sel, 'h5-action-card__desc') : undefined
    const text = isActionCard
      ? (cardTitleComp ? getCompText(cardTitleComp) : '') || '金刚区入口'
      : getCompText(sel) || '按钮'
    const cardDesc = isActionCard && cardDescComp ? getCompText(cardDescComp) || '' : ''
    const attrs = sel.getAttributes() || {}
    const action = attrs['data-h5-action'] || 'url'
    const href = attrs.href || '#'
    const isBlank = attrs.target === '_blank'
    const tel = attrs['data-tel'] || attrs['data-tel-number'] || ''
    const copyText = attrs['data-copy-text'] || ''
    const copyToast = attrs['data-copy-toast'] || '已成功复制到剪贴板'
    const scrollTarget = attrs['data-scroll-target'] || ''
    const modalTitle = attrs['data-modal-title'] || '活动提示'
    const modalContent = attrs['data-modal-content'] || ''

    const onTextChange = (v: string) => {
      if (isActionCard && cardTitleComp) {
        setCompText(cardTitleComp, v)
      } else {
        setCompText(sel, v)
      }
      syncChange()
    }

    const onCardDescChange = (v: string) => {
      if (cardDescComp) {
        setCompText(cardDescComp, v)
        syncChange()
      }
    }

    const onActionChange = (val: string) => {
      sel.addAttributes({ 'data-h5-action': val })
      if (val === 'tel') {
        sel.addAttributes({ href: `tel:${tel || '400-800-8820'}` })
      } else if (val === 'scroll') {
        sel.addAttributes({ href: scrollTarget || '#h5-form' })
      } else if (val === 'copy' || val === 'modal') {
        sel.addAttributes({ href: '#' })
      }
      syncChange()
    }

    const onHrefChange = (v: string) => {
      sel.addAttributes({ href: v || '#' })
      syncChange()
    }

    const onTargetChange = (checked: boolean) => {
      sel.addAttributes({ target: checked ? '_blank' : '' })
      syncChange()
    }

    const onTelChange = (v: string) => {
      sel.addAttributes({ 'data-tel': v, href: v ? `tel:${v}` : '#' })
      syncChange()
    }

    const onCopyTextChange = (v: string) => {
      sel.addAttributes({ 'data-copy-text': v })
      syncChange()
    }

    const onCopyToastChange = (v: string) => {
      sel.addAttributes({ 'data-copy-toast': v })
      syncChange()
    }

    const onScrollTargetChange = (v: string) => {
      sel.addAttributes({ 'data-scroll-target': v, href: v.startsWith('#') ? v : '#' })
      syncChange()
    }

    const onModalTitleChange = (v: string) => {
      sel.addAttributes({ 'data-modal-title': v })
      syncChange()
    }

    const onModalContentChange = (v: string) => {
      sel.addAttributes({ 'data-modal-content': v })
      syncChange()
    }

    const applyTheme = (bg: string, color: string, border = 'none', radius = '8px') => {
      sel.addStyle({
        background: bg,
        color,
        border,
        'border-radius': radius,
      })
      syncChange()
      Message.success('已应用按钮样式预设')
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">{isActionCard ? '金刚区卡片与交互配置' : '按钮与交互配置'}</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">{isActionCard ? '卡片主标题' : '按钮文案'}</span>
              <Input size="mini" value={text} placeholder={isActionCard ? '如：领 50 元礼券' : '如：立即参与'} onChange={onTextChange} />
            </div>
            {isActionCard && cardDescComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">副标题说明</span>
                <Input size="mini" value={cardDesc} placeholder="如：点击弹窗领取" onChange={onCardDescChange} />
              </div>
            )}

            <div className="trait-field-item">
              <span className="trait-field-item__label">点击交互动作</span>
              <Select size="mini" value={action} onChange={onActionChange}>
                <Select.Option value="url">网页跳转 (链接)</Select.Option>
                <Select.Option value="tel">拨打电话</Select.Option>
                <Select.Option value="copy">复制口令/文案</Select.Option>
                <Select.Option value="scroll">平滑滚动到指定区域</Select.Option>
                <Select.Option value="modal">弹出提示浮层</Select.Option>
              </Select>
            </div>

            {action === 'url' && (
              <>
                <div className="trait-field-item">
                  <span className="trait-field-item__label">跳转链接地址 (href)</span>
                  <Input
                    size="mini"
                    prefix={<IconLink />}
                    value={href}
                    placeholder="https://..."
                    onChange={onHrefChange}
                  />
                </div>
                <div className="trait-field-item trait-field-item--row">
                  <span className="trait-field-item__label">新窗口打开</span>
                  <Switch size="small" checked={isBlank} onChange={onTargetChange} />
                </div>
              </>
            )}

            {action === 'tel' && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">拨打电话号码</span>
                <Input
                  size="mini"
                  prefix={<IconPhone />}
                  value={tel}
                  placeholder="如：400-800-8820"
                  onChange={onTelChange}
                />
              </div>
            )}

            {action === 'copy' && (
              <>
                <div className="trait-field-item">
                  <span className="trait-field-item__label">要复制的口令或文本</span>
                  <Input
                    size="mini"
                    prefix={<IconCopy />}
                    value={copyText}
                    placeholder="如：￥圣诞惊喜福利口令￥"
                    onChange={onCopyTextChange}
                  />
                </div>
                <div className="trait-field-item">
                  <span className="trait-field-item__label">复制成功提示文案</span>
                  <Input
                    size="mini"
                    value={copyToast}
                    placeholder="如：口令已复制，快去打开APP吧"
                    onChange={onCopyToastChange}
                  />
                </div>
              </>
            )}

            {action === 'scroll' && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">滚动目标选择器</span>
                <Input
                  size="mini"
                  prefix={<IconToBottom />}
                  value={scrollTarget}
                  placeholder="如：#h5-form 或 .h5-form"
                  onChange={onScrollTargetChange}
                />
              </div>
            )}

            {action === 'modal' && (
              <>
                <div className="trait-field-item">
                  <span className="trait-field-item__label">弹窗标题</span>
                  <Input
                    size="mini"
                    value={modalTitle}
                    placeholder="如：专属福利已解锁"
                    onChange={onModalTitleChange}
                  />
                </div>
                <div className="trait-field-item">
                  <span className="trait-field-item__label">弹窗详细说明</span>
                  <Input.TextArea
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    value={modalContent}
                    placeholder="输入活动规则或提示信息..."
                    onChange={onModalContentChange}
                  />
                </div>
              </>
            )}

            <div className="trait-field-item" style={{ marginTop: 4 }}>
              <span className="trait-field-item__label">快捷样式外观</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <Button
                  size="mini"
                  type="primary"
                  onClick={() => applyTheme('#C41818', '#ffffff', 'none', '8px')}
                >
                  圣诞热烈红
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#165DFF', color: '#fff' }}
                  onClick={() => applyTheme('#165DFF', '#ffffff', 'none', '8px')}
                >
                  经典科技蓝
                </Button>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #FF7D00 0%, #F7BA1E 100%)', color: '#fff', border: 0 }}
                  onClick={() => applyTheme('linear-gradient(135deg, #FF7D00 0%, #F7BA1E 100%)', '#ffffff', 'none', '24px')}
                >
                  鎏金大胶囊
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#ffffff', color: '#165DFF', border: '1px solid #165DFF' }}
                  onClick={() => applyTheme('#ffffff', '#165DFF', '1px solid #165DFF', '8px')}
                >
                  简约线框键
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 2. 标题文本 (h5-title)
  if (type === 'h5-title') {
    const text = getCompText(sel) || '区块标题'
    const style = (sel.getStyle() as Record<string, string>) || {}
    const fontSize = style['font-size'] || '18px'
    const textAlign = style['text-align'] || 'left'

    const onTextChange = (v: string) => {
      setCompText(sel, v)
      syncChange()
    }

    const onSizeChange = (v: string) => {
      sel.addStyle({ 'font-size': v, 'line-height': '1.3' })
      syncChange()
    }

    const onAlignChange = (v: string) => {
      sel.addStyle({ 'text-align': v })
      syncChange()
    }

    const onColorChange = (c: string) => {
      sel.addStyle({ color: c })
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">标题文本设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">标题文字</span>
              <Input size="mini" value={text} placeholder="输入标题文字" onChange={onTextChange} />
            </div>

            <div className="trait-field-item">
              <span className="trait-field-item__label">字号规格</span>
              <Radio.Group size="mini" type="button" value={fontSize} onChange={onSizeChange}>
                <Radio value="24px">大标题 24px</Radio>
                <Radio value="18px">中标题 18px</Radio>
                <Radio value="15px">小节 15px</Radio>
              </Radio.Group>
            </div>

            <div className="trait-field-item">
              <span className="trait-field-item__label">对齐方式</span>
              <Radio.Group size="mini" type="button" value={textAlign} onChange={onAlignChange}>
                <Radio value="left">居左</Radio>
                <Radio value="center">居中</Radio>
                <Radio value="right">居右</Radio>
              </Radio.Group>
            </div>

            <div className="trait-field-item">
              <span className="trait-field-item__label">常用色彩预设</span>
              <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                {[
                  { name: '纯黑', val: '#1D2129' },
                  { name: '圣诞红', val: '#C41818' },
                  { name: '暖橙', val: '#D25F00' },
                  { name: '品牌蓝', val: '#165DFF' },
                  { name: '次级灰', val: '#86909C' },
                ].map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    title={item.name}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 4,
                      background: item.val,
                      border: '1px solid rgba(0,0,0,0.15)',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    onClick={() => onColorChange(item.val)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 3. 公告条 (h5-notice)
  if (type === 'h5-notice') {
    const badgeComp = findByClass(sel, 'h5-notice__badge')
    const textComp = findByClass(sel, 'h5-notice__text')
    const badgeText = badgeComp ? getCompText(badgeComp) : ''
    const text = textComp ? getCompText(textComp) : getCompText(sel) || ''

    const onBadgeChange = (v: string) => {
      if (badgeComp) {
        setCompText(badgeComp, v)
        syncChange()
      }
    }

    const onTextChange = (v: string) => {
      if (textComp) {
        setCompText(textComp, v)
      } else {
        setCompText(sel, v)
      }
      syncChange()
    }

    const applyTheme = (bg: string, color: string, border: string) => {
      sel.addStyle({ background: bg, color, border })
      syncChange()
      Message.success('已切换公告主题')
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">公告条设置</span>
          </div>
          <div className="trait-field-settings">
            {badgeComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">左侧角标</span>
                <Input
                  size="mini"
                  value={badgeText}
                  placeholder="如：限时通知"
                  onChange={onBadgeChange}
                />
              </div>
            )}
            <div className="trait-field-item">
              <span className="trait-field-item__label">公告文案</span>
              <Input
                size="mini"
                prefix={<IconNotification />}
                value={text}
                placeholder="输入公告内容"
                onChange={onTextChange}
              />
            </div>

            <div className="trait-field-item">
              <span className="trait-field-item__label">风格方案</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <Button
                  size="mini"
                  style={{ background: '#FFF7E8', color: '#D25F00', border: '1px solid #FFE4BA' }}
                  onClick={() => applyTheme('#FFF7E8', '#D25F00', '1px solid #FFE4BA')}
                >
                  暖橙大促
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#FFF0F0', color: '#D01A1A', border: '1px solid #FFCCC7' }}
                  onClick={() => applyTheme('#FFF0F0', '#D01A1A', '1px solid #FFCCC7')}
                >
                  圣诞热烈
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#E8F3FF', color: '#165DFF', border: '1px solid #BEDBFF' }}
                  onClick={() => applyTheme('#E8F3FF', '#165DFF', '1px solid #BEDBFF')}
                >
                  清爽冰蓝
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#F7F8FA', color: '#1D2129', border: '1px solid #E5E6EB' }}
                  onClick={() => applyTheme('#F7F8FA', '#1D2129', '1px solid #E5E6EB')}
                >
                  简约素雅
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 3.5 区块标题组件 (h5-title)
  if (type === 'h5-title') {
    const text = getCompText(sel) || ''
    const onTextChange = (v: string) => {
      setCompText(sel, v)
      syncChange()
    }
    const applyColor = (color: string) => {
      sel.addStyle({ color })
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">区块标题设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">标题文字</span>
              <Input size="mini" value={text} placeholder="输入楼层标题" onChange={onTextChange} />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">标题主题色</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                {[
                  { label: '深灰经典', color: '#1D2129' },
                  { label: '科技蓝', color: '#165DFF' },
                  { label: '庆典红', color: '#C41818' },
                  { label: '极客紫', color: '#312E81' },
                  { label: '森系绿', color: '#14532D' },
                  { label: '流光金', color: '#FDE68A' },
                ].map((preset) => (
                  <Button
                    key={preset.color}
                    size="mini"
                    onClick={() => applyColor(preset.color)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: preset.color,
                        border: '1px solid rgba(0,0,0,0.15)',
                      }}
                    />
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 4. 间距组件 (h5-spacer)
  if (type === 'h5-spacer') {
    const style = (sel.getStyle() as Record<string, string>) || {}
    const height = Number.parseInt(style.height || '24', 10) || 24

    const onHeightChange = (v: number | number[]) => {
      const val = Array.isArray(v) ? v[0] : v
      sel.addStyle({ height: `${val}px` })
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">间距高度调节</span>
            <Tag size="small" color="arcoblue">{height} px</Tag>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <Slider
                min={4}
                max={120}
                step={2}
                value={height}
                onChange={onHeightChange}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 5. 分割线组件 (h5-divider)
  if (type === 'h5-divider') {
    const style = (sel.getStyle() as Record<string, string>) || {}
    const curStyle = style['border-style'] || 'solid'

    const onStyleChange = (s: string) => {
      if (s === 'solid') {
        sel.addStyle({
          height: '1px',
          background: '#E5E6EB',
          'border-top': 'none',
          'border-style': 'solid',
        })
      } else {
        sel.addStyle({
          height: '0px',
          background: 'transparent',
          'border-top': `1px ${s} #CBD5E1`,
          'border-style': s,
        })
      }
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">分割线样式</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">线型</span>
              <Radio.Group size="mini" type="button" value={curStyle} onChange={onStyleChange}>
                <Radio value="solid">细实线</Radio>
                <Radio value="dashed">虚线</Radio>
                <Radio value="dotted">点状线</Radio>
              </Radio.Group>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 6. 商品卡片 (h5-product)
  if (type === 'h5-product') {
    const titleComp = findByClass(sel, 'h5-product__title')
    const priceComp = findByClass(sel, 'h5-product__price')
    const compareComp = findByClass(sel, 'h5-product__compare')
    const title = titleComp ? getCompText(titleComp) : ''
    const price = priceComp ? getCompText(priceComp) : ''
    const compare = compareComp ? getCompText(compareComp) : ''
    const currentSrc = readComponentImageSrc(sel, 'h5-product__img')

    const onTitleChange = (v: string) => {
      if (titleComp) setCompText(titleComp, v)
      syncChange()
    }

    const onPriceChange = (v: string) => {
      if (priceComp) setCompText(priceComp, v)
      syncChange()
    }

    const onCompareChange = (v: string) => {
      if (compareComp) setCompText(compareComp, v)
      syncChange()
    }

    const onUpload = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void fileToDataUrl(file).then((url) => {
          writeComponentImageSrc(sel, url, 'h5-product__img')
          try {
            editor.AssetManager.add({ src: url, name: file.name })
          } catch {
            /* ignore */
          }
          syncChange()
          Message.success('商品图片已更新')
        })
      }
      input.click()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">商品信息设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">商品标题</span>
              <Input size="mini" value={title} placeholder="输入商品名称" onChange={onTitleChange} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="trait-field-item">
                <span className="trait-field-item__label">现价 (促销价)</span>
                <Input size="mini" value={price} placeholder="如：¥99" onChange={onPriceChange} />
              </div>
              <div className="trait-field-item">
                <span className="trait-field-item__label">原价 (划线价)</span>
                <Input size="mini" value={compare} placeholder="如：¥199" onChange={onCompareChange} />
              </div>
            </div>
            <div className="trait-field-item" style={{ marginTop: 4 }}>
              <span className="trait-field-item__label">商品图片</span>
              {currentSrc ? (
                <div className="trait-img-preview" onClick={onUpload} title="点击更换图片">
                  <img src={currentSrc} alt="商品图预览" />
                </div>
              ) : (
                <div className="trait-img-empty" onClick={onUpload}>
                  点击上传本地商品图
                </div>
              )}
              <Button size="mini" type="primary" icon={<IconUpload />} onClick={onUpload} style={{ marginTop: 6 }}>
                更换商品图
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 7. 视频组件 (h5-video)
  if (type === 'h5-video') {
    const player = findByClass(sel, 'h5-video__player')
    const ph = findByClass(sel, 'h5-video__ph')
    const src = String(
      player?.getAttributes()?.src || sel.getAttributes()?.['data-video-src'] || '',
    )
    const autoplay = player?.getAttributes()?.autoplay === 'autoplay'
    const loop = player?.getAttributes()?.loop === 'loop'

    const onSrcChange = (url: string) => {
      const next = url.trim()
      if (next === '[已上传本地视频]') return
      if (next && !next.startsWith('data:')) {
        sel.addAttributes({ 'data-video-src': next })
      } else {
        sel.removeAttributes('data-video-src')
      }
      if (player) {
        if (next) {
          player.addAttributes({ src: next, controls: 'controls' })
          player.addStyle({ display: 'block' })
        } else {
          player.removeAttributes('src')
          player.addStyle({ display: 'none' })
        }
      }
      if (ph) ph.addStyle({ display: next ? 'none' : 'flex' })
      syncChange()
    }

    const onAutoplayChange = (checked: boolean) => {
      if (!player) return
      if (checked) player.addAttributes({ autoplay: 'autoplay' })
      else player.removeAttributes('autoplay')
      syncChange()
    }

    const onLoopChange = (checked: boolean) => {
      if (!player) return
      if (checked) player.addAttributes({ loop: 'loop' })
      else player.removeAttributes('loop')
      syncChange()
    }

    const onUpload = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'video/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        if (file.size > 15 * 1024 * 1024) {
          Message.warning('本地视频请控制在 15MB 以内，超大视频建议填入 https 直链')
          return
        }
        if (file.size > 2.5 * 1024 * 1024) {
          Message.warning('视频较大，已自动通过 IndexedDB 扩容存储')
        }
        void fileToDataUrl(file).then((url) => {
          onSrcChange(url)
          Message.success('视频文件已载入')
        })
      }
      input.click()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">视频播放器设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">外链视频地址 (MP4 / WebM 直链)</span>
              <Input
                size="mini"
                value={src.startsWith('data:') ? '[已上传本地视频]' : src}
                placeholder="https://...（视频文件直链）"
                onChange={onSrcChange}
              />
            </div>
            <Button size="mini" type="secondary" icon={<IconUpload />} onClick={onUpload}>
              上传本地视频
            </Button>
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">自动播放 (Autoplay)</span>
              <Switch size="small" checked={autoplay} onChange={onAutoplayChange} />
            </div>
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">循环播放 (Loop)</span>
              <Switch size="small" checked={loop} onChange={onLoopChange} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 7.5 表单容器 (h5-form) 标题与排版模式配置
  if (type === 'h5-form') {
    const layoutMode = readFormLayout(sel)
    const formTitleComp = findByClass(sel, 'h5-form__title')
    const formSubComp = findByClass(sel, 'h5-form__subtitle')
    const formDoneComp = findByClass(sel, 'h5-form__done')

    const onLayoutChange = (val: string) => {
      writeFormLayout(sel, val as FormLayoutMode)
      syncChange()
      Message.success(val === 'horizontal' ? '已切换为左右排版' : '已切换为上下排版')
    }

    return (
      <div className="trait-form-config-group" style={{ marginBottom: 10 }}>
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">表单容器设置</span>
          </div>
          <div className="trait-field-settings">
            {formTitleComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">表单主标题</span>
                <Input
                  size="mini"
                  value={getCompText(formTitleComp)}
                  placeholder="如：活动报名登记"
                  onChange={(v) => {
                    setCompText(formTitleComp, v)
                    syncChange()
                  }}
                />
              </div>
            )}
            {formSubComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">副标题说明</span>
                <Input
                  size="mini"
                  value={getCompText(formSubComp)}
                  placeholder="输入表单顶部提示说明"
                  onChange={(v) => {
                    setCompText(formSubComp, v)
                    syncChange()
                  }}
                />
              </div>
            )}
            <div className="trait-field-item">
              <span className="trait-field-item__label">字段标签与控件排列</span>
              <Radio.Group size="mini" type="button" value={layoutMode} onChange={onLayoutChange}>
                <Radio value="horizontal">左右排版</Radio>
                <Radio value="vertical">上下排版</Radio>
              </Radio.Group>
            </div>
            {formDoneComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">提交成功反馈文案</span>
                <Input
                  size="mini"
                  value={getCompText(formDoneComp)}
                  placeholder="如：提交成功，我们会尽快联系你"
                  onChange={(v) => {
                    setCompText(formDoneComp, v)
                    syncChange()
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 7.8 表单提交按钮 (h5-submit)
  if (type === 'h5-submit') {
    const btnComp = findByClass(sel, 'h5-submit__btn')
    const btnText = btnComp ? getCompText(btnComp) : ''
    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">表单提交按钮</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">按钮文字</span>
              <Input
                size="mini"
                value={btnText}
                placeholder="如：立即提交报名"
                onChange={(v) => {
                  if (btnComp) setCompText(btnComp, v)
                  syncChange()
                }}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">按钮配色</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                {[
                  { label: '科技蓝', bg: '#165DFF' },
                  { label: '庆典红', bg: '#C41818' },
                  { label: '极客紫', bg: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)' },
                  { label: '森系绿', bg: '#16A34A' },
                ].map((p) => (
                  <Button
                    key={p.label}
                    size="mini"
                    style={{ background: p.bg, color: '#fff', border: 'none' }}
                    onClick={() => {
                      if (btnComp) btnComp.addStyle({ background: p.bg })
                      syncChange()
                    }}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 8. 表单组件专属：选项列表可视化管理器 + 字段基础属性快捷修改
  if (isFormItem) {
    const options: string[] = isOptionItem ? readFormOptions(sel) : []
    const label = readFieldLabel(sel)
    const agreeText = readAgreeText(sel)
    const isRequired = readFieldRequired(sel)
    const placeholder = readFieldPlaceholder(sel)
    const errorMsg = readFieldErrorMsg(sel)
    const fieldName = readFieldName(sel)
    const fieldLayout = readFieldLayout(sel)
    const choiceInline = readChoiceInline(sel)
    const isChoiceType = type === 'h5-radio' || type === 'h5-checkbox' || fieldKind === 'radio' || fieldKind === 'checkbox'

    // 选项操作
    const updateOption = (idx: number, val: string) => {
      const next = [...options]
      next[idx] = val
      writeFormOptions(sel, next)
      syncChange()
    }

    const addOption = () => {
      const next = [...options, `选项 ${options.length + 1}`]
      writeFormOptions(sel, next)
      syncChange()
      Message.success('已添加新选项')
    }

    const deleteOption = (idx: number) => {
      if (options.length <= 1) {
        Message.warning('至少需要保留 1 个选项')
        return
      }
      const next = options.filter((_: string, i: number) => i !== idx)
      writeFormOptions(sel, next)
      syncChange()
      Message.success('已删除选项')
    }

    const moveOption = (from: number, to: number) => {
      if (to < 0 || to >= options.length) return
      const next = [...options]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      writeFormOptions(sel, next)
      syncChange()
    }

    // 基础属性操作
    const onLabelChange = (val: string) => {
      writeFieldLabel(sel, val)
      syncChange()
    }

    const onAgreeTextChange = (val: string) => {
      writeAgreeText(sel, val)
      syncChange()
    }

    const onRequiredChange = (checked: boolean) => {
      writeFieldRequired(sel, checked)
      syncChange()
    }

    const onPlaceholderChange = (val: string) => {
      writeFieldPlaceholder(sel, val)
      syncChange()
    }

    const onErrorMsgChange = (val: string) => {
      writeFieldErrorMsg(sel, val)
      syncChange()
    }

    const onFieldNameChange = (val: string) => {
      writeFieldName(sel, val)
      syncChange()
    }

    const onFieldLayoutChange = (val: string) => {
      writeFieldLayout(sel, val as FieldLayoutMode)
      syncChange()
    }

    const onChoiceInlineChange = (val: string) => {
      writeChoiceInline(sel, val === 'inline')
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        {/* 选项列表管理器 (针对 下拉选择、单选、多选) */}
        {isOptionItem && (
          <div className="trait-visual-card">
            <div className="trait-visual-card__head">
              <span className="trait-card-heading">
                选项列表管理（共 {options.length} 项）
              </span>
              <Button size="mini" type="primary" icon={<IconPlus />} onClick={addOption}>
                添加选项
              </Button>
            </div>
            <div className="trait-option-list" style={{ marginTop: 8 }}>
              {options.map((opt: string, idx: number) => (
                <div key={idx} className="trait-option-row">
                  <Tag size="small" color="blue" style={{ minWidth: 26, textAlign: 'center' }}>
                    {idx + 1}
                  </Tag>
                  <Input
                    size="mini"
                    value={opt}
                    placeholder="输入选项文案"
                    onChange={(v) => updateOption(idx, v)}
                    style={{ flex: 1 }}
                  />
                  <Space size={2}>
                    <Tooltip content="上移" mini>
                      <Button
                        size="mini"
                        type="text"
                        icon={<IconArrowUp />}
                        disabled={idx === 0}
                        onClick={() => moveOption(idx, idx - 1)}
                      />
                    </Tooltip>
                    <Tooltip content="下移" mini>
                      <Button
                        size="mini"
                        type="text"
                        icon={<IconArrowDown />}
                        disabled={idx === options.length - 1}
                        onClick={() => moveOption(idx, idx + 1)}
                      />
                    </Tooltip>
                    <Tooltip content="删除该项" mini>
                      <Button
                        size="mini"
                        type="text"
                        status="danger"
                        icon={<IconDelete />}
                        disabled={options.length <= 1}
                        onClick={() => deleteOption(idx)}
                      />
                    </Tooltip>
                  </Space>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 字段基础属性快捷修改卡片 */}
        <div className="trait-visual-card" style={{ marginTop: 8 }}>
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">表单项快捷属性</span>
          </div>
          <div className="trait-field-settings" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            {type === 'h5-agree' ? (
              <div className="trait-field-item">
                <span className="trait-field-item__label">协议文案</span>
                <Input
                  size="mini"
                  value={agreeText}
                  placeholder="如：我已阅读并同意活动协议"
                  onChange={onAgreeTextChange}
                />
              </div>
            ) : (
              <div className="trait-field-item">
                <span className="trait-field-item__label">字段标题</span>
                <Input
                  size="mini"
                  value={label}
                  placeholder="如：期望送达时间"
                  onChange={onLabelChange}
                />
              </div>
            )}
            {(type === 'h5-field' || type === 'h5-textarea' || fieldKind === 'text' || fieldKind === 'tel' || fieldKind === 'textarea') && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">占位提示 (Placeholder)</span>
                <Input
                  size="mini"
                  value={placeholder}
                  placeholder="如：请输入 11 位手机号码"
                  onChange={onPlaceholderChange}
                />
              </div>
            )}
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">必填项验证 (显示红色 * 号)</span>
              <Switch
                size="small"
                checked={isRequired}
                onChange={onRequiredChange}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">未填错误提示</span>
              <Input
                size="mini"
                value={errorMsg}
                placeholder="校验失败时的提示文案"
                onChange={onErrorMsgChange}
              />
            </div>
            {type !== 'h5-agree' && fieldKind !== 'search' && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">标签排版方式</span>
                <Radio.Group size="mini" type="button" value={fieldLayout} onChange={onFieldLayoutChange}>
                  <Radio value="inherit">跟随表单</Radio>
                  <Radio value="horizontal">左右排版</Radio>
                  <Radio value="vertical">上下排版</Radio>
                </Radio.Group>
              </div>
            )}
            {isChoiceType && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">选项排列方向</span>
                <Radio.Group
                  size="mini"
                  type="button"
                  value={choiceInline ? 'inline' : 'column'}
                  onChange={onChoiceInlineChange}
                >
                  <Radio value="column">纵向排列</Radio>
                  <Radio value="inline">横向左右</Radio>
                </Radio.Group>
              </div>
            )}
            <div className="trait-field-item">
              <span className="trait-field-item__label">提交字段名 (name)</span>
              <Input
                size="mini"
                value={fieldName}
                placeholder="提交到表单的数据 key"
                onChange={onFieldNameChange}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 9. 轮播图专属：每帧可视化图文卡片编辑器（保留富文本三段式结构）
  if (type === 'h5-carousel') {
    const details = readSlideDetails(sel)
    const images = readSlideImages(sel)

    const updateSlideField = (idx: number, key: keyof SlideDetail, nextVal: string) => {
      const next = details.map((d, i) => (i === idx ? { ...d, [key]: nextVal } : d))
      setSlideDetails(sel, next, images)
      syncChange()
    }

    const uploadSlideImg = (idx: number) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void fileToDataUrl(file).then((url) => {
          const nextImgs = [...images]
          while (nextImgs.length < details.length) nextImgs.push('')
          nextImgs[idx] = url
          setSlideDetails(sel, details, nextImgs)
          try {
            editor.AssetManager.add({ src: url, name: file.name })
          } catch {
            /* ignore */
          }
          syncChange()
          Message.success(`已上传第 ${idx + 1} 帧图片`)
        })
      }
      input.click()
    }

    const clearSlideImg = (idx: number) => {
      const nextImgs = [...images]
      nextImgs[idx] = ''
      setSlideDetails(sel, details, nextImgs)
      syncChange()
    }

    const addSlide = () => {
      const hasRich = details.some((d) => d.tag || d.sub)
      const nextDetails: SlideDetail[] = [
        ...details,
        hasRich
          ? { tag: 'NEW EVENT', title: `Banner ${details.length + 1}`, sub: '点击编辑副标题' }
          : { tag: '', title: `Banner ${details.length + 1}`, sub: '' },
      ]
      const nextImgs = [...images, '']
      setSlideDetails(sel, nextDetails, nextImgs)
      syncChange()
    }

    const removeSlide = (idx: number) => {
      if (details.length <= 1) {
        Message.warning('轮播图至少保留 1 帧')
        return
      }
      const nextDetails = details.filter((_, i) => i !== idx)
      const nextImgs = images.filter((_, i) => i !== idx)
      setSlideDetails(sel, nextDetails, nextImgs)
      syncChange()
    }

    return (
      <div className="trait-visual-card">
        <div className="trait-visual-card__head">
          <span>轮播帧管理（共 {details.length} 帧）</span>
          <Button size="mini" type="primary" icon={<IconPlus />} onClick={addSlide}>
            添加一帧
          </Button>
        </div>
        <div className="trait-carousel-list">
          {details.map((d, idx) => {
            const img = images[idx] || ''
            return (
              <div key={idx} className="trait-carousel-item">
                <div
                  className="trait-carousel-item__thumb"
                  style={img ? { backgroundImage: `url("${img}")` } : undefined}
                  onClick={() => uploadSlideImg(idx)}
                  title="点击上传/更换该帧图片"
                >
                  {!img && <span>上传图</span>}
                </div>
                <div className="trait-carousel-item__body">
                  <div className="trait-carousel-item__top">
                    <span className="trait-carousel-item__idx">第 {idx + 1} 帧</span>
                    <Space size={4}>
                      <Button
                        size="mini"
                        type="text"
                        icon={<IconUpload />}
                        onClick={() => uploadSlideImg(idx)}
                      >
                        配图
                      </Button>
                      {img && (
                        <Button
                          size="mini"
                          type="text"
                          status="warning"
                          onClick={() => clearSlideImg(idx)}
                        >
                          清图
                        </Button>
                      )}
                      {details.length > 1 && (
                        <Tooltip content="删除该帧" mini>
                          <Button
                            size="mini"
                            type="text"
                            status="danger"
                            icon={<IconDelete />}
                            onClick={() => removeSlide(idx)}
                          />
                        </Tooltip>
                      )}
                    </Space>
                  </div>
                  <Input
                    size="mini"
                    value={d.title}
                    placeholder="主标题文案"
                    onChange={(v) => updateSlideField(idx, 'title', v)}
                  />
                  {(d.tag || d.sub) && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <Input
                        size="mini"
                        value={d.tag}
                        placeholder="角标"
                        onChange={(v) => updateSlideField(idx, 'tag', v)}
                      />
                      <Input
                        size="mini"
                        value={d.sub}
                        placeholder="副标题"
                        onChange={(v) => updateSlideField(idx, 'sub', v)}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // 10. 图片与可配背景图组件（含复合组件内的单独图片节点）：直观回显与图文完整配置
  const isDirectBgImg = sel.getAttributes?.()?.['data-img-target'] === 'bg'
  if (type in IMAGE_TARGET_CLASS || isDirectBgImg) {
    const targetCls = type in IMAGE_TARGET_CLASS ? IMAGE_TARGET_CLASS[type] : undefined
    const currentSrc = readComponentImageSrc(sel, targetCls)

    const onUpload = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void fileToDataUrl(file).then((url) => {
          writeComponentImageSrc(sel, url, targetCls)
          try {
            editor.AssetManager.add({ src: url, name: file.name })
          } catch {
            /* ignore */
          }
          syncChange()
          Message.success('图片已更新')
        })
      }
      input.click()
    }

    const onClear = () => {
      writeComponentImageSrc(sel, '', targetCls)
      syncChange()
      Message.success('已恢复默认占位图')
    }

    const bannerTagComp = type === 'h5-banner' ? findByClass(sel, 'h5-banner__tag') : undefined
    const bannerTitleComp = type === 'h5-banner' ? findByClass(sel, 'h5-banner__title') : undefined
    const bannerDescComp = type === 'h5-banner' ? findByClass(sel, 'h5-banner__desc') : undefined
    const hasBannerText = !!(bannerTagComp || bannerTitleComp || bannerDescComp)

    const mediaTitleComp = type === 'h5-media' ? findByClass(sel, 'h5-media__title') : undefined
    const mediaDescComp = type === 'h5-media' ? findByClass(sel, 'h5-media__desc') : undefined
    const mediaBtnComp = type === 'h5-media' ? findByClass(sel, 'h5-media__btn') : undefined

    const listTitleComp = type === 'h5-list-item' ? findByClass(sel, 'h5-list__title') : undefined
    const listDescComp = type === 'h5-list-item' ? findByClass(sel, 'h5-list__desc') : undefined

    const heroBadgeComp = type === 'h5-hero' ? findByClass(sel, 'h5-hero__badge') : undefined
    const heroTitleComp = type === 'h5-hero' ? findByClass(sel, 'h5-hero__title') : undefined
    const heroDescComp = type === 'h5-hero' ? findByClass(sel, 'h5-hero__desc') : undefined
    const heroCtaComp =
      type === 'h5-hero'
        ? findByClass(sel, 'h5-hero__cta') || findByClass(sel, 'h5-btn')
        : undefined

    const onUrlChange = (url: string) => {
      writeComponentImageSrc(sel, url, targetCls)
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span>当前图片预览</span>
            <Space size={6}>
              <Button size="mini" type="primary" icon={<IconUpload />} onClick={onUpload}>
                更换图片
              </Button>
              {currentSrc && (
                <Button size="mini" type="secondary" icon={<IconDelete />} onClick={onClear}>
                  清除
                </Button>
              )}
            </Space>
          </div>
          {currentSrc ? (
            <div className="trait-img-preview" onClick={onUpload} title="点击更换图片">
              <img src={currentSrc} alt="当前组件图片预览" />
            </div>
          ) : (
            <div className="trait-img-empty" onClick={onUpload}>
              点击上传本地图片，或在下方粘贴外链 URL
            </div>
          )}
          <div className="trait-field-item" style={{ marginTop: 8 }}>
            <span className="trait-field-item__label">外链图片地址</span>
            <Input
              size="mini"
              value={currentSrc.startsWith('data:') ? '' : currentSrc}
              placeholder="https://...（留空保持当前图片）"
              onChange={onUrlChange}
            />
          </div>
        </div>

        {hasBannerText && (
          <div className="trait-visual-card" style={{ marginTop: 8 }}>
            <div className="trait-visual-card__head">
              <span className="trait-card-heading">横幅文案设置</span>
            </div>
            <div className="trait-field-settings">
              {bannerTagComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">角标文字</span>
                  <Input
                    size="mini"
                    value={getCompText(bannerTagComp)}
                    placeholder="如：HOLIDAY SPECIAL"
                    onChange={(v) => {
                      setCompText(bannerTagComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {bannerTitleComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">横幅标题</span>
                  <Input
                    size="mini"
                    value={getCompText(bannerTitleComp)}
                    placeholder="输入横幅主标题"
                    onChange={(v) => {
                      setCompText(bannerTitleComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {bannerDescComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">补充说明</span>
                  <Input
                    size="mini"
                    value={getCompText(bannerDescComp)}
                    placeholder="输入副标题说明"
                    onChange={(v) => {
                      setCompText(bannerDescComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {type === 'h5-media' && (mediaTitleComp || mediaDescComp || mediaBtnComp) && (
          <div className="trait-visual-card" style={{ marginTop: 8 }}>
            <div className="trait-visual-card__head">
              <span className="trait-card-heading">图文混排文案设置</span>
            </div>
            <div className="trait-field-settings">
              {mediaTitleComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">标题</span>
                  <Input
                    size="mini"
                    value={getCompText(mediaTitleComp)}
                    placeholder="输入标题"
                    onChange={(v) => {
                      setCompText(mediaTitleComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {mediaDescComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">简介</span>
                  <Input.TextArea
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    value={getCompText(mediaDescComp)}
                    placeholder="输入简介文案"
                    onChange={(v) => {
                      setCompText(mediaDescComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {mediaBtnComp && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">按钮文案</span>
                    <Input
                      size="mini"
                      value={getCompText(mediaBtnComp)}
                      placeholder="如：了解更多"
                      onChange={(v) => {
                        setCompText(mediaBtnComp, v)
                        syncChange()
                      }}
                    />
                  </div>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">跳转链接</span>
                    <Input
                      size="mini"
                      value={String(mediaBtnComp.getAttributes()?.href || '#')}
                      placeholder="https:// 或 #anchor"
                      onChange={(v) => {
                        mediaBtnComp.addAttributes({ href: v || '#' })
                        syncChange()
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {type === 'h5-list-item' && (listTitleComp || listDescComp) && (
          <div className="trait-visual-card" style={{ marginTop: 8 }}>
            <div className="trait-visual-card__head">
              <span className="trait-card-heading">图文条目文案设置</span>
            </div>
            <div className="trait-field-settings">
              {listTitleComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">标题</span>
                  <Input
                    size="mini"
                    value={getCompText(listTitleComp)}
                    placeholder="输入条目标题"
                    onChange={(v) => {
                      setCompText(listTitleComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {listDescComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">简介</span>
                  <Input.TextArea
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    value={getCompText(listDescComp)}
                    placeholder="输入条目简介"
                    onChange={(v) => {
                      setCompText(listDescComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {type === 'h5-hero' && (heroBadgeComp || heroTitleComp || heroDescComp || heroCtaComp) && (
          <div className="trait-visual-card" style={{ marginTop: 8 }}>
            <div className="trait-visual-card__head">
              <span className="trait-card-heading">活动头图文案设置</span>
            </div>
            <div className="trait-field-settings">
              {heroBadgeComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">顶部徽标</span>
                  <Input
                    size="mini"
                    value={getCompText(heroBadgeComp)}
                    placeholder="如：2026 暖冬嘉年华"
                    onChange={(v) => {
                      setCompText(heroBadgeComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {heroTitleComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">主标题</span>
                  <Input
                    size="mini"
                    value={getCompText(heroTitleComp)}
                    placeholder="输入主标题"
                    onChange={(v) => {
                      setCompText(heroTitleComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {heroDescComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">副标题</span>
                  <Input.TextArea
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    value={getCompText(heroDescComp)}
                    placeholder="输入活动简介"
                    onChange={(v) => {
                      setCompText(heroDescComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
              {heroCtaComp && (
                <div className="trait-field-item">
                  <span className="trait-field-item__label">行动按钮文案</span>
                  <Input
                    size="mini"
                    value={getCompText(heroCtaComp)}
                    placeholder="如：立即投递心愿"
                    onChange={(v) => {
                      setCompText(heroCtaComp, v)
                      syncChange()
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // 11. 限时倒计时 (h5-countdown)
  if (type === 'h5-countdown') {
    const titleComp = findByClass(sel, 'h5-countdown__title')
    const title = titleComp ? getCompText(titleComp) : ''
    const rawDeadline = String(sel.getAttributes()?.['data-deadline'] || '')

    const onDeadlineChange = (val: string) => {
      if (val) {
        sel.addAttributes({ 'data-deadline': val })
        try {
          sel.getEl?.()?.setAttribute('data-deadline', val)
        } catch {
          /* ignore */
        }
        syncCountdownPreviewDigits(sel, val)
      } else {
        sel.removeAttributes('data-deadline')
        try {
          sel.getEl?.()?.removeAttribute('data-deadline')
        } catch {
          /* ignore */
        }
      }
      syncChange()
    }

    const setQuickHours = (hours: number) => {
      const next = formatFutureLocalDatetime(hours)
      onDeadlineChange(next)
      Message.success(`已设置截止时间为 ${hours >= 24 ? `${hours / 24} 天` : `${hours} 小时`}后`)
    }

    const onTitleChange = (v: string) => {
      if (titleComp) setCompText(titleComp, v)
      syncChange()
    }

    const applyTheme = (bg: string, numBg: string) => {
      sel.addStyle({ background: bg })
      const nums = (sel as unknown as { find?: (s: string) => Component[] }).find?.('.h5-countdown__num') || []
      nums.forEach((n: Component) => n.addStyle({ background: numBg }))
      syncChange()
      Message.success('已应用倒计时主题配色')
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">倒计时设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">前缀标题文案</span>
              <Input size="mini" value={title} placeholder="如：⚡ 距特惠活动截止仅剩" onChange={onTitleChange} />
            </div>

            <div className="trait-field-item">
              <span className="trait-field-item__label">活动真实截止时间</span>
              <input
                type="datetime-local"
                className="studio-native-datetime"
                value={rawDeadline}
                onChange={(e) => onDeadlineChange(e.target.value)}
              />
              <Space size={6} wrap style={{ marginTop: 4 }}>
                <Button size="mini" type="secondary" onClick={() => setQuickHours(24)}>
                  +24小时
                </Button>
                <Button size="mini" type="secondary" onClick={() => setQuickHours(72)}>
                  +3天
                </Button>
                <Button size="mini" type="secondary" onClick={() => setQuickHours(168)}>
                  +7天
                </Button>
                {rawDeadline && (
                  <Button size="mini" type="text" status="warning" onClick={() => onDeadlineChange('')}>
                    恢复动态演示
                  </Button>
                )}
              </Space>
            </div>

            <div className="trait-field-item" style={{ marginTop: 4 }}>
              <span className="trait-field-item__label">配色主题</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #1D2129 0%, #272E3B 100%)', color: '#fff' }}
                  onClick={() => applyTheme('linear-gradient(135deg, #1D2129 0%, #272E3B 100%)', '#F53F3F')}
                >
                  黑曜炽红
                </Button>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #C41818 0%, #E02020 100%)', color: '#fff' }}
                  onClick={() => applyTheme('linear-gradient(135deg, #C41818 0%, #E02020 100%)', '#FFD21E')}
                >
                  圣诞热烈
                </Button>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #FF7D00 0%, #F53F3F 100%)', color: '#fff' }}
                  onClick={() => applyTheme('linear-gradient(135deg, #FF7D00 0%, #F53F3F 100%)', '#1D2129')}
                >
                  活力橙红
                </Button>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #165DFF 0%, #0E42D2 100%)', color: '#fff' }}
                  onClick={() => applyTheme('linear-gradient(135deg, #165DFF 0%, #0E42D2 100%)', '#FF7D00')}
                >
                  科技深蓝
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 12. 营销优惠券 (h5-coupon)
  if (type === 'h5-coupon') {
    const amountComp = findByClass(sel, 'h5-coupon__amount')
    const limitComp = findByClass(sel, 'h5-coupon__limit')
    const nameComp = findByClass(sel, 'h5-coupon__name')
    const descComp = findByClass(sel, 'h5-coupon__desc')
    const btnComp = findByClass(sel, 'h5-coupon__btn')

    const amount = amountComp ? getCompText(amountComp) : ''
    const limit = limitComp ? getCompText(limitComp) : ''
    const name = nameComp ? getCompText(nameComp) : ''
    const desc = descComp ? getCompText(descComp) : ''
    const btnText = btnComp ? getCompText(btnComp) : ''

    const onAmountChange = (v: string) => {
      if (amountComp) setCompText(amountComp, v)
      syncChange()
    }
    const onLimitChange = (v: string) => {
      if (limitComp) setCompText(limitComp, v)
      syncChange()
    }
    const onNameChange = (v: string) => {
      if (nameComp) setCompText(nameComp, v)
      syncChange()
    }
    const onDescChange = (v: string) => {
      if (descComp) setCompText(descComp, v)
      syncChange()
    }
    const onBtnTextChange = (v: string) => {
      if (btnComp) setCompText(btnComp, v)
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">优惠券设置</span>
          </div>
          <div className="trait-field-settings">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="trait-field-item">
                <span className="trait-field-item__label">优惠券金额</span>
                <Input size="mini" value={amount} placeholder="如：¥50" onChange={onAmountChange} />
              </div>
              <div className="trait-field-item">
                <span className="trait-field-item__label">门槛说明</span>
                <Input size="mini" value={limit} placeholder="如：满 299 可用" onChange={onLimitChange} />
              </div>
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">优惠券名称</span>
              <Input size="mini" value={name} placeholder="如：大促限定专享立减券" onChange={onNameChange} />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">优惠券使用限制</span>
              <Input size="mini" value={desc} placeholder="如：全场通用 · 限量领取" onChange={onDescChange} />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">领取按钮文案</span>
              <Input size="mini" value={btnText} placeholder="如：立即领取" onChange={onBtnTextChange} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 13. 吸底悬浮转化栏 (h5-fixed-bottom)
  if (type === 'h5-fixed-bottom') {
    const btnComp = findByClass(sel, 'h5-fixed-btn')
    const btnText = btnComp ? getCompText(btnComp) : ''
    const actItems = findAllByClass(sel, 'h5-fixed-act-item')

    const onBtnTextChange = (v: string) => {
      if (btnComp) setCompText(btnComp, v)
      syncChange()
    }

    const applyTheme = (bg: string) => {
      if (btnComp) btnComp.addStyle({ background: bg })
      syncChange()
      Message.success('已切换吸底按钮主色调')
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">吸底悬浮栏设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">主按钮行动文案</span>
              <Input size="mini" value={btnText} placeholder="如：立即报名抢购" onChange={onBtnTextChange} />
            </div>
            {actItems.length > 0 && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">左侧快捷操作项</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {actItems.map((item, idx) => {
                    const iconComp = findByClass(item, 'h5-fixed-act-icon')
                    const labelComp = findByClass(item, 'h5-fixed-act-label')
                    return (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 6 }}>
                        <Input
                          size="mini"
                          value={iconComp ? getCompText(iconComp) : ''}
                          placeholder="图标"
                          onChange={(v) => {
                            if (iconComp) setCompText(iconComp, v)
                            syncChange()
                          }}
                        />
                        <Input
                          size="mini"
                          value={labelComp ? getCompText(labelComp) : ''}
                          placeholder={`按钮 ${idx + 1}`}
                          onChange={(v) => {
                            if (labelComp) setCompText(labelComp, v)
                            syncChange()
                          }}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="trait-field-item" style={{ marginTop: 4 }}>
              <span className="trait-field-item__label">主按钮风格</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <Button
                  size="mini"
                  style={{ background: 'linear-gradient(135deg, #FF7D00 0%, #F53F3F 100%)', color: '#fff' }}
                  onClick={() => applyTheme('linear-gradient(135deg, #FF7D00 0%, #F53F3F 100%)')}
                >
                  抢购橙红
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#C41818', color: '#fff' }}
                  onClick={() => applyTheme('#C41818')}
                >
                  圣诞热烈红
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#165DFF', color: '#fff' }}
                  onClick={() => applyTheme('#165DFF')}
                >
                  经典科技蓝
                </Button>
                <Button
                  size="mini"
                  style={{ background: '#00B42A', color: '#fff' }}
                  onClick={() => applyTheme('#00B42A')}
                >
                  生机活力绿
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 14. FAQ 折叠问答规则 (h5-collapse)
  if (type === 'h5-collapse') {
    const titleComp = findByClass(sel, 'h5-collapse__title')
    const bodyComp = findByClass(sel, 'h5-collapse__body')
    const title = titleComp ? getCompText(titleComp) : ''
    const content = bodyComp ? getCompText(bodyComp) : ''

    const onTitleChange = (v: string) => {
      if (titleComp) setCompText(titleComp, v)
      syncChange()
    }

    const onContentChange = (v: string) => {
      if (bodyComp) setCompText(bodyComp, v)
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">折叠面板设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">问答 / 规则标题</span>
              <Input size="mini" value={title} placeholder="如：📌 活动规则与常见疑问解答" onChange={onTitleChange} />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">展开内容详情</span>
              <Input.TextArea
                autoSize={{ minRows: 3, maxRows: 6 }}
                value={content}
                placeholder="输入详细规则解答..."
                onChange={onContentChange}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 15. 数据三列 (h5-stats)
  if (type === 'h5-stats') {
    const vals = findAllByClass(sel, 'h5-stat__value')
    const labels = findAllByClass(sel, 'h5-stat__label')
    const count = Math.max(vals.length, labels.length)

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">数据三列设置</span>
          </div>
          <div className="trait-field-settings">
            {Array.from({ length: count }).map((_, idx) => {
              const vComp = vals[idx]
              const lComp = labels[idx]
              return (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">数值 {idx + 1}</span>
                    <Input
                      size="mini"
                      value={vComp ? getCompText(vComp) : ''}
                      placeholder="如：99.8k"
                      onChange={(v) => {
                        if (vComp) setCompText(vComp, v)
                        syncChange()
                      }}
                    />
                  </div>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">说明 {idx + 1}</span>
                    <Input
                      size="mini"
                      value={lComp ? getCompText(lComp) : ''}
                      placeholder="如：今日访客"
                      onChange={(v) => {
                        if (lComp) setCompText(lComp, v)
                        syncChange()
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // 16. 顶部吸顶导航栏 (h5-nav)
  if (type === 'h5-nav') {
    const items = findAllByClass(sel, 'h5-nav__item')

    const setActiveIdx = (activeIdx: number) => {
      items.forEach((item, i) => {
        if (i === activeIdx) item.addClass('is-active')
        else item.removeClass('is-active')
      })
      syncChange()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">
              吸顶导航栏（共 {items.length} 项）
            </span>
          </div>
          <div className="trait-field-settings">
            {items.map((item, idx) => {
              const isActive = (item.getClasses?.() || []).includes('is-active')
              return (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr auto',
                    gap: 6,
                    alignItems: 'center',
                  }}
                >
                  <Input
                    size="mini"
                    value={getCompText(item)}
                    placeholder={`导航 ${idx + 1}`}
                    onChange={(v) => {
                      setCompText(item, v)
                      syncChange()
                    }}
                  />
                  <Input
                    size="mini"
                    value={String(item.getAttributes()?.href || '#')}
                    placeholder="#anchor"
                    onChange={(v) => {
                      item.addAttributes({ href: v || '#' })
                      syncChange()
                    }}
                  />
                  <Button
                    size="mini"
                    type={isActive ? 'primary' : 'secondary'}
                    onClick={() => setActiveIdx(idx)}
                  >
                    {isActive ? '当前' : '设为激活'}
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // 17. 快捷交互金刚区 (h5-action-grid)
  if (type === 'h5-action-grid') {
    const cards = findAllByClass(sel, 'h5-action-card')

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">
              快捷金刚区（共 {cards.length} 项）
            </span>
          </div>
          <div className="trait-field-settings">
            {cards.map((card, idx) => {
              const tComp = findByClass(card, 'h5-action-card__title')
              const dComp = findByClass(card, 'h5-action-card__desc')
              const cAttrs = card.getAttributes?.() || {}
              const act = String(cAttrs['data-h5-action'] || 'url')
              return (
                <div key={idx} className="trait-sub-block" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
                    <div className="trait-field-item">
                      <span className="trait-field-item__label">入口 {idx + 1} 标题</span>
                      <Input
                        size="mini"
                        value={tComp ? getCompText(tComp) : ''}
                        placeholder="主标题"
                        onChange={(v) => {
                          if (tComp) setCompText(tComp, v)
                          syncChange()
                        }}
                      />
                    </div>
                    <div className="trait-field-item">
                      <span className="trait-field-item__label">副标题说明</span>
                      <Input
                        size="mini"
                        value={dComp ? getCompText(dComp) : ''}
                        placeholder="副标题"
                        onChange={(v) => {
                          if (dComp) setCompText(dComp, v)
                          syncChange()
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '108px minmax(0, 1fr)', gap: 6 }}>
                    <Select
                      size="mini"
                      value={act}
                      onChange={(val) => {
                        card.addAttributes({ 'data-h5-action': val })
                        syncChange()
                      }}
                    >
                      <Select.Option value="url">跳转链接</Select.Option>
                      <Select.Option value="scroll">锚点滚动</Select.Option>
                      <Select.Option value="modal">弹窗提示</Select.Option>
                      <Select.Option value="copy">复制口令</Select.Option>
                      <Select.Option value="tel">一键拨号</Select.Option>
                    </Select>
                    {act === 'url' && (
                      <Input
                        size="mini"
                        value={String(cAttrs.href || '#')}
                        placeholder="https://..."
                        onChange={(v) => {
                          card.addAttributes({ href: v || '#' })
                          syncChange()
                        }}
                      />
                    )}
                    {act === 'scroll' && (
                      <Input
                        size="mini"
                        value={String(cAttrs['data-scroll-target'] || '')}
                        placeholder="如 #christmas-form"
                        onChange={(v) => {
                          card.addAttributes({ 'data-scroll-target': v })
                          syncChange()
                        }}
                      />
                    )}
                    {act === 'tel' && (
                      <Input
                        size="mini"
                        value={String(cAttrs['data-tel'] || '')}
                        placeholder="400-888-2026"
                        onChange={(v) => {
                          card.addAttributes({ 'data-tel': v, href: v ? `tel:${v}` : '#' })
                          syncChange()
                        }}
                      />
                    )}
                    {act === 'copy' && (
                      <Input
                        size="mini"
                        value={String(cAttrs['data-copy-text'] || '')}
                        placeholder="要复制的口令内容"
                        onChange={(v) => {
                          card.addAttributes({ 'data-copy-text': v })
                          syncChange()
                        }}
                      />
                    )}
                    {act === 'modal' && (
                      <Input
                        size="mini"
                        value={String(cAttrs['data-modal-content'] || '')}
                        placeholder="弹窗正文说明"
                        onChange={(v) => {
                          card.addAttributes({ 'data-modal-content': v })
                          syncChange()
                        }}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return null
}


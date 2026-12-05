import type { Component, Editor } from 'grapesjs'
import { Button, Input, Message } from '@arco-design/web-react'
import { IconUpload } from '@arco-design/web-react/icon'
import { findAllByClass, findByClass, getCompText, setCompText } from '@/grapes/blocks/text'
import { readComponentImageSrc, writeComponentImageSrc } from '@/grapes/blocks/shared'
import { resolveMediaUpload } from '@/grapes/persistence/cloudAdapter'

type Props = {
  sel: Component
  editor: Editor
  type: string
  syncChange: () => void
}

export const EXTRA_MARKETING_TYPES = new Set([
  'h5-product-grid',
  'h5-marquee',
  'h5-tabs',
  'h5-steps',
  'h5-qrcode-card',
])

export function ExtraMarketingTraits({ sel, editor, type, syncChange }: Props) {
  // 1. 实时战报跑马灯 (h5-marquee)
  if (type === 'h5-marquee') {
    const tagComp = findByClass(sel, 'h5-marquee__tag')
    const trackComp = findByClass(sel, 'h5-marquee__track')
    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span>战报跑马灯配置</span>
          </div>
          <div className="trait-field-settings">
            {tagComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">左侧角标</span>
                <Input
                  size="mini"
                  value={getCompText(tagComp)}
                  onChange={(v) => {
                    setCompText(tagComp, v)
                    syncChange()
                  }}
                />
              </div>
            )}
            {trackComp && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">滚动播报内容</span>
                <Input.TextArea
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  value={getCompText(trackComp)}
                  onChange={(v) => {
                    setCompText(trackComp, v)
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

  // 2. 双列商品橱窗 (h5-product-grid)
  if (type === 'h5-product-grid') {
    const cards = findAllByClass(sel, 'h5-pgrid__card')
    const uploadCardImg = (card: Component, idx: number) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void resolveMediaUpload(file).then((url) => {
          writeComponentImageSrc(card, url, 'h5-pgrid__img')
          try {
            editor.AssetManager.add({ src: url, name: file.name })
          } catch {
            /* ignore */
          }
          syncChange()
          Message.success(`已更换商品 ${idx + 1} 配图`)
        })
      }
      input.click()
    }

    return (
      <div className="trait-form-config-group">
        {cards.map((card, idx) => {
          const badgeC = findByClass(card, 'h5-pgrid__badge')
          const titleC = findByClass(card, 'h5-pgrid__title')
          const priceC = findByClass(card, 'h5-pgrid__price')
          const compareC = findByClass(card, 'h5-pgrid__compare')
          return (
            <div key={idx} className="trait-visual-card">
              <div className="trait-visual-card__head">
                <span>橱窗商品 #{idx + 1}</span>
                <Button
                  size="mini"
                  type="primary"
                  icon={<IconUpload />}
                  onClick={() => uploadCardImg(card, idx)}
                >
                  换商品图
                </Button>
              </div>
              <div className="trait-field-settings">
                <div className="trait-field-item">
                  <span className="trait-field-item__label">商品名称</span>
                  <Input
                    size="mini"
                    value={titleC ? getCompText(titleC) : ''}
                    onChange={(v) => {
                      if (titleC) setCompText(titleC, v)
                      syncChange()
                    }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">角标</span>
                    <Input
                      size="mini"
                      value={badgeC ? getCompText(badgeC) : ''}
                      onChange={(v) => {
                        if (badgeC) setCompText(badgeC, v)
                        syncChange()
                      }}
                    />
                  </div>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">秒杀价</span>
                    <Input
                      size="mini"
                      value={priceC ? getCompText(priceC) : ''}
                      onChange={(v) => {
                        if (priceC) setCompText(priceC, v)
                        syncChange()
                      }}
                    />
                  </div>
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">划线价</span>
                    <Input
                      size="mini"
                      value={compareC ? getCompText(compareC) : ''}
                      onChange={(v) => {
                        if (compareC) setCompText(compareC, v)
                        syncChange()
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // 3. 选项卡切换 (h5-tabs)
  if (type === 'h5-tabs') {
    const btns = findAllByClass(sel, 'h5-tabs__btn')
    const panels = findAllByClass(sel, 'h5-tabs__panel')
    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span>选项卡内容配置（{btns.length} 栏）</span>
          </div>
          <div className="trait-field-settings">
            {btns.map((btn, idx) => {
              const panel = panels[idx]
              return (
                <div key={idx} className="trait-sub-block">
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">标签 {idx + 1} 标题</span>
                    <Input
                      size="mini"
                      value={getCompText(btn)}
                      onChange={(v) => {
                        setCompText(btn, v)
                        syncChange()
                      }}
                    />
                  </div>
                  {panel && (
                    <div className="trait-field-item" style={{ marginTop: 6 }}>
                      <span className="trait-field-item__label">对应面板正文</span>
                      <Input.TextArea
                        autoSize={{ minRows: 2, maxRows: 4 }}
                        value={getCompText(panel)}
                        onChange={(v) => {
                          setCompText(panel, v)
                          syncChange()
                        }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // 4. 活动流程时间轴 (h5-steps)
  if (type === 'h5-steps') {
    const items = findAllByClass(sel, 'h5-steps__item')
    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span>流程步骤设置（共 {items.length} 步）</span>
          </div>
          <div className="trait-field-settings">
            {items.map((item, idx) => {
              const tComp = findByClass(item, 'h5-steps__title')
              const dComp = findByClass(item, 'h5-steps__desc')
              return (
                <div key={idx} className="trait-sub-block">
                  <div className="trait-field-item">
                    <span className="trait-field-item__label">步骤 0{idx + 1} 标题</span>
                    <Input
                      size="mini"
                      value={tComp ? getCompText(tComp) : ''}
                      onChange={(v) => {
                        if (tComp) setCompText(tComp, v)
                        syncChange()
                      }}
                    />
                  </div>
                  <div className="trait-field-item" style={{ marginTop: 4 }}>
                    <span className="trait-field-item__label">补充说明</span>
                    <Input
                      size="mini"
                      value={dComp ? getCompText(dComp) : ''}
                      onChange={(v) => {
                        if (dComp) setCompText(dComp, v)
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

  // 5. 私域活码卡 (h5-qrcode-card)
  if (type === 'h5-qrcode-card') {
    const titleC = findByClass(sel, 'h5-qrcode__title')
    const descC = findByClass(sel, 'h5-qrcode__desc')
    const btnC = findByClass(sel, 'h5-qrcode__btn')
    const qrSrc = readComponentImageSrc(sel, 'h5-qrcode__img')
    const copyWechat = String(btnC?.getAttributes()?.['data-copy-text'] || '')

    const uploadQr = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = () => {
        const file = input.files?.[0]
        if (!file) return
        void resolveMediaUpload(file).then((url) => {
          writeComponentImageSrc(sel, url, 'h5-qrcode__img')
          syncChange()
          Message.success('二维码图片已更新')
        })
      }
      input.click()
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span>私域活码吸粉设置</span>
            <Button size="mini" type="primary" icon={<IconUpload />} onClick={uploadQr}>
              上传二维码
            </Button>
          </div>
          {qrSrc && (
            <div className="trait-img-preview" onClick={uploadQr} style={{ marginBottom: 8 }}>
              <img src={qrSrc} alt="活码预览" style={{ height: 96, objectFit: 'contain' }} />
            </div>
          )}
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">引导主标题</span>
              <Input
                size="mini"
                value={titleC ? getCompText(titleC) : ''}
                onChange={(v) => {
                  if (titleC) setCompText(titleC, v)
                  syncChange()
                }}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">福利副标题</span>
              <Input
                size="mini"
                value={descC ? getCompText(descC) : ''}
                onChange={(v) => {
                  if (descC) setCompText(descC, v)
                  syncChange()
                }}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">点击复制的微信号</span>
              <Input
                size="mini"
                value={copyWechat}
                placeholder="如：VIP_Helper_2026"
                onChange={(v) => {
                  btnC?.addAttributes({ 'data-copy-text': v })
                  syncChange()
                }}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

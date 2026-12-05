import { useState } from 'react'
import { Button, Tag } from '@arco-design/web-react'
import { IconApps, IconDesktop, IconMobile, IconPlus } from '@arco-design/web-react/icon'
import {
  STUDIO_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateMeta,
} from '@/grapes/templates/registry'

type Props = {
  currentTitle: string
  onApplyTemplate: (tpl: TemplateMeta, mode: 'switch' | 'new' | 'reset') => void
  onOpenFullModal: () => void
}

export function TemplateSidebarPanel({
  currentTitle,
  onApplyTemplate,
  onOpenFullModal,
}: Props) {
  const [cat, setCat] = useState<TemplateCategory>('all')

  const list = STUDIO_TEMPLATES.filter((t) => cat === 'all' || t.category === cat)

  return (
    <div className="tpl-side">
      <div className="tpl-side__banner">
        <div>
          <div className="tpl-side__banner-title">多场景行业模板库</div>
          <div className="tpl-side__banner-sub">含数据大屏、电商秒杀、峰会与团购</div>
        </div>
        <Button size="mini" type="primary" icon={<IconApps />} onClick={onOpenFullModal}>
          全屏浏览
        </Button>
      </div>

      <div className="tpl-side__cats">
        {TEMPLATE_CATEGORIES.slice(0, 5).map((item) => (
          <button
            key={item.key}
            type="button"
            className={`editor-block-cats__pill${cat === item.key ? ' is-active' : ''}`}
            onClick={() => setCat(item.key)}
          >
            {item.label.replace('模板', '')}
          </button>
        ))}
      </div>

      <div className="tpl-side__list">
        {list.map((tpl) => {
          const active = currentTitle === tpl.pageTitle
          return (
            <div
              key={tpl.id}
              className={`tpl-side-card${active ? ' is-active' : ''}`}
              onClick={() => onApplyTemplate(tpl, 'switch')}
            >
              <div
                className="tpl-side-card__swatch"
                style={{ background: tpl.accentGradient }}
              >
                {tpl.defaultDevice === 'desktop' ? <IconDesktop /> : <IconMobile />}
              </div>
              <div className="tpl-side-card__info">
                <div className="tpl-side-card__row">
                  <strong className="tpl-side-card__name">{tpl.pageTitle}</strong>
                  <Tag size="small" color={tpl.category === 'screen' ? 'purple' : 'arcoblue'}>
                    {tpl.categoryLabel}
                  </Tag>
                </div>
                <div className="tpl-side-card__desc">{tpl.description}</div>
                <div className="tpl-side-card__btns" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="tpl-side-card__link-btn"
                    onClick={() => onApplyTemplate(tpl, active ? 'reset' : 'switch')}
                  >
                    {active ? '重置此模板' : '切换至此模板'}
                  </button>
                  <button
                    type="button"
                    className="tpl-side-card__link-btn is-primary"
                    onClick={() => onApplyTemplate(tpl, 'new')}
                  >
                    <IconPlus /> 克隆新页
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Modal, Input, Button, Tag } from '@arco-design/web-react'
import {
  IconApps,
  IconDesktop,
  IconMobile,
  IconPlus,
  IconSearch,
  IconSwap,
} from '@arco-design/web-react/icon'
import {
  STUDIO_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateMeta,
} from '@/grapes/templates/registry'

type Props = {
  visible: boolean
  onClose: () => void
  currentTitle: string
  onApplyTemplate: (tpl: TemplateMeta, mode: 'switch' | 'new' | 'reset') => void
}

export function TemplateCenterModal({
  visible,
  onClose,
  currentTitle,
  onApplyTemplate,
}: Props) {
  const [category, setCategory] = useState<TemplateCategory>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return STUDIO_TEMPLATES.filter((item) => {
      const catOk = category === 'all' || item.category === category
      const qOk =
        !q ||
        item.pageTitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [category, query])

  return (
    <Modal
      title={
        <div className="tpl-modal-head">
          <span className="tpl-modal-head__icon">
            <IconApps />
          </span>
          <div>
            <div className="tpl-modal-head__title">精选多端模板中心</div>
            <div className="tpl-modal-head__sub">
              覆盖移动端 H5 大促、峰会报名、本地生活及桌面端实时数据大屏，一键创建或切换
            </div>
          </div>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 920, maxWidth: '94vw' }}
      className="tpl-center-modal"
      unmountOnExit
      alignCenter
      maskClosable
      autoFocus={false}
      focusLock={false}
    >
      <div className="tpl-center-toolbar">
        <div className="tpl-center-cats" role="tablist" aria-label="模板场景分类">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={category === cat.key}
              className={`tpl-center-cat-btn${category === cat.key ? ' is-active' : ''}`}
              onClick={() => setCategory(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <Input
          size="small"
          allowClear
          prefix={<IconSearch />}
          placeholder="搜索模板，如：数据大屏、秒杀、峰会..."
          value={query}
          onChange={setQuery}
          className="tpl-center-search"
        />
      </div>

      <div className="tpl-center-grid">
        {filtered.map((tpl) => {
          const isCurrent = currentTitle === tpl.pageTitle
          return (
            <div key={tpl.id} className={`tpl-card${isCurrent ? ' is-current' : ''}`}>
              <div
                className={`tpl-card__preview${tpl.isDarkPreview ? ' is-dark' : ''}`}
                style={{ background: tpl.accentGradient }}
              >
                <div className="tpl-card__top-badges">
                  <span className="tpl-card__cat-pill">{tpl.categoryLabel}</span>
                  <span className="tpl-card__device-pill">
                    {tpl.defaultDevice === 'desktop' ? <IconDesktop /> : <IconMobile />}
                    {tpl.defaultDevice === 'desktop' ? '1024 大屏' : '375 H5'}
                  </span>
                </div>

                {/* 精致微缩骨架示意 */}
                <div className="tpl-card__wireframe" aria-hidden>
                  {tpl.category === 'screen' ? (
                    <div className="tpl-wf-screen">
                      <div className="tpl-wf-bar" />
                      <div className="tpl-wf-kpis">
                        <span /><span /><span /><span />
                      </div>
                      <div className="tpl-wf-charts">
                        <div className="tpl-wf-chart-main" />
                        <div className="tpl-wf-chart-side" />
                      </div>
                    </div>
                  ) : (
                    <div className="tpl-wf-mobile">
                      <div className="tpl-wf-hero" />
                      <div className="tpl-wf-row" />
                      <div className="tpl-wf-cards"><span /><span /></div>
                    </div>
                  )}
                </div>
              </div>

              <div className="tpl-card__body">
                <div className="tpl-card__title-row">
                  <strong className="tpl-card__name">{tpl.pageTitle}</strong>
                  <Tag size="small" color={tpl.category === 'screen' ? 'purple' : 'arcoblue'}>
                    {tpl.badge}
                  </Tag>
                </div>
                <p className="tpl-card__desc">{tpl.description}</p>

                <div className="tpl-card__actions">
                  <Button
                    size="mini"
                    type="primary"
                    icon={<IconPlus />}
                    onClick={() => {
                      onApplyTemplate(tpl, 'new')
                      onClose()
                    }}
                  >
                    以此新建页
                  </Button>
                  <Button
                    size="mini"
                    type="secondary"
                    icon={<IconSwap />}
                    onClick={() => {
                      onApplyTemplate(tpl, isCurrent ? 'reset' : 'switch')
                      onClose()
                    }}
                  >
                    {isCurrent ? '重置模板' : '打开模板页'}
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}

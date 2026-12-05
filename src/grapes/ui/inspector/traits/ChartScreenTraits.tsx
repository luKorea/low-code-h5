import type { Component, Editor } from 'grapesjs'
import { Button, Input, Radio, Select, Switch } from '@arco-design/web-react'
import { IconDelete, IconPlus } from '@arco-design/web-react/icon'
import {
  CHART_COMPONENT_TYPES,
  DEFAULT_BAR_ITEMS,
  DEFAULT_FEED_ROWS,
  DEFAULT_KPI_ITEMS,
  DEFAULT_LINE_POINTS,
  DEFAULT_PIE_SLICES,
  type ChartBarItem,
  type ChartFeedRow,
  type ChartKpiItem,
  type ChartKpiStatus,
  type ChartLinePoint,
  type ChartPieSlice,
} from '@/grapes/blocks/charts'

export { CHART_COMPONENT_TYPES }

type Props = {
  sel: Component
  editor: Editor
  type: string
  syncChange: () => void
}

const ACCENT_PALETTE = [
  { label: '电光青', value: '#38BDF8' },
  { label: '星云靛', value: '#818CF8' },
  { label: '极光绿', value: '#10B981' },
  { label: '流金橙', value: '#F59E0B' },
  { label: '霓虹粉', value: '#F472B6' },
  { label: '赛博紫', value: '#A855F7' },
]

function parseJsonAttr<T>(raw: unknown, fallback: T[]): T[] {
  if (typeof raw !== 'string' || !raw.trim()) return fallback.map((item) => ({ ...item }))
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as T[]
    }
  } catch {
    /* ignore malformed JSON and fall back */
  }
  return fallback.map((item) => ({ ...item }))
}

function normalizeHexColor(raw: string | undefined, fallback: string): string {
  const s = (raw || '').trim()
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
  }
  return fallback
}

function updateAttrs(sel: Component, patch: Record<string, string>, syncChange: () => void) {
  sel.addAttributes(patch)
  try {
    const el = sel.getEl?.()
    if (el) {
      for (const [k, v] of Object.entries(patch)) {
        if (el.getAttribute(k) !== v) {
          el.setAttribute(k, v)
        }
      }
    }
  } catch {
    /* canvas DOM may not be mounted in headless context */
  }
  syncChange()
}

function ColorSwatchBar({
  value,
  onChange,
}: {
  value: string
  onChange: (hex: string) => void
}) {
  const normalized = normalizeHexColor(value, '#38BDF8')
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {ACCENT_PALETTE.map((preset) => {
        const active = normalized.toLowerCase() === preset.value.toLowerCase()
        return (
          <button
            key={preset.value}
            type="button"
            title={preset.label}
            onClick={() => onChange(preset.value)}
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: preset.value,
              border: active ? '2px solid var(--studio-primary)' : '1px solid var(--studio-line)',
              boxShadow: active ? '0 0 0 2px var(--studio-primary-ring)' : 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          />
        )
      })}
      <input
        type="color"
        aria-label="自定义主色"
        value={normalized}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: 26,
          height: 22,
          padding: 0,
          border: '1px solid var(--studio-line)',
          borderRadius: 6,
          background: 'var(--studio-sunken)',
          cursor: 'pointer',
        }}
      />
    </div>
  )
}

function ThemeModeSwitch({
  value,
  onChange,
}: {
  value: string
  onChange: (theme: string) => void
}) {
  const mode = value === 'light' ? 'light' : 'dark'
  return (
    <div className="trait-field-item trait-field-item--row">
      <span className="trait-field-item__label">卡片皮肤模式</span>
      <Radio.Group
        type="button"
        size="mini"
        value={mode}
        onChange={(v) => onChange(String(v))}
      >
        <Radio value="dark">深色大屏</Radio>
        <Radio value="light">浅色 H5</Radio>
      </Radio.Group>
    </div>
  )
}

export function ChartScreenTraits({ sel, type, syncChange }: Props) {
  const attrs = (sel.getAttributes?.() || {}) as Record<string, string | undefined>

  // 1. 大屏科技顶栏 (chart-header)
  if (type === 'chart-header') {
    const title = attrs['data-title'] ?? '全域数字化经营实时驾驶舱'
    const badge = attrs['data-badge'] ?? 'LIVE BI V4.2'
    const subtitle = attrs['data-subtitle'] ?? '数据延迟 < 1.2s · 实时刷新'
    const theme = attrs['data-theme'] || 'cyan'

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">大屏科技顶栏配置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">大屏主标题</span>
              <Input
                size="mini"
                value={title}
                onChange={(v) => updateAttrs(sel, { 'data-title': v }, syncChange)}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              <div className="trait-field-item" style={{ minWidth: 0 }}>
                <span className="trait-field-item__label">左上角呼吸徽标</span>
                <Input
                  size="mini"
                  value={badge}
                  onChange={(v) => updateAttrs(sel, { 'data-badge': v }, syncChange)}
                />
              </div>
              <div className="trait-field-item" style={{ minWidth: 0 }}>
                <span className="trait-field-item__label">霓虹主题外观</span>
                <Select
                  size="mini"
                  value={theme}
                  onChange={(v) => updateAttrs(sel, { 'data-theme': String(v) }, syncChange)}
                >
                  <Select.Option value="cyan">电光青（默认大屏）</Select.Option>
                  <Select.Option value="emerald">极光绿（实时监控）</Select.Option>
                  <Select.Option value="purple">赛博紫（智能驾驶舱）</Select.Option>
                  <Select.Option value="light">清爽浅色（H5 页面）</Select.Option>
                </Select>
              </div>
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">右侧状态副标题</span>
              <Input
                size="mini"
                value={subtitle}
                onChange={(v) => updateAttrs(sel, { 'data-subtitle': v }, syncChange)}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 2. 核心指标卡组 (chart-kpi)
  if (type === 'chart-kpi') {
    const cols = attrs['data-cols'] === '2' ? '2' : '4'
    const theme = attrs['data-theme'] || 'dark'
    const items = parseJsonAttr<ChartKpiItem>(attrs['data-items'], DEFAULT_KPI_ITEMS)

    const commitItems = (next: ChartKpiItem[]) => {
      updateAttrs(sel, { 'data-items': JSON.stringify(next) }, syncChange)
    }

    const patchItem = (idx: number, patch: Partial<ChartKpiItem>) => {
      const next = items.map((it, i) => (i === idx ? { ...it, ...patch } : it))
      commitItems(next)
    }

    const addItem = () => {
      const next: ChartKpiItem[] = [
        ...items,
        {
          label: `新增指标 ${items.length + 1}`,
          value: '8,640',
          trend: '较昨日 +9.5%',
          status: 'cyan',
        },
      ]
      commitItems(next)
    }

    const removeItem = (idx: number) => {
      if (items.length <= 1) return
      commitItems(items.filter((_, i) => i !== idx))
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">指标卡组布局与皮肤</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">网格列数</span>
              <Radio.Group
                type="button"
                size="mini"
                value={cols}
                onChange={(v) => updateAttrs(sel, { 'data-cols': String(v) }, syncChange)}
              >
                <Radio value="4">响应式 4 列</Radio>
                <Radio value="2">固定 2 列</Radio>
              </Radio.Group>
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">卡片皮肤预设</span>
              <Select
                size="mini"
                value={theme}
                onChange={(v) => updateAttrs(sel, { 'data-theme': String(v) }, syncChange)}
              >
                <Select.Option value="dark">深空半透明（大屏默认）</Select.Option>
                <Select.Option value="dark-cyan">霓虹青高光边框</Select.Option>
                <Select.Option value="dark-emerald">极光绿高光边框</Select.Option>
                <Select.Option value="light">清爽白底卡片（H5 通用）</Select.Option>
              </Select>
            </div>
          </div>
        </div>

        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">指标卡片列表（{items.length} 项）</span>
            <Button size="mini" type="primary" icon={<IconPlus />} onClick={addItem}>
              新增指标
            </Button>
          </div>
          <div className="trait-field-settings">
            {items.map((item, idx) => (
              <div key={idx} className="trait-sub-block">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                  }}
                >
                  <span className="trait-field-item__label">指标卡 #{idx + 1}</span>
                  <Button
                    size="mini"
                    type="text"
                    status="danger"
                    icon={<IconDelete />}
                    disabled={items.length <= 1}
                    onClick={() => removeItem(idx)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">指标名称</span>
                    <Input
                      size="mini"
                      value={item.label}
                      onChange={(v) => patchItem(idx, { label: v })}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">核心数值</span>
                    <Input
                      size="mini"
                      value={item.value}
                      onChange={(v) => patchItem(idx, { value: v })}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">趋势说明</span>
                    <Input
                      size="mini"
                      value={item.trend}
                      onChange={(v) => patchItem(idx, { trend: v })}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">状态标识色</span>
                    <Select
                      size="mini"
                      value={item.status || 'up'}
                      onChange={(v) => patchItem(idx, { status: v as ChartKpiStatus })}
                    >
                      <Select.Option value="up">上涨绿 (up)</Select.Option>
                      <Select.Option value="cyan">脉冲青 (cyan)</Select.Option>
                      <Select.Option value="warn">预警橙 (warn)</Select.Option>
                      <Select.Option value="down">回落红 (down)</Select.Option>
                    </Select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 3. 流光折线/面积图 (chart-line)
  if (type === 'chart-line') {
    const title = attrs['data-title'] ?? '24H 营收与流量脉冲趋势'
    const unit = attrs['data-unit'] ?? '单位：万元 / 小时'
    const color = attrs['data-color'] || '#38BDF8'
    const showArea = attrs['data-area'] !== 'false'
    const theme = attrs['data-theme'] || 'dark'
    const points = parseJsonAttr<ChartLinePoint>(attrs['data-points'], DEFAULT_LINE_POINTS)

    const commitPoints = (next: ChartLinePoint[]) => {
      updateAttrs(sel, { 'data-points': JSON.stringify(next) }, syncChange)
    }

    const patchPoint = (idx: number, patch: Partial<ChartLinePoint>) => {
      commitPoints(points.map((pt, i) => (i === idx ? { ...pt, ...patch } : pt)))
    }

    const addPoint = () => {
      const lastVal = points[points.length - 1]?.value ?? 200
      commitPoints([
        ...points,
        { label: `T+${points.length + 1}`, value: Math.round(lastVal * 1.08) },
      ])
    }

    const removePoint = (idx: number) => {
      if (points.length <= 1) return
      commitPoints(points.filter((_, i) => i !== idx))
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">折线图基础与外观</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">图表标题</span>
              <Input
                size="mini"
                value={title}
                onChange={(v) => updateAttrs(sel, { 'data-title': v }, syncChange)}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">单位 / 右上副标题</span>
              <Input
                size="mini"
                value={unit}
                onChange={(v) => updateAttrs(sel, { 'data-unit': v }, syncChange)}
              />
            </div>
            <ThemeModeSwitch
              value={theme}
              onChange={(nextTheme) => updateAttrs(sel, { 'data-theme': nextTheme }, syncChange)}
            />
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">渐变面积填充</span>
              <Switch
                size="small"
                checked={showArea}
                onChange={(checked) =>
                  updateAttrs(sel, { 'data-area': checked ? 'true' : 'false' }, syncChange)
                }
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">折线主色调</span>
              <ColorSwatchBar
                value={color}
                onChange={(hex) => updateAttrs(sel, { 'data-color': hex }, syncChange)}
              />
            </div>
          </div>
        </div>

        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">序列数据点（{points.length} 点）</span>
            <Button size="mini" type="primary" icon={<IconPlus />} onClick={addPoint}>
              新增数据点
            </Button>
          </div>
          <div className="trait-field-settings">
            {points.map((pt, idx) => (
              <div key={idx} className="trait-sub-block">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto',
                    gap: 6,
                    alignItems: 'end',
                  }}
                >
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">X 轴标签 #{idx + 1}</span>
                    <Input
                      size="mini"
                      value={pt.label}
                      onChange={(v) => patchPoint(idx, { label: v })}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">数值</span>
                    <Input
                      size="mini"
                      type="number"
                      value={String(pt.value)}
                      onChange={(v) =>
                        patchPoint(idx, { value: v.trim() === '' ? 0 : Number(v) || 0 })
                      }
                    />
                  </div>
                  <Button
                    size="mini"
                    type="text"
                    status="danger"
                    icon={<IconDelete />}
                    disabled={points.length <= 1}
                    onClick={() => removePoint(idx)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 4. 环形饼图/占比图 (chart-pie)
  if (type === 'chart-pie') {
    const title = attrs['data-title'] ?? '核心渠道流量与成交占比'
    const sub = attrs['data-sub'] ?? '实时全渠道汇总'
    const centerLabel = attrs['data-center-label'] ?? '总计渠道'
    const isDonut = attrs['data-donut'] !== 'false'
    const theme = attrs['data-theme'] || 'dark'
    const slices = parseJsonAttr<ChartPieSlice>(attrs['data-slices'], DEFAULT_PIE_SLICES)

    const commitSlices = (next: ChartPieSlice[]) => {
      updateAttrs(sel, { 'data-slices': JSON.stringify(next) }, syncChange)
    }

    const patchSlice = (idx: number, patch: Partial<ChartPieSlice>) => {
      commitSlices(slices.map((s, i) => (i === idx ? { ...s, ...patch } : s)))
    }

    const addSlice = () => {
      const nextColor = ACCENT_PALETTE[slices.length % ACCENT_PALETTE.length]?.value || '#38BDF8'
      commitSlices([
        ...slices,
        { name: `新增渠道 ${slices.length + 1}`, value: 150, color: nextColor },
      ])
    }

    const removeSlice = (idx: number) => {
      if (slices.length <= 1) return
      commitSlices(slices.filter((_, i) => i !== idx))
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">饼图样式与中心文案</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">图表标题</span>
              <Input
                size="mini"
                value={title}
                onChange={(v) => updateAttrs(sel, { 'data-title': v }, syncChange)}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">右上副标题</span>
              <Input
                size="mini"
                value={sub}
                onChange={(v) => updateAttrs(sel, { 'data-sub': v }, syncChange)}
              />
            </div>
            <ThemeModeSwitch
              value={theme}
              onChange={(nextTheme) => updateAttrs(sel, { 'data-theme': nextTheme }, syncChange)}
            />
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">图表形态</span>
              <Radio.Group
                type="button"
                size="mini"
                value={isDonut ? 'true' : 'false'}
                onChange={(v) => updateAttrs(sel, { 'data-donut': String(v) }, syncChange)}
              >
                <Radio value="true">精致环形图</Radio>
                <Radio value="false">实心饼图</Radio>
              </Radio.Group>
            </div>
            {isDonut && (
              <div className="trait-field-item">
                <span className="trait-field-item__label">环形中心标题</span>
                <Input
                  size="mini"
                  value={centerLabel}
                  onChange={(v) => updateAttrs(sel, { 'data-center-label': v }, syncChange)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">扇区数据配置（{slices.length} 项）</span>
            <Button size="mini" type="primary" icon={<IconPlus />} onClick={addSlice}>
              新增扇区
            </Button>
          </div>
          <div className="trait-field-settings">
            {slices.map((slice, idx) => (
              <div key={idx} className="trait-sub-block">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '28px minmax(0, 1fr) auto',
                    gap: 6,
                    alignItems: 'end',
                    marginBottom: 6,
                  }}
                >
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">色块</span>
                    <input
                      type="color"
                      aria-label={`扇区 ${idx + 1} 颜色`}
                      value={normalizeHexColor(slice.color, '#38BDF8')}
                      onChange={(e) => patchSlice(idx, { color: e.target.value })}
                      style={{
                        width: 26,
                        height: 24,
                        padding: 0,
                        border: '1px solid var(--studio-line)',
                        borderRadius: 6,
                        background: 'var(--studio-sunken)',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">扇区 #{idx + 1} 名称</span>
                    <Input
                      size="mini"
                      value={slice.name}
                      onChange={(v) => patchSlice(idx, { name: v })}
                    />
                  </div>
                  <Button
                    size="mini"
                    type="text"
                    status="danger"
                    icon={<IconDelete />}
                    disabled={slices.length <= 1}
                    onClick={() => removeSlice(idx)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">权重数值</span>
                    <Input
                      size="mini"
                      type="number"
                      value={String(slice.value)}
                      onChange={(v) =>
                        patchSlice(idx, { value: v.trim() === '' ? 0 : Math.max(0, Number(v) || 0) })
                      }
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">色值 HEX</span>
                    <Input
                      size="mini"
                      placeholder="#38BDF8"
                      value={slice.color}
                      onChange={(v) => patchSlice(idx, { color: v })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 5. 排行/对比柱状图 (chart-bar)
  if (type === 'chart-bar') {
    const title = attrs['data-title'] ?? '战区业绩达成排行榜'
    const sub = attrs['data-sub'] ?? '实时更新'
    const orient = attrs['data-orient'] === 'vertical' ? 'vertical' : 'horizontal'
    const color = attrs['data-color'] || '#38BDF8'
    const theme = attrs['data-theme'] || 'dark'
    const bars = parseJsonAttr<ChartBarItem>(attrs['data-bars'], DEFAULT_BAR_ITEMS)

    const barColor = normalizeHexColor(color, '#38BDF8')

    const commitBars = (next: ChartBarItem[]) => {
      updateAttrs(sel, { 'data-bars': JSON.stringify(next) }, syncChange)
    }

    const handleGlobalBarColorChange = (hex: string) => {
      const unifiedBars: ChartBarItem[] = bars.map((b) => {
        const nextBar: ChartBarItem = { label: b.label, value: b.value }
        if (b.display !== undefined) nextBar.display = b.display
        return nextBar
      })
      updateAttrs(
        sel,
        {
          'data-color': hex,
          'data-bars': JSON.stringify(unifiedBars),
        },
        syncChange,
      )
    }

    const patchBar = (idx: number, patch: Partial<ChartBarItem>) => {
      commitBars(bars.map((b, i) => (i === idx ? { ...b, ...patch } : b)))
    }

    const addBar = () => {
      commitBars([
        ...bars,
        { label: `新战区 ${bars.length + 1}`, value: 680, display: '¥680万' },
      ])
    }

    const removeBar = (idx: number) => {
      if (bars.length <= 1) return
      commitBars(bars.filter((_, i) => i !== idx))
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">柱状图方向与主题</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">图表标题</span>
              <Input
                size="mini"
                value={title}
                onChange={(v) => updateAttrs(sel, { 'data-title': v }, syncChange)}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">右上副标题</span>
              <Input
                size="mini"
                value={sub}
                onChange={(v) => updateAttrs(sel, { 'data-sub': v }, syncChange)}
              />
            </div>
            <ThemeModeSwitch
              value={theme}
              onChange={(nextTheme) => updateAttrs(sel, { 'data-theme': nextTheme }, syncChange)}
            />
            <div className="trait-field-item trait-field-item--row">
              <span className="trait-field-item__label">柱图排列方向</span>
              <Radio.Group
                type="button"
                size="mini"
                value={orient}
                onChange={(v) => updateAttrs(sel, { 'data-orient': String(v) }, syncChange)}
              >
                <Radio value="horizontal">横向排行</Radio>
                <Radio value="vertical">纵向柱图</Radio>
              </Radio.Group>
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">柱体主色调</span>
              <ColorSwatchBar
                value={barColor}
                onChange={handleGlobalBarColorChange}
              />
            </div>
          </div>
        </div>

        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">柱项数据列表（{bars.length} 项）</span>
            <Button size="mini" type="primary" icon={<IconPlus />} onClick={addBar}>
              新增柱项
            </Button>
          </div>
          <div className="trait-field-settings">
            {bars.map((bar, idx) => (
              <div key={idx} className="trait-sub-block">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '28px minmax(0, 1fr) auto',
                    gap: 6,
                    alignItems: 'end',
                    marginBottom: 6,
                  }}
                >
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">色块</span>
                    <input
                      type="color"
                      aria-label={`柱项 ${idx + 1} 颜色`}
                      value={normalizeHexColor(bar.color || barColor, barColor)}
                      onChange={(e) => patchBar(idx, { color: e.target.value })}
                      style={{
                        width: 26,
                        height: 24,
                        padding: 0,
                        border: '1px solid var(--studio-line)',
                        borderRadius: 6,
                        background: 'var(--studio-sunken)',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">排行项 #{idx + 1} 名称</span>
                    <Input
                      size="mini"
                      value={bar.label}
                      onChange={(v) => patchBar(idx, { label: v })}
                    />
                  </div>
                  <Button
                    size="mini"
                    type="text"
                    status="danger"
                    icon={<IconDelete />}
                    disabled={bars.length <= 1}
                    onClick={() => removeBar(idx)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">权重数值</span>
                    <Input
                      size="mini"
                      type="number"
                      value={String(bar.value)}
                      onChange={(v) =>
                        patchBar(idx, { value: v.trim() === '' ? 0 : Math.max(0, Number(v) || 0) })
                      }
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">展示文案</span>
                    <Input
                      size="mini"
                      placeholder="如 ¥1,680万"
                      value={bar.display ?? ''}
                      onChange={(v) => patchBar(idx, { display: v })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 6. 实时滚动播报/日志流 (chart-feed)
  if (type === 'chart-feed') {
    const title = attrs['data-title'] ?? '实时大单成交播报'
    const sub = attrs['data-sub'] ?? '最新流水'
    const theme = attrs['data-theme'] || 'dark'
    const rows = parseJsonAttr<ChartFeedRow>(attrs['data-rows'], DEFAULT_FEED_ROWS)

    const commitRows = (next: ChartFeedRow[]) => {
      updateAttrs(sel, { 'data-rows': JSON.stringify(next) }, syncChange)
    }

    const patchRow = (idx: number, patch: Partial<ChartFeedRow>) => {
      commitRows(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)))
    }

    const addRow = () => {
      const nextColor = ACCENT_PALETTE[rows.length % ACCENT_PALETTE.length]?.value || '#38BDF8'
      commitRows([
        ...rows,
        {
          tag: '刚刚',
          text: `新增核心客户完成线上签约 #${rows.length + 1}`,
          right: '+ ¥58,000',
          color: nextColor,
        },
      ])
    }

    const removeRow = (idx: number) => {
      if (rows.length <= 1) return
      commitRows(rows.filter((_, i) => i !== idx))
    }

    return (
      <div className="trait-form-config-group">
        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">实时播报栏设置</span>
          </div>
          <div className="trait-field-settings">
            <div className="trait-field-item">
              <span className="trait-field-item__label">模块主标题</span>
              <Input
                size="mini"
                value={title}
                onChange={(v) => updateAttrs(sel, { 'data-title': v }, syncChange)}
              />
            </div>
            <div className="trait-field-item">
              <span className="trait-field-item__label">右上角状态说明</span>
              <Input
                size="mini"
                value={sub}
                onChange={(v) => updateAttrs(sel, { 'data-sub': v }, syncChange)}
              />
            </div>
            <ThemeModeSwitch
              value={theme}
              onChange={(nextTheme) => updateAttrs(sel, { 'data-theme': nextTheme }, syncChange)}
            />
          </div>
        </div>

        <div className="trait-visual-card">
          <div className="trait-visual-card__head">
            <span className="trait-card-heading">播报流水（{rows.length} 条）</span>
            <Button size="mini" type="primary" icon={<IconPlus />} onClick={addRow}>
              新增播报
            </Button>
          </div>
          <div className="trait-field-settings">
            {rows.map((row, idx) => (
              <div key={idx} className="trait-sub-block">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '28px minmax(0, 1fr) auto',
                    gap: 6,
                    alignItems: 'end',
                    marginBottom: 6,
                  }}
                >
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">色块</span>
                    <input
                      type="color"
                      aria-label={`播报 ${idx + 1} 颜色`}
                      value={normalizeHexColor(row.color, '#38BDF8')}
                      onChange={(e) => patchRow(idx, { color: e.target.value })}
                      style={{
                        width: 26,
                        height: 24,
                        padding: 0,
                        border: '1px solid var(--studio-line)',
                        borderRadius: 6,
                        background: 'var(--studio-sunken)',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">播报 #{idx + 1} 正文</span>
                    <Input
                      size="mini"
                      value={row.text}
                      onChange={(v) => patchRow(idx, { text: v })}
                    />
                  </div>
                  <Button
                    size="mini"
                    type="text"
                    status="danger"
                    icon={<IconDelete />}
                    disabled={rows.length <= 1}
                    onClick={() => removeRow(idx)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">时间 / 标签</span>
                    <Input
                      size="mini"
                      value={row.tag}
                      onChange={(v) => patchRow(idx, { tag: v })}
                    />
                  </div>
                  <div className="trait-field-item" style={{ minWidth: 0 }}>
                    <span className="trait-field-item__label">右侧高亮值</span>
                    <Input
                      size="mini"
                      value={row.right}
                      onChange={(v) => patchRow(idx, { right: v })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return null
}

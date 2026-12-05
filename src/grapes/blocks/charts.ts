import type { Editor } from 'grapesjs'
import { defineComponent } from './define'

const CHART_CATEGORY = '数据图表'

export const CHART_COMPONENT_TYPES = new Set([
  'chart-header',
  'chart-kpi',
  'chart-line',
  'chart-pie',
  'chart-bar',
  'chart-feed',
])

export type ChartKpiStatus = 'up' | 'down' | 'cyan' | 'warn'

export type ChartKpiItem = {
  label: string
  value: string
  trend: string
  status: ChartKpiStatus
}

export type ChartLinePoint = {
  label: string
  value: number
}

export type ChartPieSlice = {
  name: string
  value: number
  color: string
}

export type ChartBarItem = {
  label: string
  value: number
  display?: string
  color?: string
}

export type ChartFeedRow = {
  tag: string
  text: string
  right: string
  color?: string
}

export const DEFAULT_KPI_ITEMS: ChartKpiItem[] = [
  { label: '今日实时 GMV', value: '¥ 4,829,600', trend: '较昨日 +18.6%', status: 'up' },
  { label: '全渠道活跃访客', value: '128,450', trend: '在线峰值 +12.4%', status: 'cyan' },
  { label: '支付转化率', value: '6.84%', trend: '高于均值 +1.2%', status: 'up' },
  { label: '履约预警工单', value: '12', trend: '环比昨日 -5 单', status: 'warn' },
]

export const DEFAULT_LINE_POINTS: ChartLinePoint[] = [
  { label: '00:00', value: 128 },
  { label: '04:00', value: 96 },
  { label: '08:00', value: 215 },
  { label: '12:00', value: 368 },
  { label: '16:00', value: 312 },
  { label: '20:00', value: 456 },
]

export const DEFAULT_PIE_SLICES: ChartPieSlice[] = [
  { name: '微信小程序', value: 420, color: '#38BDF8' },
  { name: '抖音直播间', value: 310, color: '#818CF8' },
  { name: '私域企微群', value: 195, color: '#34D399' },
  { name: '线下门店核销', value: 125, color: '#FBBF24' },
]

export const DEFAULT_BAR_ITEMS: ChartBarItem[] = [
  { label: '华东数字战区', value: 1680, display: '¥1,680万' },
  { label: '华南新零售中心', value: 1420, display: '¥1,420万' },
  { label: '华北政企事业部', value: 1150, display: '¥1,150万' },
  { label: '西南增长实验区', value: 890, display: '¥890万' },
]

export const DEFAULT_FEED_ROWS: ChartFeedRow[] = [
  { tag: '14:32:08', text: '上海静安旗舰店 签约年度数字化套餐', right: '+ ¥128,000', color: '#38BDF8' },
  { tag: '14:31:45', text: '深圳南山科技园 续费企业尊享版席位', right: '+ ¥64,800', color: '#34D399' },
  { tag: '14:31:12', text: '杭州滨江直播基地 达成百万专场里程碑', right: '+ ¥215,000', color: '#FBBF24' },
  { tag: '14:30:50', text: '北京朝阳渠道中心 新增 KA 核心合作商', right: '+ ¥96,000', color: '#A78BFA' },
]

export function registerChartBlocks(editor: Editor) {
  // 1. 大屏科技顶栏 (chart-header)
  defineComponent(editor, {
    type: 'chart-header',
    label: '大屏科技顶栏',
    tagName: 'div',
    className: 'h5-chart-header',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-title': '全域数字化经营实时驾驶舱',
      'data-badge': 'LIVE BI V4.2',
      'data-subtitle': '数据延迟 < 1.2s · 实时刷新',
      'data-theme': 'cyan',
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const render = () => {
        const title = root.getAttribute('data-title') || '全域数字化经营实时驾驶舱'
        const badge = root.getAttribute('data-badge') || 'LIVE BI V4.2'
        const subtitle = root.getAttribute('data-subtitle') || '数据延迟 < 1.2s · 实时刷新'
        const theme = root.getAttribute('data-theme') || 'cyan'

        let bg =
          'linear-gradient(90deg, rgba(15,23,42,0.95) 0%, rgba(12,38,68,0.92) 50%, rgba(15,23,42,0.95) 100%)'
        let border = 'rgba(56, 189, 248, 0.36)'
        let accent = '#38BDF8'
        let badgeBg = 'rgba(56, 189, 248, 0.14)'
        let badgeBorder = 'rgba(56, 189, 248, 0.42)'
        let titleColor = '#F8FAFC'
        let subColor = '#94A3B8'
        let shadow = '0 6px 24px rgba(2, 6, 23, 0.36)'

        if (theme === 'emerald') {
          bg =
            'linear-gradient(90deg, rgba(15,23,42,0.95) 0%, rgba(6,52,43,0.92) 50%, rgba(15,23,42,0.95) 100%)'
          border = 'rgba(16, 185, 129, 0.38)'
          accent = '#10B981'
          badgeBg = 'rgba(16, 185, 129, 0.14)'
          badgeBorder = 'rgba(16, 185, 129, 0.42)'
        } else if (theme === 'purple') {
          bg =
            'linear-gradient(90deg, rgba(15,23,42,0.95) 0%, rgba(46,18,76,0.92) 50%, rgba(15,23,42,0.95) 100%)'
          border = 'rgba(168, 85, 247, 0.38)'
          accent = '#A855F7'
          badgeBg = 'rgba(168, 85, 247, 0.15)'
          badgeBorder = 'rgba(168, 85, 247, 0.42)'
        } else if (theme === 'light') {
          bg = 'linear-gradient(90deg, #FFFFFF 0%, #F0F7FF 50%, #FFFFFF 100%)'
          border = '#E2E8F0'
          accent = '#0284C7'
          badgeBg = 'rgba(2, 132, 199, 0.10)'
          badgeBorder = 'rgba(2, 132, 199, 0.28)'
          titleColor = '#0F172A'
          subColor = '#64748B'
          shadow = '0 2px 10px rgba(15, 23, 42, 0.05)'
        }

        root.innerHTML =
          '<div style="position:relative;overflow:hidden;border-radius:12px;padding:12px 16px;background:' +
          bg +
          ';border:1px solid ' +
          border +
          ';box-shadow:' +
          shadow +
          ';display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;box-sizing:border-box;">' +
          '<div style="display:inline-flex;align-items:center;gap:7px;padding:3px 10px;border-radius:999px;background:' +
          badgeBg +
          ';border:1px solid ' +
          badgeBorder +
          ';flex-shrink:0;">' +
          '<svg width="10" height="10" viewBox="0 0 10 10" style="display:block;flex-shrink:0;">' +
          '<circle cx="5" cy="5" r="4" fill="' +
          accent +
          '">' +
          '<animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite"/>' +
          '</circle>' +
          '</svg>' +
          '<span style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:' +
          accent +
          ';">' +
          escHtml(badge) +
          '</span>' +
          '</div>' +
          '<div style="flex:1 1 180px;text-align:center;font-size:18px;font-weight:800;letter-spacing:0.04em;color:' +
          titleColor +
          ';line-height:1.3;">' +
          escHtml(title) +
          '</div>' +
          '<div style="font-size:11.5px;font-weight:500;color:' +
          subColor +
          ';font-variant-numeric:tabular-nums;white-space:nowrap;">' +
          escHtml(subtitle) +
          '</div>' +
          '<div style="position:absolute;left:15%;right:15%;bottom:0;height:2px;background:linear-gradient(90deg,transparent,' +
          accent +
          ',transparent);opacity:0.85;pointer-events:none;"></div>' +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-header'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,4H21A1,1 0 0,1 22,5V9A1,1 0 0,1 21,10H3A1,1 0 0,1 2,9V5A1,1 0 0,1 3,4M4,6V8H8V6H4M10,6V8H16V6H10M3,12H21V20H3V12Z"/></svg>`,
      content: { type: 'chart-header', style: { margin: '0 0 8px 0' } },
    },
  })

  // 2. 核心指标卡组 (chart-kpi)
  defineComponent(editor, {
    type: 'chart-kpi',
    label: '核心指标卡组',
    tagName: 'div',
    className: 'h5-chart-kpi',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-cols': '4',
      'data-theme': 'dark',
      'data-items': JSON.stringify(DEFAULT_KPI_ITEMS),
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const fallbackItems = [
        { label: '今日实时 GMV', value: '¥ 4,829,600', trend: '较昨日 +18.6%', status: 'up' },
        { label: '全渠道活跃访客', value: '128,450', trend: '在线峰值 +12.4%', status: 'cyan' },
        { label: '支付转化率', value: '6.84%', trend: '高于均值 +1.2%', status: 'up' },
        { label: '履约预警工单', value: '12', trend: '环比昨日 -5 单', status: 'warn' },
      ]

      const render = () => {
        const cols = root.getAttribute('data-cols') === '2' ? '2' : '4'
        const theme = root.getAttribute('data-theme') || 'dark'
        const isLight = theme === 'light'

        let items = fallbackItems
        const rawItems = root.getAttribute('data-items')
        if (rawItems) {
          try {
            const parsed = JSON.parse(rawItems)
            if (Array.isArray(parsed) && parsed.length > 0) items = parsed
          } catch {
            items = fallbackItems
          }
        }

        let cardBg = 'rgba(15, 23, 42, 0.82)'
        let cardBorder = 'rgba(56, 189, 248, 0.24)'
        let valColor = '#F8FAFC'
        let labelColor = '#94A3B8'
        let shadow = '0 4px 16px rgba(2, 6, 23, 0.25)'

        if (isLight) {
          cardBg = '#FFFFFF'
          cardBorder = '#E2E8F0'
          valColor = '#0F172A'
          labelColor = '#64748B'
          shadow = '0 2px 8px rgba(15, 23, 42, 0.04)'
        } else if (theme === 'dark-emerald') {
          cardBg = 'rgba(15, 23, 42, 0.86)'
          cardBorder = 'rgba(16, 185, 129, 0.34)'
        } else if (theme === 'dark-cyan') {
          cardBg = 'rgba(15, 23, 42, 0.86)'
          cardBorder = 'rgba(56, 189, 248, 0.36)'
        }

        const gridCols =
          cols === '2' ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(150px, 1fr))'

        const cardsHtml = items
          .map((item) => {
            const st = String(item?.status || 'up')
            let badgeColor = '#10B981'
            let badgeBg = 'rgba(16, 185, 129, 0.14)'
            let symbol = '▲ '
            if (st === 'down') {
              badgeColor = '#EF4444'
              badgeBg = 'rgba(239, 68, 68, 0.14)'
              symbol = '▼ '
            } else if (st === 'warn') {
              badgeColor = '#F59E0B'
              badgeBg = 'rgba(245, 158, 11, 0.15)'
              symbol = '◆ '
            } else if (st === 'cyan') {
              badgeColor = isLight ? '#0284C7' : '#38BDF8'
              badgeBg = isLight ? 'rgba(2, 132, 199, 0.11)' : 'rgba(56, 189, 248, 0.15)'
              symbol = '● '
            }

            return (
              '<div style="position:relative;overflow:hidden;padding:12px 13px;border-radius:12px;background:' +
              cardBg +
              ';border:1px solid ' +
              cardBorder +
              ';box-shadow:' +
              shadow +
              ';display:flex;flex-direction:column;justify-content:space-between;gap:6px;box-sizing:border-box;">' +
              '<div style="position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,' +
              badgeColor +
              ',transparent);opacity:0.85;"></div>' +
              '<div style="font-size:11.5px;font-weight:600;color:' +
              labelColor +
              ';line-height:1.3;">' +
              escHtml(item?.label || '') +
              '</div>' +
              '<div style="font-size:20px;font-weight:800;color:' +
              valColor +
              ';font-variant-numeric:tabular-nums;letter-spacing:-0.01em;line-height:1.2;word-break:break-all;">' +
              escHtml(item?.value || '0') +
              '</div>' +
              '<div>' +
              '<span style="display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:600;color:' +
              badgeColor +
              ';background:' +
              badgeBg +
              ';">' +
              symbol +
              escHtml(item?.trend || '') +
              '</span>' +
              '</div>' +
              '</div>'
            )
          })
          .join('')

        root.innerHTML =
          '<div style="display:grid;grid-template-columns:' +
          gridCols +
          ';gap:10px;width:100%;box-sizing:border-box;">' +
          cardsHtml +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-kpi'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,3H11V11H3V3M13,3H21V11H13V3M3,13H11V21H3V13M13,13H21V21H13V13M5,5V9H9V5H5M15,5V9H19V5H15M5,15V19H9V15H5M15,15V19H19V15H15Z"/></svg>`,
      content: { type: 'chart-kpi', style: { margin: '8px 12px' } },
    },
  })

  // 3. 流光折线/面积图 (chart-line)
  defineComponent(editor, {
    type: 'chart-line',
    label: '流光折线图',
    tagName: 'div',
    className: 'h5-chart-line',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-title': '24H 营收与流量脉冲趋势',
      'data-unit': '单位：万元 / 小时',
      'data-color': '#38BDF8',
      'data-area': 'true',
      'data-theme': 'dark',
      'data-points': JSON.stringify(DEFAULT_LINE_POINTS),
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const safeColor = (raw: unknown, fallback: string): string => {
        const s = String(raw == null ? '' : raw).trim()
        return /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,%\s]+\)|hsla?\([0-9.,%\s]+\)|[a-zA-Z]{3,20})$/.test(
          s,
        )
          ? s
          : fallback
      }

      const fallbackPoints = [
        { label: '00:00', value: 128 },
        { label: '04:00', value: 96 },
        { label: '08:00', value: 215 },
        { label: '12:00', value: 368 },
        { label: '16:00', value: 312 },
        { label: '20:00', value: 456 },
      ]

      const fmtNum = (n: number): string => {
        if (!Number.isFinite(n)) return '0'
        if (Math.abs(n) >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w'
        if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n))
        return n.toFixed(1)
      }

      const render = () => {
        const title = root.getAttribute('data-title') || '24H 营收与流量脉冲趋势'
        const unit = root.getAttribute('data-unit') || '单位：万元 / 小时'
        const color = safeColor(root.getAttribute('data-color'), '#38BDF8')
        const showArea = root.getAttribute('data-area') !== 'false'
        const isLight = root.getAttribute('data-theme') === 'light'

        let pts = fallbackPoints
        const rawPts = root.getAttribute('data-points')
        if (rawPts) {
          try {
            const parsed = JSON.parse(rawPts)
            if (Array.isArray(parsed) && parsed.length > 0) pts = parsed
          } catch {
            pts = fallbackPoints
          }
        }

        const cardBg = isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.82)'
        const cardBorder = isLight ? '#E2E8F0' : 'rgba(56, 189, 248, 0.24)'
        const titleColor = isLight ? '#0F172A' : '#F8FAFC'
        const subColor = isLight ? '#64748B' : '#94A3B8'
        const gridStroke = isLight ? '#E2E8F0' : 'rgba(148, 163, 184, 0.16)'
        const dotInner = isLight ? '#FFFFFF' : '#0F172A'
        const shadow = isLight
          ? '0 2px 10px rgba(15, 23, 42, 0.04)'
          : '0 6px 22px rgba(2, 6, 23, 0.28)'

        const W = 540
        const H = 195
        const padL = 44
        const padR = 20
        const padT = 24
        const padB = 26
        const plotW = W - padL - padR
        const plotH = H - padT - padB

        const vals = pts.map((p) => {
          const v = Number(p?.value)
          return Number.isFinite(v) ? v : 0
        })

        let rawMin = vals[0] ?? 0
        let rawMax = vals[0] ?? 0
        for (let i = 1; i < vals.length; i++) {
          if (vals[i] < rawMin) rawMin = vals[i]
          if (vals[i] > rawMax) rawMax = vals[i]
        }

        let minV = 0
        let maxV = 100
        if (rawMax === 0 && rawMin === 0) {
          minV = 0
          maxV = 100
        } else if (rawMin >= 0) {
          minV = 0
          maxV = rawMax > 0 ? rawMax * 1.16 : 10
        } else {
          const span = rawMax - rawMin || Math.abs(rawMax) || 10
          minV = rawMin - span * 0.1
          maxV = rawMax + span * 0.16
        }
        const range = maxV - minV || 1

        let gridSvg = ''
        for (let i = 0; i < 4; i++) {
          const ratio = i / 3
          const gy = padT + plotH * ratio
          const tickVal = maxV - range * ratio
          gridSvg +=
            '<line x1="' +
            padL +
            '" y1="' +
            gy.toFixed(1) +
            '" x2="' +
            (W - padR) +
            '" y2="' +
            gy.toFixed(1) +
            '" stroke="' +
            gridStroke +
            '" stroke-width="1" stroke-dasharray="4 4"/>' +
            '<text x="' +
            (padL - 8) +
            '" y="' +
            (gy + 3.5).toFixed(1) +
            '" text-anchor="end" fill="' +
            subColor +
            '" font-size="10.5">' +
            escHtml(fmtNum(tickVal)) +
            '</text>'
        }

        const coords = pts.map((p, idx) => {
          const v = vals[idx] ?? 0
          const x = pts.length === 1 ? padL + plotW / 2 : padL + (idx / (pts.length - 1)) * plotW
          const y = padT + plotH - ((v - minV) / range) * plotH
          return { x, y, v, label: String(p?.label ?? '') }
        })

        let linePath = ''
        if (coords.length === 1) {
          const c0 = coords[0]
          linePath =
            'M ' +
            (c0.x - 24).toFixed(1) +
            ' ' +
            c0.y.toFixed(1) +
            ' L ' +
            (c0.x + 24).toFixed(1) +
            ' ' +
            c0.y.toFixed(1)
        } else {
          for (let i = 0; i < coords.length; i++) {
            const cur = coords[i]
            if (i === 0) {
              linePath += 'M ' + cur.x.toFixed(1) + ' ' + cur.y.toFixed(1)
            } else {
              const prev = coords[i - 1]
              const dx = (cur.x - prev.x) * 0.4
              linePath +=
                ' C ' +
                (prev.x + dx).toFixed(1) +
                ' ' +
                prev.y.toFixed(1) +
                ', ' +
                (cur.x - dx).toFixed(1) +
                ' ' +
                cur.y.toFixed(1) +
                ', ' +
                cur.x.toFixed(1) +
                ' ' +
                cur.y.toFixed(1)
            }
          }
        }

        const gradId =
          'h5lg-' +
          ((root.id || '') + '-' + color).replace(/[^a-zA-Z0-9_-]/g, '') +
          '-' +
          coords.length

        const baseY = padT + plotH
        let areaSvg = ''
        if (showArea && coords.length >= 1) {
          const firstX = coords.length === 1 ? coords[0].x - 24 : coords[0].x
          const lastX = coords.length === 1 ? coords[0].x + 24 : coords[coords.length - 1].x
          const areaPath =
            linePath +
            ' L ' +
            lastX.toFixed(1) +
            ' ' +
            baseY.toFixed(1) +
            ' L ' +
            firstX.toFixed(1) +
            ' ' +
            baseY.toFixed(1) +
            ' Z'
          areaSvg = '<path d="' + areaPath + '" fill="url(#' + gradId + ')"/>'
        }

        let pointsSvg = ''
        for (let i = 0; i < coords.length; i++) {
          const pt = coords[i]
          pointsSvg +=
            '<circle cx="' +
            pt.x.toFixed(1) +
            '" cy="' +
            pt.y.toFixed(1) +
            '" r="6" fill="' +
            color +
            '" fill-opacity="0.22"/>' +
            '<circle cx="' +
            pt.x.toFixed(1) +
            '" cy="' +
            pt.y.toFixed(1) +
            '" r="3.5" fill="' +
            dotInner +
            '" stroke="' +
            color +
            '" stroke-width="2"/>' +
            '<text x="' +
            pt.x.toFixed(1) +
            '" y="' +
            (pt.y - 9).toFixed(1) +
            '" text-anchor="middle" fill="' +
            titleColor +
            '" font-size="10.5" font-weight="700">' +
            escHtml(fmtNum(pt.v)) +
            '</text>' +
            '<text x="' +
            pt.x.toFixed(1) +
            '" y="' +
            (H - 6) +
            '" text-anchor="middle" fill="' +
            subColor +
            '" font-size="10.5">' +
            escHtml(pt.label) +
            '</text>'
        }

        root.innerHTML =
          '<div style="padding:14px 16px;border-radius:12px;background:' +
          cardBg +
          ';border:1px solid ' +
          cardBorder +
          ';box-shadow:' +
          shadow +
          ';height:100%;box-sizing:border-box;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
          '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
          '<span style="width:4px;height:14px;border-radius:2px;background:' +
          color +
          ';flex-shrink:0;"></span>' +
          '<span style="font-size:14px;font-weight:700;color:' +
          titleColor +
          ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
          escHtml(title) +
          '</span>' +
          '</div>' +
          '<span style="font-size:11px;color:' +
          subColor +
          ';flex-shrink:0;">' +
          escHtml(unit) +
          '</span>' +
          '</div>' +
          '<svg viewBox="0 0 ' +
          W +
          ' ' +
          H +
          '" style="width:100%;height:auto;display:block;overflow:visible;">' +
          '<defs>' +
          '<linearGradient id="' +
          gradId +
          '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' +
          color +
          '" stop-opacity="0.38"/>' +
          '<stop offset="100%" stop-color="' +
          color +
          '" stop-opacity="0.02"/>' +
          '</linearGradient>' +
          '</defs>' +
          gridSvg +
          areaSvg +
          '<path d="' +
          linePath +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          pointsSvg +
          '</svg>' +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-line'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16,11.78L20.24,4.45L21.97,5.45L16.74,14.5L10.23,10.75L5.46,19H22V21H2V3H4V17.54L9.5,8L16,11.78Z"/></svg>`,
      content: { type: 'chart-line', style: { margin: '8px 12px' } },
    },
  })

  // 4. 环形饼图/占比图 (chart-pie)
  defineComponent(editor, {
    type: 'chart-pie',
    label: '环形占比饼图',
    tagName: 'div',
    className: 'h5-chart-pie',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-title': '核心渠道流量与成交占比',
      'data-sub': '实时全渠道汇总',
      'data-center-label': '总计渠道',
      'data-donut': 'true',
      'data-theme': 'dark',
      'data-slices': JSON.stringify(DEFAULT_PIE_SLICES),
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const safeColor = (raw: unknown, fallback: string): string => {
        const s = String(raw == null ? '' : raw).trim()
        return /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,%\s]+\)|hsla?\([0-9.,%\s]+\)|[a-zA-Z]{3,20})$/.test(
          s,
        )
          ? s
          : fallback
      }

      const palette = ['#38BDF8', '#818CF8', '#34D399', '#FBBF24', '#F472B6', '#FB923C']

      const fallbackSlices = [
        { name: '微信小程序', value: 420, color: '#38BDF8' },
        { name: '抖音直播间', value: 310, color: '#818CF8' },
        { name: '私域企微群', value: 195, color: '#34D399' },
        { name: '线下门店核销', value: 125, color: '#FBBF24' },
      ]

      const render = () => {
        const title = root.getAttribute('data-title') || '核心渠道流量与成交占比'
        const sub = root.getAttribute('data-sub') || '实时全渠道汇总'
        const centerLabel = root.getAttribute('data-center-label') || '总计渠道'
        const isDonut = root.getAttribute('data-donut') !== 'false'
        const isLight = root.getAttribute('data-theme') === 'light'

        let slices = fallbackSlices
        const rawSlices = root.getAttribute('data-slices')
        if (rawSlices) {
          try {
            const parsed = JSON.parse(rawSlices)
            if (Array.isArray(parsed) && parsed.length > 0) slices = parsed
          } catch {
            slices = fallbackSlices
          }
        }

        const cardBg = isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.82)'
        const strokeGap = isLight ? '#FFFFFF' : '#0F172A'
        const cardBorder = isLight ? '#E2E8F0' : 'rgba(56, 189, 248, 0.24)'
        const titleColor = isLight ? '#0F172A' : '#F8FAFC'
        const subColor = isLight ? '#64748B' : '#94A3B8'
        const rowBg = isLight ? '#F8FAFC' : 'rgba(30, 41, 59, 0.55)'
        const shadow = isLight
          ? '0 2px 10px rgba(15, 23, 42, 0.04)'
          : '0 6px 22px rgba(2, 6, 23, 0.28)'

        const cleanSlices = slices.map((s, idx) => {
          const val = Math.max(0, Number(s?.value) || 0)
          const col = safeColor(s?.color, palette[idx % palette.length])
          return {
            name: String(s?.name || '扇区 ' + (idx + 1)),
            value: val,
            color: col,
          }
        })

        let total = 0
        for (let i = 0; i < cleanSlices.length; i++) total += cleanSlices[i].value

        const cx = 80
        const cy = 80
        const R = 68
        const r = isDonut ? 44 : 0
        let sectorsSvg = ''

        if (total <= 0) {
          if (isDonut) {
            sectorsSvg =
              '<circle cx="80" cy="80" r="56" fill="none" stroke="' +
              (isLight ? '#E2E8F0' : 'rgba(148,163,184,0.22)') +
              '" stroke-width="24"/>'
          } else {
            sectorsSvg =
              '<circle cx="80" cy="80" r="68" fill="' +
              (isLight ? '#E2E8F0' : 'rgba(148,163,184,0.22)') +
              '"/>'
          }
        } else {
          let curAngle = -Math.PI / 2
          for (let i = 0; i < cleanSlices.length; i++) {
            const item = cleanSlices[i]
            if (item.value <= 0) continue
            const ratio = item.value / total
            if (ratio >= 0.9999) {
              if (isDonut) {
                sectorsSvg +=
                  '<path d="M 80 12 A 68 68 0 1 1 80 148 A 68 68 0 1 1 80 12 M 80 36 A 44 44 0 1 0 80 124 A 44 44 0 1 0 80 36 Z" fill="' +
                  item.color +
                  '"/>'
              } else {
                sectorsSvg +=
                  '<path d="M 80 12 A 68 68 0 1 1 80 148 A 68 68 0 1 1 80 12 Z" fill="' +
                  item.color +
                  '"/>'
              }
              curAngle += Math.PI * 2
              continue
            }

            const nextAngle = curAngle + ratio * Math.PI * 2
            const largeArc = nextAngle - curAngle > Math.PI ? 1 : 0
            const x1 = cx + R * Math.cos(curAngle)
            const y1 = cy + R * Math.sin(curAngle)
            const x2 = cx + R * Math.cos(nextAngle)
            const y2 = cy + R * Math.sin(nextAngle)

            let d = ''
            if (isDonut) {
              const ix1 = cx + r * Math.cos(nextAngle)
              const iy1 = cy + r * Math.sin(nextAngle)
              const ix2 = cx + r * Math.cos(curAngle)
              const iy2 = cy + r * Math.sin(curAngle)
              d =
                'M ' +
                x1.toFixed(2) +
                ' ' +
                y1.toFixed(2) +
                ' A ' +
                R +
                ' ' +
                R +
                ' 0 ' +
                largeArc +
                ' 1 ' +
                x2.toFixed(2) +
                ' ' +
                y2.toFixed(2) +
                ' L ' +
                ix1.toFixed(2) +
                ' ' +
                iy1.toFixed(2) +
                ' A ' +
                r +
                ' ' +
                r +
                ' 0 ' +
                largeArc +
                ' 0 ' +
                ix2.toFixed(2) +
                ' ' +
                iy2.toFixed(2) +
                ' Z'
            } else {
              d =
                'M ' +
                cx +
                ' ' +
                cy +
                ' L ' +
                x1.toFixed(2) +
                ' ' +
                y1.toFixed(2) +
                ' A ' +
                R +
                ' ' +
                R +
                ' 0 ' +
                largeArc +
                ' 1 ' +
                x2.toFixed(2) +
                ' ' +
                y2.toFixed(2) +
                ' Z'
            }

            sectorsSvg +=
              '<path d="' +
              d +
              '" fill="' +
              item.color +
              '" stroke="' +
              strokeGap +
              '" stroke-width="1.5" stroke-linejoin="round"/>'
            curAngle = nextAngle
          }
        }

        const totalStr =
          total >= 10000
            ? (total / 10000).toFixed(1).replace(/\.0$/, '') + 'w'
            : String(Math.round(total * 10) / 10)

        const centerSvg = isDonut
          ? '<text x="80" y="74" text-anchor="middle" fill="' +
            subColor +
            '" font-size="10.5" font-weight="500">' +
            escHtml(centerLabel) +
            '</text>' +
            '<text x="80" y="95" text-anchor="middle" fill="' +
            titleColor +
            '" font-size="16" font-weight="800">' +
            escHtml(totalStr) +
            '</text>'
          : ''

        const legendHtml = cleanSlices
          .map((item) => {
            const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) + '%' : '0.0%'
            return (
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border-radius:8px;background:' +
              rowBg +
              ';font-size:12px;">' +
              '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
              '<span style="width:8px;height:8px;border-radius:50%;background:' +
              item.color +
              ';flex-shrink:0;"></span>' +
              '<span style="color:' +
              titleColor +
              ';font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
              escHtml(item.name) +
              '</span>' +
              '</div>' +
              '<div style="display:flex;align-items:baseline;gap:8px;flex-shrink:0;font-variant-numeric:tabular-nums;">' +
              '<span style="font-weight:700;color:' +
              titleColor +
              ';">' +
              pct +
              '</span>' +
              '<span style="font-size:11px;color:' +
              subColor +
              ';">' +
              escHtml(item.value) +
              '</span>' +
              '</div>' +
              '</div>'
            )
          })
          .join('')

        root.innerHTML =
          '<div style="padding:14px 16px;border-radius:12px;background:' +
          cardBg +
          ';border:1px solid ' +
          cardBorder +
          ';box-shadow:' +
          shadow +
          ';height:100%;box-sizing:border-box;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">' +
          '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
          '<span style="width:4px;height:14px;border-radius:2px;background:#818CF8;flex-shrink:0;"></span>' +
          '<span style="font-size:14px;font-weight:700;color:' +
          titleColor +
          ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
          escHtml(title) +
          '</span>' +
          '</div>' +
          '<span style="font-size:11px;color:' +
          subColor +
          ';flex-shrink:0;">' +
          escHtml(sub) +
          '</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">' +
          '<div style="width:136px;height:136px;flex-shrink:0;margin:0 auto;">' +
          '<svg viewBox="0 0 160 160" style="width:100%;height:100%;display:block;">' +
          sectorsSvg +
          centerSvg +
          '</svg>' +
          '</div>' +
          '<div style="flex:1 1 170px;min-width:0;display:flex;flex-direction:column;gap:6px;">' +
          legendHtml +
          '</div>' +
          '</div>' +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-pie'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M11,2V22C5.9,21.5 2,17.2 2,12C2,6.8 5.9,2.5 11,2M13,2V11H22C21.5,6.2 17.8,2.5 13,2M13,13V22C17.7,21.5 21.5,17.8 22,13H13Z"/></svg>`,
      content: { type: 'chart-pie', style: { margin: '8px 12px' } },
    },
  })

  // 5. 排行/对比柱状图 (chart-bar)
  defineComponent(editor, {
    type: 'chart-bar',
    label: '排行对比柱图',
    tagName: 'div',
    className: 'h5-chart-bar',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-title': '战区业绩达成排行榜',
      'data-sub': '实时更新',
      'data-orient': 'horizontal',
      'data-color': '#38BDF8',
      'data-theme': 'dark',
      'data-bars': JSON.stringify(DEFAULT_BAR_ITEMS),
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const safeColor = (raw: unknown, fallback: string): string => {
        const s = String(raw == null ? '' : raw).trim()
        return /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,%\s]+\)|hsla?\([0-9.,%\s]+\)|[a-zA-Z]{3,20})$/.test(
          s,
        )
          ? s
          : fallback
      }

      const fallbackBars = [
        { label: '华东数字战区', value: 1680, display: '¥1,680万' },
        { label: '华南新零售中心', value: 1420, display: '¥1,420万' },
        { label: '华北政企事业部', value: 1150, display: '¥1,150万' },
        { label: '西南增长实验区', value: 890, display: '¥890万' },
      ]

      const render = () => {
        const title = root.getAttribute('data-title') || '战区业绩达成排行榜'
        const sub = root.getAttribute('data-sub') || '实时更新'
        const orient = root.getAttribute('data-orient') === 'vertical' ? 'vertical' : 'horizontal'
        const baseColor = safeColor(root.getAttribute('data-color'), '#38BDF8')
        const isLight = root.getAttribute('data-theme') === 'light'

        let bars: Array<{ label?: string; value?: number; display?: string; color?: string }> =
          fallbackBars
        const rawBars = root.getAttribute('data-bars')
        if (rawBars) {
          try {
            const parsed = JSON.parse(rawBars)
            if (Array.isArray(parsed) && parsed.length > 0) bars = parsed
          } catch {
            bars = fallbackBars
          }
        }

        const cardBg = isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.82)'
        const cardBorder = isLight ? '#E2E8F0' : 'rgba(56, 189, 248, 0.24)'
        const titleColor = isLight ? '#0F172A' : '#F8FAFC'
        const subColor = isLight ? '#64748B' : '#94A3B8'
        const trackBg = isLight ? '#F1F5F9' : 'rgba(30, 41, 59, 0.78)'
        const gridStroke = isLight ? '#E2E8F0' : 'rgba(148, 163, 184, 0.16)'
        const shadow = isLight
          ? '0 2px 10px rgba(15, 23, 42, 0.04)'
          : '0 6px 22px rgba(2, 6, 23, 0.28)'

        const normalized = bars.map((b, idx) => {
          const val = Math.max(0, Number(b?.value) || 0)
          const disp = b?.display ? String(b.display) : String(val)
          const itemColor = b?.color ? safeColor(b.color, baseColor) : baseColor
          return {
            label: String(b?.label || '项目 ' + (idx + 1)),
            value: val,
            display: disp,
            color: itemColor,
          }
        })

        let maxVal = 1
        for (let i = 0; i < normalized.length; i++) {
          if (normalized[i].value > maxVal) maxVal = normalized[i].value
        }

        let bodyHtml = ''
        if (orient === 'horizontal') {
          bodyHtml =
            '<div style="display:flex;flex-direction:column;gap:11px;">' +
            normalized
              .map((item, idx) => {
                const pct = Math.max(4, Math.min(100, (item.value / maxVal) * 100))
                const rankBg =
                  idx === 0
                    ? '#F59E0B'
                    : idx === 1
                      ? '#38BDF8'
                      : idx === 2
                        ? '#818CF8'
                        : isLight
                          ? '#E2E8F0'
                          : 'rgba(51, 65, 85, 0.9)'
                const rankColor = idx < 3 ? '#FFFFFF' : subColor
                const rankStr = idx < 9 ? '0' + (idx + 1) : String(idx + 1)
                return (
                  '<div style="display:flex;flex-direction:column;gap:5px;">' +
                  '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;">' +
                  '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
                  '<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:18px;border-radius:5px;background:' +
                  rankBg +
                  ';color:' +
                  rankColor +
                  ';font-size:10.5px;font-weight:800;flex-shrink:0;font-variant-numeric:tabular-nums;">' +
                  rankStr +
                  '</span>' +
                  '<span style="color:' +
                  titleColor +
                  ';font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
                  escHtml(item.label) +
                  '</span>' +
                  '</div>' +
                  '<span style="font-weight:700;color:' +
                  item.color +
                  ';font-variant-numeric:tabular-nums;flex-shrink:0;">' +
                  escHtml(item.display) +
                  '</span>' +
                  '</div>' +
                  '<div style="width:100%;height:8px;border-radius:999px;background:' +
                  trackBg +
                  ';overflow:hidden;">' +
                  '<div style="width:' +
                  pct.toFixed(1) +
                  '%;height:100%;border-radius:999px;background:linear-gradient(90deg,' +
                  item.color +
                  '88,' +
                  item.color +
                  ');box-shadow:0 0 10px ' +
                  item.color +
                  '55;"></div>' +
                  '</div>' +
                  '</div>'
                )
              })
              .join('') +
            '</div>'
        } else {
          const W = 500
          const H = 185
          const padL = 16
          const padR = 16
          const padT = 26
          const padB = 28
          const plotW = W - padL - padR
          const plotH = H - padT - padB
          const topMax = maxVal * 1.12
          const stepW = plotW / normalized.length
          const barW = Math.max(14, Math.min(44, stepW * 0.46))

          const gradPrefix =
            'h5bg-' + ((root.id || '') + '-' + baseColor).replace(/[^a-zA-Z0-9_-]/g, '')

          let defsSvg = ''
          let gridSvg = ''
          for (let i = 0; i < 4; i++) {
            const gy = padT + (plotH * i) / 3
            gridSvg +=
              '<line x1="' +
              padL +
              '" y1="' +
              gy.toFixed(1) +
              '" x2="' +
              (W - padR) +
              '" y2="' +
              gy.toFixed(1) +
              '" stroke="' +
              gridStroke +
              '" stroke-width="1" stroke-dasharray="' +
              (i === 3 ? '0' : '4 4') +
              '"/>'
          }

          let barsSvg = ''
          for (let i = 0; i < normalized.length; i++) {
            const item = normalized[i]
            const gid = gradPrefix + '-' + i
            defsSvg +=
              '<linearGradient id="' +
              gid +
              '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="' +
              item.color +
              '" stop-opacity="0.98"/>' +
              '<stop offset="100%" stop-color="' +
              item.color +
              '" stop-opacity="0.28"/>' +
              '</linearGradient>'

            const bh = Math.max(4, (item.value / topMax) * plotH)
            const bx = padL + stepW * i + (stepW - barW) / 2
            const by = padT + plotH - bh
            const cx = bx + barW / 2
            const shortLabel =
              item.label.length > 6 ? item.label.slice(0, 6) + '…' : item.label

            barsSvg +=
              '<rect x="' +
              bx.toFixed(1) +
              '" y="' +
              by.toFixed(1) +
              '" width="' +
              barW.toFixed(1) +
              '" height="' +
              bh.toFixed(1) +
              '" rx="5" fill="url(#' +
              gid +
              ')"/>' +
              '<text x="' +
              cx.toFixed(1) +
              '" y="' +
              (by - 7).toFixed(1) +
              '" text-anchor="middle" fill="' +
              titleColor +
              '" font-size="10.5" font-weight="700">' +
              escHtml(item.display) +
              '</text>' +
              '<text x="' +
              cx.toFixed(1) +
              '" y="' +
              (H - 7) +
              '" text-anchor="middle" fill="' +
              subColor +
              '" font-size="10.5">' +
              escHtml(shortLabel) +
              '</text>'
          }

          bodyHtml =
            '<svg viewBox="0 0 ' +
            W +
            ' ' +
            H +
            '" style="width:100%;height:auto;display:block;overflow:visible;">' +
            '<defs>' +
            defsSvg +
            '</defs>' +
            gridSvg +
            barsSvg +
            '</svg>'
        }

        root.innerHTML =
          '<div style="padding:14px 16px;border-radius:12px;background:' +
          cardBg +
          ';border:1px solid ' +
          cardBorder +
          ';box-shadow:' +
          shadow +
          ';height:100%;box-sizing:border-box;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
          '<span style="width:4px;height:14px;border-radius:2px;background:' +
          baseColor +
          ';flex-shrink:0;"></span>' +
          '<span style="font-size:14px;font-weight:700;color:' +
          titleColor +
          ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
          escHtml(title) +
          '</span>' +
          '</div>' +
          '<span style="font-size:11px;color:' +
          subColor +
          ';flex-shrink:0;">' +
          escHtml(sub) +
          '</span>' +
          '</div>' +
          bodyHtml +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-bar'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z"/></svg>`,
      content: { type: 'chart-bar', style: { margin: '8px 12px' } },
    },
  })

  // 6. 实时滚动播报/日志流 (chart-feed)
  defineComponent(editor, {
    type: 'chart-feed',
    label: '实时播报流',
    tagName: 'div',
    className: 'h5-chart-feed',
    selectRoot: true,
    droppable: false,
    traits: [],
    style: {
      'box-sizing': 'border-box',
    },
    attributes: {
      'data-title': '实时大单成交播报',
      'data-sub': '最新流水',
      'data-theme': 'dark',
      'data-rows': JSON.stringify(DEFAULT_FEED_ROWS),
    },
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root) return

      const escHtml = (raw: unknown): string =>
        String(raw == null ? '' : raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;')

      const safeColor = (raw: unknown, fallback: string): string => {
        const s = String(raw == null ? '' : raw).trim()
        return /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,%\s]+\)|hsla?\([0-9.,%\s]+\)|[a-zA-Z]{3,20})$/.test(
          s,
        )
          ? s
          : fallback
      }

      const fallbackRows = [
        {
          tag: '14:32:08',
          text: '上海静安旗舰店 签约年度数字化套餐',
          right: '+ ¥128,000',
          color: '#38BDF8',
        },
        {
          tag: '14:31:45',
          text: '深圳南山科技园 续费企业尊享版席位',
          right: '+ ¥64,800',
          color: '#34D399',
        },
        {
          tag: '14:31:12',
          text: '杭州滨江直播基地 达成百万专场里程碑',
          right: '+ ¥215,000',
          color: '#FBBF24',
        },
        {
          tag: '14:30:50',
          text: '北京朝阳渠道中心 新增 KA 核心合作商',
          right: '+ ¥96,000',
          color: '#A78BFA',
        },
      ]

      const render = () => {
        const title = root.getAttribute('data-title') || '实时大单成交播报'
        const sub = root.getAttribute('data-sub') || '最新流水'
        const isLight = root.getAttribute('data-theme') === 'light'

        let rows: Array<{ tag?: string; text?: string; right?: string; color?: string }> =
          fallbackRows
        const rawRows = root.getAttribute('data-rows')
        if (rawRows) {
          try {
            const parsed = JSON.parse(rawRows)
            if (Array.isArray(parsed) && parsed.length > 0) rows = parsed
          } catch {
            rows = fallbackRows
          }
        }

        const cardBg = isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.82)'
        const cardBorder = isLight ? '#E2E8F0' : 'rgba(56, 189, 248, 0.24)'
        const titleColor = isLight ? '#0F172A' : '#F8FAFC'
        const subColor = isLight ? '#64748B' : '#94A3B8'
        const rowBg = isLight ? '#F8FAFC' : 'rgba(30, 41, 59, 0.56)'
        const rowBorder = isLight ? '#F1F5F9' : 'rgba(148, 163, 184, 0.12)'
        const tagBg = isLight ? '#E0F2FE' : 'rgba(56, 189, 248, 0.14)'
        const tagColor = isLight ? '#0369A1' : '#38BDF8'
        const defaultAccent = isLight ? '#0284C7' : '#38BDF8'
        const shadow = isLight
          ? '0 2px 10px rgba(15, 23, 42, 0.04)'
          : '0 6px 22px rgba(2, 6, 23, 0.28)'

        const rowsHtml = rows
          .map((row) => {
            const rightColor = safeColor(row?.color, defaultAccent)
            return (
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:8px;background:' +
              rowBg +
              ';border:1px solid ' +
              rowBorder +
              ';font-size:12px;">' +
              '<div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">' +
              '<span style="padding:2px 6px;border-radius:5px;background:' +
              tagBg +
              ';color:' +
              tagColor +
              ';font-size:10.5px;font-weight:700;font-variant-numeric:tabular-nums;flex-shrink:0;">' +
              escHtml(row?.tag || '') +
              '</span>' +
              '<span style="color:' +
              titleColor +
              ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
              escHtml(row?.text || '') +
              '</span>' +
              '</div>' +
              '<span style="font-weight:700;color:' +
              rightColor +
              ';font-variant-numeric:tabular-nums;flex-shrink:0;">' +
              escHtml(row?.right || '') +
              '</span>' +
              '</div>'
            )
          })
          .join('')

        root.innerHTML =
          '<div style="padding:14px 16px;border-radius:12px;background:' +
          cardBg +
          ';border:1px solid ' +
          cardBorder +
          ';box-shadow:' +
          shadow +
          ';height:100%;box-sizing:border-box;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">' +
          '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
          '<svg width="8" height="8" viewBox="0 0 8 8" style="flex-shrink:0;">' +
          '<circle cx="4" cy="4" r="4" fill="#10B981">' +
          '<animate attributeName="opacity" values="1;0.35;1" dur="1.6s" repeatCount="indefinite"/>' +
          '</circle>' +
          '</svg>' +
          '<span style="font-size:14px;font-weight:700;color:' +
          titleColor +
          ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
          escHtml(title) +
          '</span>' +
          '</div>' +
          '<span style="font-size:11px;color:' +
          subColor +
          ';flex-shrink:0;">' +
          escHtml(sub) +
          '</span>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:7px;">' +
          rowsHtml +
          '</div>' +
          '</div>'
      }

      render()

      const host = root as unknown as { __h5ChartObs?: boolean }
      if (!host.__h5ChartObs && typeof MutationObserver !== 'undefined') {
        host.__h5ChartObs = true
        const obs = new MutationObserver(() => {
          render()
        })
        obs.observe(root, {
          attributes: true,
          attributeFilter: [
            'data-title',
            'data-badge',
            'data-subtitle',
            'data-unit',
            'data-sub',
            'data-theme',
            'data-cols',
            'data-color',
            'data-area',
            'data-donut',
            'data-center-label',
            'data-orient',
            'data-items',
            'data-points',
            'data-slices',
            'data-bars',
            'data-rows',
          ],
        })
      }
    },
    match: (el) => !!el?.classList?.contains('h5-chart-feed'),
    block: {
      category: CHART_CATEGORY,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4,5H20V7H4V5M4,9H20V11H4V9M4,13H20V15H4V13M4,17H14V19H4V17Z"/></svg>`,
      content: { type: 'chart-feed', style: { margin: '8px 12px' } },
    },
  })
}

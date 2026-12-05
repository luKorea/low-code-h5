import type { Component, Editor } from 'grapesjs'

type CompLike = {
  get: (k: string) => unknown
  set: (k: string, v: unknown) => void
  getClasses?: () => string[]
  components?: () => {
    forEach?: (fn: (c: CompLike) => void) => void
    models?: CompLike[]
  }
}

const GENERIC_NAMES = new Set([
  '',
  '盒子',
  'div',
  'default',
  '文字',
  '文本',
  'text',
  '链接',
  '按钮',
  '段落',
  '行内',
  '标题H1',
  '标题H2',
  '标题H3',
])

const CLASS_LABEL: Record<string, string> = {
  'h5-page': '页面画布',
  'dp-screen': '数据大屏画布',
  'iot-screen': '监控大屏画布',
  'dp-row-main': '大屏主分析栅格',
  'dp-row-sub': '大屏次分析栅格',
  'iot-row-main': '监控主图表栅格',
  'iot-row-sub': '监控节点日志栅格',
  'h5-chart-header': '大屏科技顶栏',
  'h5-chart-kpi': '核心指标卡组',
  'h5-chart-line': '流光折线趋势图',
  'h5-chart-pie': '环形占比饼图',
  'h5-chart-bar': '数据排行柱状图',
  'h5-chart-feed': '实时数据播报流',
  'h5-hero': '活动头图',
  'h5-hero__title': '主标题',
  'h5-hero__desc': '副标题',
  'h5-btn': '按钮',
  'h5-stats': '数据三列',
  'h5-product': '商品卡',
  'h5-product-grid': '双列商品橱窗',
  'h5-marquee': '战报跑马灯',
  'h5-tabs': '选项卡切换',
  'h5-steps': '流程时间轴',
  'h5-qrcode-card': '私域活码卡',
  'h5-media': '图文混排',
  'h5-video': '视频播放器',
  'h5-countdown': '限时倒计时',
  'h5-coupon': '营销优惠券',
  'h5-fixed-bottom': '吸底悬浮栏',
  'h5-collapse': '折叠规则问答',
  'h5-nav': '吸顶导航栏',
  'h5-action-grid': '快捷金刚区',
  'h5-banner': '横幅图',
  'h5-notice': '公告条',
  'h5-carousel': '轮播图',
  'h5-divider': '分割线',
  'h5-spacer': '间距',
  'h5-title': '标题文本',
  'h5-list-item': '图文条目',
  'h5-search': '搜索框',
  'h5-form': '收集表单',
  'h5-field': '表单项',
  'h5-submit': '提交按钮',
  'h5-choice': '选项组',
  'h5-agree': '协议勾选',
}

const TAG_LABEL: Record<string, string> = {
  section: '分区',
  nav: '导航',
  header: '顶栏',
  footer: '页脚',
  main: '主区域',
  div: '盒子',
  span: '行内',
  p: '段落',
  h1: '标题',
  h2: '标题',
  h3: '标题',
  ul: '列表',
  li: '列表项',
  img: '图片',
  button: '按钮',
  a: '链接',
}

const LEAF_TAGS = new Set(['a', 'button', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'label', 'li'])

/**
 * Layer names: class identity first, then the node's own text, then the tag.
 * Generic names (盒子 / 链接) get replaced so the tree is readable.
 */
export function prettyLayerName(comp: CompLike) {
  const type = String(comp.get('type') || '')
  if (type === 'textnode' || type === 'comment') return
  const current = String(comp.get('name') || '')
  if (current && !GENERIC_NAMES.has(current)) return
  const tag = String(comp.get('tagName') || '').toLowerCase()
  const fromClass = (comp.getClasses?.() ?? []).map((cls) => CLASS_LABEL[cls]).find(Boolean)
  const parts: string[] = []
  const kids = comp.components?.()
  const take = (child: CompLike) => {
    if (String(child.get('type')) === 'textnode') parts.push(String(child.get('content') || ''))
  }
  if (typeof kids?.forEach === 'function') kids.forEach(take)
  else kids?.models?.forEach(take)
  const text = parts.join('').replace(/\s+/g, ' ').trim()
  const clipped = text ? (text.length > 14 ? `${text.slice(0, 14)}…` : text) : ''
  const next =
    fromClass ||
    (type === 'wrapper' ? '页面' : '') ||
    ((LEAF_TAGS.has(tag) || type === 'link' || type === 'h5-button' || type === 'text') &&
    clipped
      ? clipped
      : '') ||
    (type === 'image' ? '图片' : '') ||
    TAG_LABEL[tag] ||
    ''
  if (next && next !== current) comp.set('name', next)
}

export function installLayerNaming(editor: Editor) {
  editor.on('component:add', prettyLayerName)
  editor.getWrapper()?.onAll?.((c: Component) => prettyLayerName(c))
}

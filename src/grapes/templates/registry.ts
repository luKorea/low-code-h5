import type { DeviceId } from '@/grapes/engine/canvasStage'
import { SAMPLE_CSS, SAMPLE_HTML } from './sampleContent'
import { H5_COMPONENT_BASE_CSS, type RawTemplateContent } from './baseStyles'

export type { RawTemplateContent }
export type TemplateCategory = 'all' | 'screen' | 'ecommerce' | 'event' | 'local' | 'blank'

export type TemplateMeta = {
  id: string
  pageTitle: string
  category: Exclude<TemplateCategory, 'all'>
  categoryLabel: string
  badge: string
  description: string
  defaultDevice: DeviceId
  accentGradient: string
  isDarkPreview?: boolean
  loadContent: () => Promise<RawTemplateContent>
}

export const TEMPLATE_CATEGORIES: { key: TemplateCategory; label: string }[] = [
  { key: 'all', label: '全部模板' },
  { key: 'screen', label: '数据大屏' },
  { key: 'ecommerce', label: '电商大促' },
  { key: 'event', label: '峰会报名' },
  { key: 'local', label: '本地团购' },
  { key: 'blank', label: '空白画布' },
]

export const STUDIO_TEMPLATES: TemplateMeta[] = [
  {
    id: 'data-cockpit',
    pageTitle: '全域经营数据大屏',
    category: 'screen',
    categoryLabel: '数据大屏',
    badge: '真实可编辑图表',
    description:
      '深空霓虹 BI 驾驶舱，由真实折线面积图、环形占比饼图、战区排行柱状图、KPI 卡组与实时流水组件拼装。',
    defaultDevice: 'desktop',
    accentGradient: 'linear-gradient(135deg, #060B19 0%, #0F294A 55%, #0284C7 100%)',
    isDarkPreview: true,
    loadContent: async () => (await import('./screenTemplates')).DATA_COCKPIT_TEMPLATE,
  },
  {
    id: 'iot-monitor',
    pageTitle: '云原生算力监控大屏',
    category: 'screen',
    categoryLabel: '数据大屏',
    badge: '纵柱+实心饼图',
    description:
      '赛博青绿监控中心，搭载可编辑 QPS 折线图、算力实心饼图、可用区纵向柱状图、KPI 组与巡检日志流组件。',
    defaultDevice: 'desktop',
    accentGradient: 'linear-gradient(135deg, #071318 0%, #064E3B 60%, #10B981 100%)',
    isDarkPreview: true,
    loadContent: async () => (await import('./screenTemplates')).IOT_MONITOR_TEMPLATE,
  },
  {
    id: 'christmas-carnival',
    pageTitle: '圣诞狂欢活动页',
    category: 'ecommerce',
    categoryLabel: '电商大促',
    badge: '全链路标杆',
    description: '节庆红金氛围全链路落地页：吸顶导航、倒计时、富文本轮播、神券、金刚区、礼盒与许愿表单。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #7F1D1D 0%, #C41818 55%, #EA580C 100%)',
    isDarkPreview: true,
    loadContent: async () => ({ html: SAMPLE_HTML, css: SAMPLE_CSS }),
  },
  {
    id: 'flash-sale',
    pageTitle: '超级品牌秒杀夜',
    category: 'ecommerce',
    categoryLabel: '电商大促',
    badge: '高转化爆品',
    description:
      '黑金橙强紧迫感秒杀专场：战报跑马灯、倒计时秒杀栏、津贴神券、双列商品橱窗、场次选项卡与吸底转化栏。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #18181B 0%, #7C2D12 55%, #F59E0B 100%)',
    isDarkPreview: true,
    loadContent: async () => (await import('./marketingTemplates')).FLASH_SALE_TEMPLATE,
  },
  {
    id: 'spring-arrival',
    pageTitle: '春季焕新活动页',
    category: 'ecommerce',
    categoryLabel: '电商大促',
    badge: '清爽上新',
    description:
      '科技蓝春季电商上新专场：吸顶导航、主视觉头图、四宫格金刚区、立减神券、系列选项卡与双列商品橱窗。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #DBEAFE 0%, #60A5FA 55%, #2563EB 100%)',
    loadContent: async () => (await import('./springTemplate')).SPRING_TEMPLATE,
  },
  {
    id: 'tech-summit',
    pageTitle: 'AI开发者峰会报名页',
    category: 'event',
    categoryLabel: '峰会报名',
    badge: '线索收集',
    description:
      '极客深紫沙龙邀约函：吸顶导航、主视觉头图、规模指标、多论坛选项卡、参会流程轴、预约表单与企微活码。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 55%, #818CF8 100%)',
    isDarkPreview: true,
    loadContent: async () => (await import('./marketingTemplates')).TECH_SUMMIT_TEMPLATE,
  },
  {
    id: 'tea-groupon',
    pageTitle: '鲜果茶饮团购专场',
    category: 'local',
    categoryLabel: '本地团购',
    badge: '私域核销',
    description:
      '森系餐饮门店引流页：拼团跑马灯、口令头图、双杯神券、人气双列橱窗、团餐拨号、核销流程轴与企微活码。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #14532D 0%, #16A34A 55%, #4ADE80 100%)',
    isDarkPreview: true,
    loadContent: async () => (await import('./marketingTemplates')).TEA_GROUPON_TEMPLATE,
  },
  {
    id: 'blank-canvas',
    pageTitle: '空白活动页',
    category: 'blank',
    categoryLabel: '空白画布',
    badge: '自由搭建',
    description: '零预设干扰的干净画布，预载全套 H5 与图表组件基础样式，适合从零自由组合任意模块。',
    defaultDevice: 'mobile',
    accentGradient: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)',
    loadContent: async () => ({
      html: '<section class="h5-page"></section>',
      css: H5_COMPONENT_BASE_CSS,
    }),
  },
]

export const BUILTIN_TEMPLATE_TITLES = new Set(STUDIO_TEMPLATES.map((t) => t.pageTitle))

export function findTemplateByTitle(title: string): TemplateMeta | undefined {
  return STUDIO_TEMPLATES.find((t) => t.pageTitle === title)
}

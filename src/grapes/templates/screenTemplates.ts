import type { RawTemplateContent } from './baseStyles'

const COCKPIT_KPI_ITEMS = JSON.stringify([
  {
    label: '今日累计 GMV',
    value: '¥ 4,829,650',
    trend: '+28.4% 较昨日同期',
    status: 'up',
  },
  {
    label: '实时在线 UV',
    value: '128,490',
    trend: '+16.2% 峰值在线',
    status: 'up',
  },
  {
    label: '支付转化率 CVR',
    value: '9.68%',
    trend: '+1.45pt 超目标线',
    status: 'up',
  },
  {
    label: '履约准时率',
    value: '99.42%',
    trend: '全国 6 大仓正常运转',
    status: 'cyan',
  },
])

const COCKPIT_LINE_POINTS = JSON.stringify([
  { label: '00:00', value: 128 },
  { label: '04:00', value: 96 },
  { label: '08:00', value: 215 },
  { label: '12:00', value: 368 },
  { label: '16:00', value: 312 },
  { label: '20:00', value: 486 },
  { label: '24:00', value: 542 },
])

const COCKPIT_REGION_BARS = JSON.stringify([
  { label: '华东核心战区', value: 186.4, display: '¥ 186.4 万', color: '#38BDF8' },
  { label: '华南大湾战区', value: 142.8, display: '¥ 142.8 万', color: '#818CF8' },
  { label: '华北京津战区', value: 96.2, display: '¥ 96.2 万', color: '#34D399' },
  { label: '西南成渝战区', value: 58.1, display: '¥ 58.1 万', color: '#FBBF24' },
])

const COCKPIT_CHANNEL_SLICES = JSON.stringify([
  { name: '微信小程序', value: 46, color: '#38BDF8' },
  { name: '抖音直播', value: 29, color: '#A855F7' },
  { name: '私域企微', value: 17, color: '#34D399' },
  { name: '线下门店', value: 8, color: '#FBBF24' },
])

const COCKPIT_DEAL_FEED = JSON.stringify([
  {
    tag: '14:20:08',
    text: '[上海旗舰中心] 尊享企业集采礼盒 × 50',
    right: '¥ 29,950',
    color: '#34D399',
  },
  {
    tag: '14:19:46',
    text: '[深圳湾科技园] 年度智能终端套装 × 20',
    right: '¥ 19,600',
    color: '#38BDF8',
  },
  {
    tag: '14:19:15',
    text: '[杭州滨江战区] 联名限定数字礼卡 × 100',
    right: '¥ 15,800',
    color: '#A855F7',
  },
  {
    tag: '14:18:52',
    text: '[北京国贸中心] 政企数字办公尊享包 × 80',
    right: '¥ 42,400',
    color: '#FBBF24',
  },
])

/** 1. 全域经营数据大屏（#060B19 深空蓝霓虹 · 100% 真实可编辑图表组件拼装） */
export const DATA_COCKPIT_TEMPLATE: RawTemplateContent = {
  bgColor: '#060B19',
  html: `
<section class="h5-page dp-screen">
  <header class="h5-chart-header" data-title="全域数字化经营实时驾驶舱" data-badge="LIVE BI V4.2" data-subtitle="全链路延迟 0.8s · 实时流式刷新" data-theme="cyan"></header>

  <div class="h5-chart-kpi" data-cols="4" data-theme="dark" data-items='${COCKPIT_KPI_ITEMS}'></div>

  <div class="dp-row-main">
    <div class="h5-chart-line" data-title="24H 营收脉冲折线趋势" data-unit="单位：万元 / 时段" data-color="#38BDF8" data-area="true" data-theme="dark" data-points='${COCKPIT_LINE_POINTS}'></div>
    <div class="h5-chart-bar" data-title="四大战区业绩排行榜" data-sub="实时达成额" data-orient="horizontal" data-color="#38BDF8" data-theme="dark" data-bars='${COCKPIT_REGION_BARS}'></div>
  </div>

  <div class="dp-row-sub">
    <div class="h5-chart-pie" data-title="核心渠道成交占比" data-sub="全渠道 GMV 贡献率" data-center-label="全域渠道" data-donut="true" data-theme="dark" data-slices='${COCKPIT_CHANNEL_SLICES}'></div>
    <div class="h5-chart-feed" data-title="实时企业大单成交播报流" data-sub="毫秒级成交流水" data-theme="dark" data-rows='${COCKPIT_DEAL_FEED}'></div>
  </div>
</section>
`.trim(),
  css: `
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #060B19;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}
.dp-screen {
  width: 100%;
  min-height: 768px;
  margin: 0;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 50% -8%, rgba(56, 189, 248, 0.18) 0%, rgba(99, 102, 241, 0.08) 38%, transparent 66%),
    radial-gradient(circle at 92% 90%, rgba(168, 85, 247, 0.10) 0%, transparent 45%),
    #060B19;
  color: #F8FAFC;
}
.dp-row-main {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 12px;
  flex: 1;
  align-items: stretch;
  min-height: 0;
}
.dp-row-sub {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 12px;
  flex: 1;
  align-items: stretch;
  min-height: 0;
}
.dp-screen > .h5-chart-header,
.dp-screen > .h5-chart-kpi,
.dp-row-main > *,
.dp-row-sub > * {
  margin: 0 !important;
  min-width: 0;
}
@media (max-width: 720px) {
  .dp-screen {
    min-height: 100%;
    padding: 12px;
    gap: 10px;
  }
  .dp-row-main,
  .dp-row-sub {
    grid-template-columns: 1fr;
    flex: none;
    gap: 10px;
  }
}
`.trim(),
}

const IOT_KPI_ITEMS = JSON.stringify([
  {
    label: 'GPU 算力池负载',
    value: '78.6%',
    trend: '512 张算力卡在线',
    status: 'cyan',
  },
  {
    label: '每秒推理吞吐 QPS',
    value: '46,820',
    trend: '+19.5% · P99 38ms',
    status: 'up',
  },
  {
    label: 'WAF 实时拦截',
    value: '1,204 次',
    trend: '零高危渗透事件',
    status: 'warn',
  },
  {
    label: '绿电节能 PUE',
    value: '1.14',
    trend: '-0.08 张北风电直供',
    status: 'cyan',
  },
])

const IOT_QPS_POINTS = JSON.stringify([
  { label: '09:00', value: 28400 },
  { label: '10:00', value: 34200 },
  { label: '11:00', value: 41600 },
  { label: '12:00', value: 38900 },
  { label: '13:00', value: 43500 },
  { label: '14:00', value: 48200 },
  { label: '当前', value: 46820 },
])

const IOT_TASK_SLICES = JSON.stringify([
  { name: '对话推理', value: 44, color: '#10B981' },
  { name: '多模态视觉', value: 26, color: '#2DD4BF' },
  { name: '向量检索', value: 18, color: '#38BDF8' },
  { name: '微调训练', value: 12, color: '#A78BFA' },
])

const IOT_ZONE_BARS = JSON.stringify([
  { label: '上海一区', value: 76, display: '76%', color: '#10B981' },
  { label: '深圳二区', value: 82, display: '82%', color: '#2DD4BF' },
  { label: '张北三区', value: 91, display: '91%', color: '#F59E0B' },
  { label: '贵阳一区', value: 64, display: '64%', color: '#38BDF8' },
  { label: '新加坡区', value: 69, display: '69%', color: '#34D399' },
])

const IOT_INSPECT_FEED = JSON.stringify([
  {
    tag: '14:21:05',
    text: 'cn-north-zb-03 自动弹性扩容 +8 个推理副本就绪',
    right: 'AUTO-SCALE',
    color: '#34D399',
  },
  {
    tag: '14:18:40',
    text: '边缘 WAF 网关阻断高频异常爬虫段 203.0.113.0/24',
    right: 'BLOCKED',
    color: '#FBBF24',
  },
  {
    tag: '14:15:00',
    text: '全量向量库增量冷备快照校验通过 · RPO = 0',
    right: 'VERIFIED',
    color: '#2DD4BF',
  },
  {
    tag: '14:11:22',
    text: '主备数据库与跨区 RDMA 骨干网无感探活通过',
    right: '14.1 ms',
    color: '#38BDF8',
  },
])

/** 2. 云原生算力监控大屏（#071318 赛博青绿矩阵 · 100% 真实可编辑图表组件拼装） */
export const IOT_MONITOR_TEMPLATE: RawTemplateContent = {
  bgColor: '#071318',
  html: `
<section class="h5-page iot-screen">
  <header class="h5-chart-header" data-title="云原生算力集群与安全态势监控中心" data-badge="CLOUD MATRIX V3.8" data-subtitle="全局可用性 SLA 99.995%" data-theme="emerald"></header>

  <div class="h5-chart-kpi" data-cols="4" data-theme="dark-emerald" data-items='${IOT_KPI_ITEMS}'></div>

  <div class="iot-row-main">
    <div class="h5-chart-line" data-title="GPU 集群推理吞吐 QPS 曲线" data-unit="单位：QPS / 实时采样" data-color="#10B981" data-area="true" data-theme="dark" data-points='${IOT_QPS_POINTS}'></div>
    <div class="h5-chart-pie" data-title="大模型算力池任务类型占比" data-sub="512 卡集群实时调度" data-center-label="算力分配" data-donut="false" data-theme="dark" data-slices='${IOT_TASK_SLICES}'></div>
  </div>

  <div class="iot-row-sub">
    <div class="h5-chart-bar" data-title="多可用区节点负载分布" data-sub="实时算力水位 (%)" data-orient="vertical" data-color="#10B981" data-theme="dark" data-bars='${IOT_ZONE_BARS}'></div>
    <div class="h5-chart-feed" data-title="智能巡检与自动愈合实时日志" data-sub="AIOps 守护进程" data-theme="dark" data-rows='${IOT_INSPECT_FEED}'></div>
  </div>
</section>
`.trim(),
  css: `
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #071318;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}
.iot-screen {
  width: 100%;
  min-height: 768px;
  margin: 0;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 82% -6%, rgba(16, 185, 129, 0.20) 0%, rgba(45, 212, 191, 0.08) 40%, transparent 66%),
    radial-gradient(circle at 10% 92%, rgba(56, 189, 248, 0.09) 0%, transparent 45%),
    #071318;
  color: #ECFDF5;
}
.iot-row-main {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 12px;
  flex: 1;
  align-items: stretch;
  min-height: 0;
}
.iot-row-sub {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 12px;
  flex: 1;
  align-items: stretch;
  min-height: 0;
}
.iot-screen > .h5-chart-header,
.iot-screen > .h5-chart-kpi,
.iot-row-main > *,
.iot-row-sub > * {
  margin: 0 !important;
  min-width: 0;
}
@media (max-width: 720px) {
  .iot-screen {
    min-height: 100%;
    padding: 12px;
    gap: 10px;
  }
  .iot-row-main,
  .iot-row-sub {
    grid-template-columns: 1fr;
    flex: none;
    gap: 10px;
  }
}
`.trim(),
}

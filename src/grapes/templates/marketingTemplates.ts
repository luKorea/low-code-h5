import { H5_COMPONENT_BASE_CSS, type RawTemplateContent } from './baseStyles'

const SUMMIT_QR_SVG =
  'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2080%2080%22%3E%3Crect%20width=%2280%22%20height=%2280%22%20rx=%228%22%20fill=%22%23EEF2FF%22/%3E%3Crect%20x=%2210%22%20y=%2210%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2215%22%20y=%2215%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2218%22%20y=%2218%22%20width=%226%22%20height=%226%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2248%22%20y=%2210%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2253%22%20y=%2215%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2256%22%20y=%2218%22%20width=%226%22%20height=%226%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2210%22%20y=%2248%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2215%22%20y=%2253%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2218%22%20y=%2256%22%20width=%226%22%20height=%226%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2238%22%20y=%2238%22%20width=%2210%22%20height=%2210%22%20rx=%222%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2252%22%20y=%2248%22%20width=%228%22%20height=%228%22%20fill=%22%236366F1%22/%3E%3Crect%20x=%2262%22%20y=%2258%22%20width=%228%22%20height=%2212%22%20fill=%22%234F46E5%22/%3E%3Crect%20x=%2244%22%20y=%2262%22%20width=%2212%22%20height=%228%22%20fill=%22%234F46E5%22/%3E%3C/svg%3E'

const TEA_QR_SVG =
  'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2080%2080%22%3E%3Crect%20width=%2280%22%20height=%2280%22%20rx=%228%22%20fill=%22%23ECFDF5%22/%3E%3Crect%20x=%2210%22%20y=%2210%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%2315803D%22/%3E%3Crect%20x=%2215%22%20y=%2215%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2218%22%20y=%2218%22%20width=%226%22%20height=%226%22%20fill=%22%2316A34A%22/%3E%3Crect%20x=%2248%22%20y=%2210%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%2315803D%22/%3E%3Crect%20x=%2253%22%20y=%2215%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2256%22%20y=%2218%22%20width=%226%22%20height=%226%22%20fill=%22%2316A34A%22/%3E%3Crect%20x=%2210%22%20y=%2248%22%20width=%2222%22%20height=%2222%22%20rx=%223%22%20fill=%22%2315803D%22/%3E%3Crect%20x=%2215%22%20y=%2253%22%20width=%2212%22%20height=%2212%22%20fill=%22%23FFFFFF%22/%3E%3Crect%20x=%2218%22%20y=%2256%22%20width=%226%22%20height=%226%22%20fill=%22%2316A34A%22/%3E%3Crect%20x=%2238%22%20y=%2238%22%20width=%2210%22%20height=%2210%22%20rx=%222%22%20fill=%22%2316A34A%22/%3E%3Crect%20x=%2252%22%20y=%2248%22%20width=%228%22%20height=%228%22%20fill=%22%2322C55E%22/%3E%3Crect%20x=%2262%22%20y=%2258%22%20width=%228%22%20height=%2212%22%20fill=%22%2315803D%22/%3E%3Crect%20x=%2244%22%20y=%2262%22%20width=%2212%22%20height=%228%22%20fill=%22%2315803D%22/%3E%3C/svg%3E'

/**
 * 1. 超级品牌秒杀夜（黑金橙高紧迫感电商大促）
 * 组件拼装链路：h5-marquee → h5-hero → h5-countdown → h5-coupon → h5-title → h5-product-grid → h5-tabs → h5-fixed-bottom
 */
export const FLASH_SALE_TEMPLATE: RawTemplateContent = {
  bgColor: '#121318',
  html: `
<section class="h5-page fs-page">
  <!-- 1. 实时抢券战报跑马灯 (h5-marquee) -->
  <div class="h5-marquee" style="background: linear-gradient(90deg, #271B12 0%, #1F1613 100%); border-color: rgba(251, 146, 60, 0.35);">
    <span class="h5-marquee__tag" style="background: linear-gradient(135deg, #F59E0B, #EA580C); color: #18181B;">实时战报</span>
    <div class="h5-marquee__viewport">
      <div class="h5-marquee__track" style="color: #FDE68A;">刚刚 138****9210 抢到 ¥200 黑金津贴券 · 刚刚 王先生 秒杀成功 旗舰降噪耳机 Pro · 刚刚 186****3309 解锁整点免单资格</div>
    </div>
  </div>

  <!-- 2. 超级品牌秒杀夜头图 (h5-hero) -->
  <section class="h5-hero" data-img-target="bg" style="text-align: center; background: radial-gradient(circle at 50% 0%, rgba(253, 224, 71, 0.24) 0%, transparent 52%), linear-gradient(135deg, #1E1B4B 0%, #7C2D12 52%, #EA580C 100%); box-shadow: 0 8px 24px rgba(234, 88, 12, 0.22);">
    <div class="h5-hero__badge" style="background: rgba(253, 224, 71, 0.18); color: #FDE047; border: 1px solid rgba(253, 224, 71, 0.35);">SUPER BRAND NIGHT · 限时狂欢</div>
    <h1 class="h5-hero__title">超级品牌秒杀夜 · 5折封顶</h1>
    <p class="h5-hero__desc">今晚 20:00 准点开抢！黑金津贴叠享跨店满减，前 1,000 名实付订单享全额免单抽奖特权。</p>
    <a class="h5-btn h5-hero__cta" href="#fs-goods" data-h5-action="scroll" data-scroll-target="#fs-goods" style="background: linear-gradient(135deg, #FDE047 0%, #F59E0B 100%); color: #18181B;">⚡ 立即疯抢 5 折尖货</a>
  </section>

  <!-- 3. 真实倒计时栏 (h5-countdown) -->
  <div class="h5-countdown" style="background: linear-gradient(135deg, #1F2028 0%, #18181B 100%); border: 1px solid rgba(250, 204, 21, 0.32);">
    <div class="h5-countdown__title" style="color: #FDE047;">⚡ 距本场秒杀结束仅剩</div>
    <div class="h5-countdown__digits">
      <span class="h5-countdown__num h5-cd__d" style="background: #EA580C;">00</span><span>天</span>
      <span class="h5-countdown__num h5-cd__h" style="background: #EA580C;">03</span><span>时</span>
      <span class="h5-countdown__num h5-cd__m" style="background: #EA580C;">42</span><span>分</span>
      <span class="h5-countdown__num h5-cd__s" style="background: #EA580C;">18</span><span>秒</span>
    </div>
  </div>

  <!-- 4. ¥200 黑金津贴券 (h5-coupon) -->
  <div class="h5-coupon" style="background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%); border-color: #F59E0B;">
    <div class="h5-coupon__left">
      <div class="h5-coupon__amount" style="color: #B45309;">¥200</div>
      <div class="h5-coupon__limit" style="color: #92400E;">满 999 可用</div>
    </div>
    <div class="h5-coupon__center">
      <div class="h5-coupon__name" style="color: #1C1917;">黑金会员专享神券津贴</div>
      <div class="h5-coupon__desc" style="color: #78350F;">可叠加大促跨店满减 · 今晚 24:00 自动失效</div>
    </div>
    <button type="button" class="h5-coupon__btn arco-btn arco-btn-primary" style="background: linear-gradient(135deg, #EA580C, #D97706);">一键抢券</button>
  </div>

  <!-- 5. 标题文本 (h5-title) -->
  <div id="fs-goods" class="h5-title" style="color: #FDE68A;">爆款尖货 · 限量秒杀榜</div>

  <!-- 6. 双列旗舰尖货商品橱窗 (h5-product-grid) -->
  <div class="h5-product-grid">
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 80% 20%, rgba(165, 180, 252, 0.35) 0%, transparent 48%), linear-gradient(135deg, #1E1B4B 0%, #4F46E5 100%);">
        <span class="h5-pgrid__badge" style="background: linear-gradient(135deg, #EF4444, #DC2626);">直降 ¥800</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">旗舰无线主动降噪耳机 Pro</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price">¥699</span>
          <span class="h5-pgrid__compare">¥1499</span>
        </div>
      </div>
    </div>
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 22% 24%, rgba(253, 224, 71, 0.35) 0%, transparent 50%), linear-gradient(135deg, #7C2D12 0%, #EA580C 100%);">
        <span class="h5-pgrid__badge" style="background: linear-gradient(135deg, #FDE047, #F59E0B); color: #18181B;">前100半价</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">钛金属蓝宝石智能运动腕表</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price">¥1199</span>
          <span class="h5-pgrid__compare">¥2299</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 7. 秒杀场次预告选项卡 (h5-tabs) -->
  <div class="h5-tabs">
    <div class="h5-tabs__nav">
      <button type="button" class="h5-tabs__btn is-active" data-tab-idx="0">20:00 爆款场</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="1">22:00 免单场</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="2">规则说明</button>
    </div>
    <div class="h5-tabs__panels">
      <div class="h5-tabs__panel" data-panel-idx="0" style="display: block;">20:00 旗舰数码专场准时开闸：无线降噪耳机 Pro、钛金属运动腕表享历史冰点价，领黑金津贴再减 ¥200，库存锁单 15 分钟内有效。</div>
      <div class="h5-tabs__panel" data-panel-idx="1" style="display: none;">22:00 巅峰免单狂欢夜：前 1,000 名完成支付的订单自动进入免单奖池，最高返还 ¥2,000 实付现金红包，中奖名单次日 10:00 公示。</div>
      <div class="h5-tabs__panel" data-panel-idx="2" style="display: none;">1. 每位用户限领 1 张 ¥200 黑金津贴券，可与单品秒杀价叠加使用；
2. 全场顺丰极速发货，享 30 天价保买贵双倍赔差价服务。</div>
    </div>
  </div>

  <!-- 8. 吸底立即抢购转化栏 (h5-fixed-bottom) -->
  <div class="h5-fixed-bottom">
    <div class="h5-fixed-actions">
      <div class="h5-fixed-act-item" data-h5-action="tel" data-tel="400-888-9900">
        <span class="h5-fixed-act-icon">🎧</span>
        <span class="h5-fixed-act-label">专属客服</span>
      </div>
      <div class="h5-fixed-act-item" data-h5-action="modal" data-modal-title="开抢提醒已开启" data-modal-content="已为您订阅今晚 20:00 / 22:00 双场次秒杀提醒，请提前领取 ¥200 黑金津贴券锁定抵扣资格！">
        <span class="h5-fixed-act-icon">⏰</span>
        <span class="h5-fixed-act-label">开抢提醒</span>
      </div>
    </div>
    <button type="button" class="h5-fixed-btn arco-btn arco-btn-primary" data-h5-action="scroll" data-scroll-target="#fs-goods" style="background: linear-gradient(135deg, #F59E0B 0%, #EA580C 100%);">🔥 立即疯抢 5 折尖货</button>
  </div>
</section>
`.trim(),
  css: `
${H5_COMPONENT_BASE_CSS}
body {
  background: #121318;
  color: #F8FAFC;
}
.fs-page {
  background: radial-gradient(circle at 50% 0%, rgba(234, 88, 12, 0.16) 0%, transparent 40%), #121318;
  padding-top: 12px !important;
}
.fs-page .h5-pgrid__card {
  background: #1C1E26;
  border-color: rgba(250, 204, 21, 0.18);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
.fs-page .h5-pgrid__title {
  color: #F8FAFC;
}
.fs-page .h5-pgrid__price {
  color: #FBBF24;
}
.fs-page .h5-pgrid__compare {
  color: #71717A;
}
.fs-page .h5-tabs {
  background: #1C1E26;
  border-color: rgba(250, 204, 21, 0.2);
}
.fs-page .h5-tabs__nav {
  background: #14151B;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}
.fs-page .h5-tabs__btn:not(.is-active) {
  background: transparent !important;
  color: #A1A1AA !important;
}
.fs-page .h5-tabs__btn.is-active {
  background: linear-gradient(135deg, #F59E0B, #EA580C) !important;
  color: #FFFFFF !important;
  font-weight: 700 !important;
}
.fs-page .h5-tabs__panel {
  color: #D4D4D8;
}
.fs-page .h5-fixed-bottom {
  background: rgba(20, 21, 27, 0.96) !important;
  border-top-color: rgba(250, 204, 21, 0.22) !important;
}
.fs-page .h5-fixed-act-label {
  color: #D4D4D8;
}
`.trim(),
}

/**
 * 2. AI 开发者峰会报名页（极客深紫活动邀约与线索收集）
 * 组件拼装链路：h5-nav → h5-hero → h5-stats → h5-title + h5-tabs → h5-title + h5-steps → h5-form → h5-qrcode-card
 */
export const TECH_SUMMIT_TEMPLATE: RawTemplateContent = {
  bgColor: '#F8FAFC',
  html: `
<section class="h5-page summit-page">
  <!-- 1. 顶部吸顶导航栏 (h5-nav) -->
  <nav class="h5-nav">
    <a class="h5-nav__item is-active" href="#summit-top">峰会首页</a>
    <a class="h5-nav__item" href="#summit-agenda">核心议程</a>
    <a class="h5-nav__item" href="#summit-steps">参会流程</a>
    <a class="h5-nav__item" href="#summit-form">门票预约</a>
  </nav>

  <!-- 1.5 实时报名动态跑马灯 (h5-marquee) -->
  <div class="h5-marquee" style="background: linear-gradient(90deg, #EEF2FF 0%, #F5F3FF 100%); border-color: #C7D2FE;">
    <span class="h5-marquee__tag" style="background: #4F46E5;">席位播报</span>
    <div class="h5-marquee__viewport">
      <div class="h5-marquee__track" style="color: #3730A3;">刚刚 字节架构师 张工 完成主论坛报名 · 刚刚 某头部大厂 AI 团队 团报 12 席 · 早鸟电子票仅余最后 86 席</div>
    </div>
  </div>

  <!-- 2. 峰会主视觉头图 (h5-hero) -->
  <section id="summit-top" class="h5-hero" data-img-target="bg" style="background: radial-gradient(circle at 85% 15%, rgba(129, 140, 248, 0.42) 0%, transparent 48%), linear-gradient(145deg, #0F172A 0%, #312E81 55%, #4F46E5 100%); box-shadow: 0 8px 22px rgba(49, 46, 129, 0.2);">
    <div class="h5-hero__badge" style="background: rgba(129, 140, 248, 0.26); color: #E0E7FF;">2026 SHANGHAI · 张江科学会堂</div>
    <h1 class="h5-hero__title">下一代多智能体工程峰会</h1>
    <p class="h5-hero__desc">汇聚 32 位一线架构师与开源作者，深度拆解大模型生产落地、低代码生成式 UI 与多 Agent 协同工程闭环。</p>
    <a class="h5-btn h5-hero__cta" href="#summit-form" data-h5-action="scroll" data-scroll-target="#summit-form" style="background: #FFFFFF; color: #312E81; border-radius: 10px;">免费申领参会门票</a>
  </section>

  <!-- 3. 峰会核心规模数据三列 (h5-stats) -->
  <div class="h5-stats">
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #4F46E5;">32 位</div>
      <div class="h5-stat__label">一线出品人</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #0284C7;">6 大</div>
      <div class="h5-stat__label">前沿专题论坛</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #059669;">1,500+</div>
      <div class="h5-stat__label">线下参会者</div>
    </div>
  </div>

  <!-- 4. 核心议程切换选项卡 (h5-title + h5-tabs) -->
  <div id="summit-agenda" class="h5-title" style="color: #312E81;">核心议程与专场排期</div>
  <div class="h5-tabs">
    <div class="h5-tabs__nav">
      <button type="button" class="h5-tabs__btn is-active" data-tab-idx="0">主论坛</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="1">生成式UI工作坊</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="2">闭门圆桌</button>
    </div>
    <div class="h5-tabs__panels">
      <div class="h5-tabs__panel" data-panel-idx="0" style="display: block;">09:30 - 12:00 主会场 Keynote：深度剖析从单轮对话走向复杂长程规划的 Multi-Agent 编排范式、生产级上下文压缩与端到端评测基准。</div>
      <div class="h5-tabs__panel" data-panel-idx="1" style="display: none;">14:00 - 16:30 实战 Coding 专场：现场手把手构建 Schema 驱动的可视化低代码搭建器与流式生成式 UI 引擎，提供完整开源脚手架。</div>
      <div class="h5-tabs__panel" data-panel-idx="2" style="display: none;">16:45 - 18:15 技术负责人闭门研讨：围绕推理算力成本优化、企业知识图谱安全隔离与 AI Coding 研发效能度量展开深度对话。</div>
    </div>
  </div>

  <!-- 5. 参会指引流程时间轴 (h5-title + h5-steps) -->
  <div id="summit-steps" class="h5-title" style="color: #312E81;">参会签到指引流程</div>
  <div class="h5-steps">
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #EEF2FF; color: #4F46E5;">01</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">在线提交预约登记</div>
        <div class="h5-steps__desc">填写参会人真实姓名、手机号码与意向技术专场，锁定席位</div>
      </div>
    </div>
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #EEF2FF; color: #4F46E5;">02</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">查收短信电子票</div>
        <div class="h5-steps__desc">报名后自动发送专属签到二维码与日程日历订阅链接</div>
      </div>
    </div>
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #EEF2FF; color: #4F46E5;">03</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">张江会堂扫码签到领周边</div>
        <div class="h5-steps__desc">凭电子票在张江科学会堂 A 区核验入场，领取极客限定礼盒</div>
      </div>
    </div>
  </div>

  <!-- 6. 电子票预约表单系统 (h5-form) -->
  <form id="summit-form" class="h5-form arco-form" action="#" method="post">
    <div class="h5-form__header">
      <div class="h5-form__title">参会嘉宾门票预约登记</div>
      <div class="h5-form__subtitle">限额免费开放，请准确填写信息以接收签到电子凭证</div>
    </div>

    <div class="h5-field arco-form-item is-required" data-field="text" data-required="true" data-error-msg="请填写参会人真实姓名">
      <span class="h5-field__label arco-form-item-label">参会姓名</span>
      <div class="arco-input-wrapper">
        <input class="arco-input h5-field__control" type="text" name="name" required="required" placeholder="请输入真实姓名（用于现场胸卡打印）" />
      </div>
      <div class="h5-field__error arco-form-message arco-form-message-error">请填写参会人真实姓名</div>
    </div>

    <div class="h5-field arco-form-item is-required" data-field="tel" data-required="true" data-error-msg="请填写有效的 11 位手机号码">
      <span class="h5-field__label arco-form-item-label">手机号码</span>
      <div class="arco-input-wrapper">
        <input class="arco-input h5-field__control" type="tel" name="mobile" required="required" placeholder="用于接收电子参会二维码短信" />
      </div>
      <div class="h5-field__error arco-form-message arco-form-message-error">请填写有效的 11 位手机号码</div>
    </div>

    <div class="h5-field arco-form-item is-required" data-field="select" data-required="true" data-error-msg="请选择您重点关注的技术专场">
      <span class="h5-field__label arco-form-item-label">关注专场</span>
      <div class="arco-select-wrapper">
        <select class="arco-select h5-field__control" name="track" required="required">
          <option value="多智能体架构主论坛">多智能体架构主论坛</option>
          <option value="生成式UI工作坊">生成式 UI 与低代码工作坊</option>
          <option value="AI基础设施与算力优化">AI 基础设施与算力优化</option>
          <option value="闭门圆桌研讨">技术负责人闭门圆桌研讨</option>
        </select>
      </div>
      <div class="h5-field__error arco-form-message arco-form-message-error">请选择您重点关注的技术专场</div>
    </div>

    <div class="h5-field h5-choice arco-form-item is-required" data-field="radio" data-required="true" data-error-msg="请选择您的参会身份">
      <span class="h5-field__label arco-form-item-label">参会身份</span>
      <div class="h5-choice__list arco-radio-group">
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control h5-choice__control" type="radio" name="role" value="架构师 / 研发工程师" required="required" checked="checked" />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">架构师 / 研发工程师</span>
        </label>
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control h5-choice__control" type="radio" name="role" value="技术管理者 / CTO" />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">技术管理者 / CTO</span>
        </label>
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control h5-choice__control" type="radio" name="role" value="AI 产品与独立开发者" />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">AI 产品与独立开发者</span>
        </label>
      </div>
      <div class="h5-field__error arco-form-message arco-form-message-error">请选择您的参会身份</div>
    </div>

    <label class="h5-field h5-agree arco-checkbox is-required" data-field="agree" data-required="true" data-error-msg="请先阅读并勾选参会协议">
      <input class="arco-checkbox-original h5-field__control h5-choice__control" type="checkbox" name="agree" required="required" />
      <span class="arco-checkbox-mask">
        <svg class="arco-checkbox-mask-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z"/></svg>
      </span>
      <span class="arco-checkbox-text h5-choice__text">我已阅读并同意《2026 AI 开发者峰会参会须知与隐私安全条款》</span>
      <div class="arco-form-message arco-form-message-error h5-field__error">请先阅读并勾选参会协议</div>
    </label>

    <div class="h5-submit">
      <button type="submit" class="arco-btn arco-btn-primary arco-btn-size-large h5-submit__btn" style="background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%);">立即提交预约 · 申领电子票</button>
    </div>

    <p class="h5-form__done">预约提交成功！您的专属电子签到码将在审核后发送至手机短信。</p>
  </form>

  <!-- 7. 加入峰会开发者企微群活码卡 (h5-qrcode-card) -->
  <div class="h5-qrcode-card" style="background: linear-gradient(135deg, #EEF2FF 0%, #FFFFFF 100%); border-color: #C7D2FE;">
    <div class="h5-qrcode__img" data-img-target="bg" style="background-image: url(&quot;${SUMMIT_QR_SVG}&quot;); border-color: #C7D2FE;"></div>
    <div class="h5-qrcode__body">
      <div class="h5-qrcode__title">加入峰会开发者交流企微群</div>
      <div class="h5-qrcode__desc">提前获取 32 位讲师演讲 PPT 合集、实战代码仓库与闭门交流名额</div>
      <a class="h5-btn h5-qrcode__btn" href="#" data-h5-action="copy" data-copy-text="AISummit_2026" data-copy-toast="会务小助手微信号 AISummit_2026 已复制，请前往微信添加进群！" style="background: #4F46E5;">复制会务助手微信号</a>
    </div>
  </div>

  <!-- 8. 参会交通与签到核验折叠问答 (h5-collapse) -->
  <div class="h5-collapse" style="border-color: #E0E7FF;">
    <div class="h5-collapse__head" style="background: #EEF2FF;">
      <div class="h5-collapse__title">📌 场馆交通指引与电子票核验须知</div>
      <span class="h5-collapse__arrow">▼</span>
    </div>
    <div class="h5-collapse__body">1. 场馆地址：上海浦东新区张江科学会堂 A 区主会场（地铁 13 号线学林路站直达）；
2. 请凭报名成功短信中的专属二维码在签到通道核验领取参会胸卡与极客周边礼盒；
3. 主论坛与实战 Coding 工作坊席位有限，建议于 09:00 前完成现场签到。</div>
  </div>

  <!-- 9. 吸底快速预约转化栏 (h5-fixed-bottom) -->
  <div class="h5-fixed-bottom">
    <div class="h5-fixed-actions">
      <div class="h5-fixed-act-item" data-h5-action="tel" data-tel="400-860-2026">
        <span class="h5-fixed-act-icon">📞</span>
        <span class="h5-fixed-act-label">会务组</span>
      </div>
      <div class="h5-fixed-act-item" data-h5-action="modal" data-modal-title="张江科学会堂交通指南" data-modal-content="上海市浦东新区海科路 1393 号张江科学会堂，地铁 13 号线学林路站 2 号口步行 3 分钟即达。">
        <span class="h5-fixed-act-icon">📍</span>
        <span class="h5-fixed-act-label">场馆位置</span>
      </div>
    </div>
    <button type="button" class="h5-fixed-btn arco-btn arco-btn-primary" data-h5-action="scroll" data-scroll-target="#summit-form" style="background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%);">立即免费申领参会门票</button>
  </div>
</section>
`.trim(),
  css: `
${H5_COMPONENT_BASE_CSS}
body {
  background: #F8FAFC;
}
.summit-page {
  background: #F8FAFC;
}
.summit-page .h5-nav {
  background: rgba(255, 255, 255, 0.95);
  border-bottom-color: #E0E7FF;
}
.summit-page .h5-nav__item.is-active {
  color: #4F46E5 !important;
  box-shadow: inset 0 -2.5px 0 #4F46E5 !important;
}
.summit-page .h5-tabs__btn.is-active {
  color: #4F46E5 !important;
}
.summit-page .arco-radio-original:checked + .arco-radio-mask {
  border-color: #4F46E5 !important;
}
.summit-page .arco-radio-original:checked + .arco-radio-mask::after {
  background-color: #4F46E5 !important;
}
.summit-page .arco-checkbox-original:checked + .arco-checkbox-mask {
  background-color: #4F46E5 !important;
  border-color: #4F46E5 !important;
}
`.trim(),
}

/**
 * 3. 鲜果茶饮团购专场（森系清新本地生活门店引流页）
 * 组件拼装链路：h5-marquee → h5-hero → h5-coupon → h5-title + h5-product-grid → h5-media → h5-title + h5-steps → h5-qrcode-card → h5-collapse → h5-fixed-bottom
 */
export const TEA_GROUPON_TEMPLATE: RawTemplateContent = {
  bgColor: '#F6FBF4',
  html: `
<section class="h5-page tea-page">
  <!-- 1. 门店实时拼团播报跑马灯 (h5-marquee) -->
  <div class="h5-marquee" style="background: linear-gradient(90deg, #ECFDF5 0%, #F0FDF4 100%); border-color: #BBF7D0;">
    <span class="h5-marquee__tag" style="background: #16A34A;">门店实况</span>
    <div class="h5-marquee__viewport">
      <div class="h5-marquee__track" style="color: #166534;">刚刚 静安嘉里店 林小姐 拼团核销双杯青提冰茶 · 刚刚 科技园店 某设计团队 预订下午茶 28 杯 · 刚刚 陈同学 领走周三免单券</div>
    </div>
  </div>

  <!-- 2. 手捣羽衣甘蓝青提冰茶头图 (h5-hero) -->
  <section class="h5-hero" data-img-target="bg" style="background: radial-gradient(circle at 85% 20%, rgba(187, 247, 208, 0.42) 0%, transparent 48%), linear-gradient(135deg, #14532D 0%, #16A34A 60%, #4ADE80 100%); box-shadow: 0 8px 20px rgba(22, 163, 74, 0.18);">
    <div class="h5-hero__badge">春日鲜果季 · 全城 800+ 直营店同享</div>
    <h1 class="h5-hero__title">手捣羽衣甘蓝青提冰茶</h1>
    <p class="h5-hero__desc">冷链鲜摘阳光玫瑰青提碰撞有机羽衣甘蓝，0 反式脂肪酸清爽控卡，今日双杯拼团立省 16 元！</p>
    <a class="h5-btn h5-hero__cta" href="#" data-h5-action="copy" data-copy-text="￥春日鲜果青提双杯团购口令88￥" data-copy-toast="团购口令已复制！打开点单小程序即可自动兑换立减" style="background: #FFFFFF; color: #15803D;">复制双杯 19.9 元团购口令</a>
  </section>

  <!-- 3. ¥16 双杯立减免排队券 (h5-coupon) -->
  <div class="h5-coupon" style="background: linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 100%); border-color: #22C55E;">
    <div class="h5-coupon__left">
      <div class="h5-coupon__amount" style="color: #16A34A;">¥16</div>
      <div class="h5-coupon__limit">双杯立减券</div>
    </div>
    <div class="h5-coupon__center">
      <div class="h5-coupon__name">门店自提免排队优先券</div>
      <div class="h5-coupon__desc">全国 800+ 直营门店通用 · 领券后 7 天内有效</div>
    </div>
    <button type="button" class="h5-coupon__btn arco-btn arco-btn-primary" style="background: #16A34A;">免费领券</button>
  </div>

  <!-- 4. 双杯人气鲜果茶橱窗 (h5-title + h5-product-grid) -->
  <div class="h5-title" style="color: #14532D;">人气必喝 · 双杯团购橱窗</div>
  <div class="h5-product-grid">
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 75% 25%, rgba(220, 252, 231, 0.45) 0%, transparent 50%), linear-gradient(135deg, #15803D 0%, #4ADE80 100%);">
        <span class="h5-pgrid__badge" style="background: #15803D;">TOP1 爆款</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">双杯手捣羽衣甘蓝青提冰茶</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price" style="color: #16A34A;">¥19.9</span>
          <span class="h5-pgrid__compare">¥36</span>
        </div>
      </div>
    </div>
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 25% 25%, rgba(254, 215, 170, 0.45) 0%, transparent 50%), linear-gradient(135deg, #EA580C 0%, #FB7185 100%);">
        <span class="h5-pgrid__badge" style="background: #E11D48;">果肉超浓</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">双杯漳州红心芭乐茉莉果茶</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price" style="color: #16A34A;">¥21.9</span>
          <span class="h5-pgrid__compare">¥38</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 5. 招牌果桶图文混排 + 企业团餐拨号 (h5-media) -->
  <div class="h5-media" style="border-color: #DCFCE7;">
    <div class="h5-media__img" data-img-target="bg" style="background: radial-gradient(circle at 30% 30%, rgba(254, 240, 138, 0.4) 0%, transparent 55%), linear-gradient(135deg, #16A34A 0%, #84CC16 100%);"></div>
    <div class="h5-media__content">
      <div class="h5-media__title">超浓茉莉芭乐鲜果桶（1000ml）</div>
      <div class="h5-media__desc">红心芭乐果泥碰撞五窨茉莉绿妍，企业下午茶满 15 杯享专人免配送费直达。</div>
      <a class="h5-btn h5-media__btn" href="tel:400-880-2026" data-h5-action="tel" data-tel="400-880-2026" style="background: #16A34A;">📞 致电门店预订企业团餐</a>
    </div>
  </div>

  <!-- 6. 3 步到店核销流程时间轴 (h5-title + h5-steps) -->
  <div class="h5-title" style="color: #14532D;">3 步极速到店核销</div>
  <div class="h5-steps" style="border-color: #DCFCE7;">
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #DCFCE7; color: #15803D;">01</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">复制团购口令或领立减券</div>
        <div class="h5-steps__desc">点击页面按钮一键复制专属双杯口令或领取免排队优先券</div>
      </div>
    </div>
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #DCFCE7; color: #15803D;">02</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">小程序提前点单免排队</div>
        <div class="h5-steps__desc">自动匹配最近直营门店，自选冰度与甜度并抵扣团购特惠价</div>
      </div>
    </div>
    <div class="h5-steps__item">
      <div class="h5-steps__num" style="background: #DCFCE7; color: #15803D;">03</div>
      <div class="h5-steps__body">
        <div class="h5-steps__title">凭取茶码到店优先取杯</div>
        <div class="h5-steps__desc">鲜果现捣现制，凭取餐码在门店自提柜免排队秒取畅饮</div>
      </div>
    </div>
  </div>

  <!-- 7. 扫码进门店福利群活码卡 (h5-qrcode-card) -->
  <div class="h5-qrcode-card" style="background: linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%); border-color: #BBF7D0;">
    <div class="h5-qrcode__img" data-img-target="bg" style="background-image: url(&quot;${TEA_QR_SVG}&quot;); border-color: #BBF7D0;"></div>
    <div class="h5-qrcode__body">
      <div class="h5-qrcode__title">扫码进门店福利群 · 领周三免单券</div>
      <div class="h5-qrcode__desc">进群立赠买一送一暗券，每周三 14:00 群内准点派发新品试饮免单券</div>
      <a class="h5-btn h5-qrcode__btn" href="#" data-h5-action="copy" data-copy-text="FreshTea_VIP" data-copy-toast="门店福利官微信号 FreshTea_VIP 已复制，快去添加好友进群领免单券！" style="background: #16A34A;">复制门店福利官微信号</a>
    </div>
  </div>

  <!-- 8. 门店团购核销须知折叠问答 (h5-collapse) -->
  <div class="h5-collapse" style="border-color: #DCFCE7;">
    <div class="h5-collapse__head" style="background: #F0FDF4;">
      <div class="h5-collapse__title">📌 门店团购核销与保鲜须知</div>
      <span class="h5-collapse__arrow">▼</span>
    </div>
    <div class="h5-collapse__body">1. 本专场团购口令支持全国直营门店堂食与小程序提前点单自提；
2. 鲜果手捣茶饮含丰富天然维 C，建议在出品后 1 小时内饮用风味最佳；
3. 企业下午茶满 15 杯支持免费保温箱专人配送，请提前 2 小时致电门店。</div>
  </div>

  <!-- 9. 吸底一键拨打门店电话 / 复制团购口令转化栏 (h5-fixed-bottom) -->
  <div class="h5-fixed-bottom">
    <div class="h5-fixed-actions">
      <div class="h5-fixed-act-item" data-h5-action="tel" data-tel="400-880-2026">
        <span class="h5-fixed-act-icon">📞</span>
        <span class="h5-fixed-act-label">致电门店</span>
      </div>
      <div class="h5-fixed-act-item" data-h5-action="modal" data-modal-title="全城直营店现制供应中" data-modal-content="营业时间 09:30 - 22:30，复制口令后打开点单小程序即可自动识别最近门店并核销立减！">
        <span class="h5-fixed-act-icon">🍵</span>
        <span class="h5-fixed-act-label">营业说明</span>
      </div>
    </div>
    <button type="button" class="h5-fixed-btn arco-btn arco-btn-primary" data-h5-action="copy" data-copy-text="￥春日鲜果青提双杯团购口令88￥" data-copy-toast="团购口令已复制！打开小程序即可立享 19.9 元双杯" style="background: linear-gradient(135deg, #16A34A 0%, #15803D 100%);">一键复制双杯 19.9 元口令</button>
  </div>
</section>
`.trim(),
  css: `
${H5_COMPONENT_BASE_CSS}
body {
  background: #F6FBF4;
}
.tea-page {
  background: linear-gradient(180deg, #ECFDF5 0%, #F6FBF4 35%, #F8FBF6 100%);
  padding-top: 12px !important;
}
.tea-page .h5-pgrid__card {
  border-color: #DCFCE7;
}
.tea-page .h5-steps__item:not(:last-child)::after {
  background: #DCFCE7;
}
`.trim(),
}

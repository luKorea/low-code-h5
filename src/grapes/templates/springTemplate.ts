import { H5_COMPONENT_BASE_CSS, type RawTemplateContent } from './baseStyles'

/**
 * 春季焕新活动页（科技蓝春季电商上新专场）
 * 100% 由真实注册的 GrapesJS H5 业务组件拼装而成：
 * h5-nav → h5-hero → h5-action-grid → h5-coupon → h5-tabs → h5-title → h5-product-grid → h5-collapse → h5-fixed-bottom
 */
export const SPRING_TEMPLATE: RawTemplateContent = {
  bgColor: '#F4F8FF',
  html: `
<section class="h5-page spring-page">
  <!-- 1. 吸顶分类导航栏 (h5-nav) -->
  <nav class="h5-nav">
    <a class="h5-nav__item is-active" href="#spring-top">春季主会场</a>
    <a class="h5-nav__item" href="#spring-trends">穿搭趋势</a>
    <a class="h5-nav__item" href="#spring-coupon">满减神券</a>
    <a class="h5-nav__item" href="#spring-vip">会员礼遇</a>
  </nav>

  <!-- 2. 活动主视觉头图 (h5-hero) -->
  <section id="spring-top" class="h5-hero" data-img-target="bg" style="background: radial-gradient(circle at 86% 18%, rgba(147, 197, 253, 0.42) 0%, transparent 45%), linear-gradient(135deg, #0F3CC9 0%, #165DFF 55%, #38BDF8 100%);">
    <div class="h5-hero__badge">2026 URBAN TECHWEAR · 春季首发</div>
    <h1 class="h5-hero__title">2026 春季机能风尚大赏</h1>
    <p class="h5-hero__desc">轻量三防科技面料碰撞都市极简剪裁，全场春装新品享满 300 减 50 焕新津贴，顺丰次日直达。</p>
    <a class="h5-btn h5-hero__cta" href="#spring-goods" data-h5-action="scroll" data-scroll-target="#spring-goods" style="background: #FFFFFF; color: #165DFF;">立即探索春季尖货</a>
  </section>

  <!-- 3. 4 宫格快捷金刚区 (h5-action-grid) -->
  <div class="h5-action-grid">
    <a class="h5-btn h5-action-card h5-grid-item" href="#spring-goods" data-h5-action="scroll" data-scroll-target="#spring-goods">
      <div class="h5-action-card__icon h5-grid-icon" style="background: linear-gradient(135deg, #DBEAFE, #EFF6FF); color: #165DFF;">⚡</div>
      <span class="h5-action-card__title h5-grid-text">新品首发</span>
      <span class="h5-action-card__desc">早春机能款</span>
    </a>
    <a class="h5-btn h5-action-card h5-grid-item" href="#spring-coupon" data-h5-action="scroll" data-scroll-target="#spring-coupon">
      <div class="h5-action-card__icon h5-grid-icon" style="background: linear-gradient(135deg, #E0F2FE, #F0F9FF); color: #0284C7;">🎫</div>
      <span class="h5-action-card__title h5-grid-text">领百元券</span>
      <span class="h5-action-card__desc">满减叠享</span>
    </a>
    <a class="h5-btn h5-action-card h5-grid-item" href="#" data-h5-action="modal" data-modal-title="春季以旧换新专项补贴" data-modal-content="预约顺丰免费上门回收闲置旧衣，换购 2026 春季机能系列新品额外享最高 ¥150 环保焕新补贴券！">
      <div class="h5-action-card__icon h5-grid-icon" style="background: linear-gradient(135deg, #DCFCE7, #F0FDF4); color: #16A34A;">♻️</div>
      <span class="h5-action-card__title h5-grid-text">以旧换新</span>
      <span class="h5-action-card__desc">补贴¥150</span>
    </a>
    <a class="h5-btn h5-action-card h5-grid-item" href="#spring-vip" data-h5-action="modal" data-modal-title="PLUS 会员春日免邮特权" data-modal-content="春季上新期间，会员享全场零门槛顺丰空运包邮、15 天免费试穿及专属穿搭顾问一对一服务。">
      <div class="h5-action-card__icon h5-grid-icon" style="background: linear-gradient(135deg, #EDE9FE, #F5F3FF); color: #6D28D9;">💎</div>
      <span class="h5-action-card__title h5-grid-text">会员免邮</span>
      <span class="h5-action-card__desc">顺丰极速达</span>
    </a>
  </div>

  <!-- 4. 春季焕新专享神券 (h5-coupon) -->
  <div id="spring-coupon" class="h5-coupon" style="background: linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%); border-color: #60A5FA;">
    <div class="h5-coupon__left">
      <div class="h5-coupon__amount" style="color: #165DFF;">¥50</div>
      <div class="h5-coupon__limit">满 300 可用</div>
    </div>
    <div class="h5-coupon__center">
      <div class="h5-coupon__name">春季焕新满 300 减 50 专享券</div>
      <div class="h5-coupon__desc">全场 2026 春装新品通用 · 可叠享会员 95 折</div>
    </div>
    <button type="button" class="h5-coupon__btn arco-btn arco-btn-primary" style="background: #165DFF;">立即领取</button>
  </div>

  <!-- 5. 春季主推系列选项卡切换 (h5-tabs) -->
  <div id="spring-trends" class="h5-tabs">
    <div class="h5-tabs__nav">
      <button type="button" class="h5-tabs__btn is-active" data-tab-idx="0">机能户外</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="1">极简通勤</button>
      <button type="button" class="h5-tabs__btn" data-tab-idx="2">运动轻氧</button>
    </div>
    <div class="h5-tabs__panels">
      <div class="h5-tabs__panel" data-panel-idx="0" style="display: block;">采用高密全压胶三防科技面料，防泼水等级达 4 级，整衣仅重 260g，从容应对春日微雨与山野露营温差。</div>
      <div class="h5-tabs__panel" data-panel-idx="1" style="display: none;">液氨免烫垂感纤维搭配立体插肩剪裁，久坐不皱、利落有型，轻松衔接商务会议与下班休闲时光。</div>
      <div class="h5-tabs__panel" data-panel-idx="2" style="display: none;">四面高弹原纱防晒 UPF50+ 凉感织物，腋下激光微孔透气排汗，为春日晨跑与骑行注入轻盈活力。</div>
    </div>
  </div>

  <!-- 6. 区块标题 + 双列商品橱窗 (h5-title + h5-product-grid) -->
  <div id="spring-goods" class="h5-title" style="color: #0F3CC9;">春季首发 · 必入主推单品</div>
  <div class="h5-product-grid">
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 80% 20%, rgba(191, 219, 254, 0.45) 0%, transparent 50%), linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);">
        <span class="h5-pgrid__badge" style="background: #165DFF;">首发直降</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">云感三防风暴轻量化机能冲锋衣</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price" style="color: #165DFF;">¥299</span>
          <span class="h5-pgrid__compare">¥499</span>
        </div>
      </div>
    </div>
    <div class="h5-pgrid__card">
      <div class="h5-pgrid__img" data-img-target="bg" style="background: radial-gradient(circle at 25% 25%, rgba(167, 243, 208, 0.4) 0%, transparent 50%), linear-gradient(135deg, #0284C7 0%, #22D3EE 100%);">
        <span class="h5-pgrid__badge" style="background: #0EA5E9;">TOP 热销</span>
      </div>
      <div class="h5-pgrid__body">
        <div class="h5-pgrid__title">空气感微弹抗皱极简通勤衬衫夹克</div>
        <div class="h5-pgrid__prices">
          <span class="h5-pgrid__price" style="color: #165DFF;">¥189</span>
          <span class="h5-pgrid__compare">¥329</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 7. 会员礼遇与售后折叠说明 (h5-collapse) -->
  <div id="spring-vip" class="h5-collapse">
    <div class="h5-collapse__head">
      <div class="h5-collapse__title">💎 春季会员礼遇与无忧试穿保障</div>
      <span class="h5-collapse__arrow">▼</span>
    </div>
    <div class="h5-collapse__body">1. 活动期间实付满 399 元加赠定制机能防水随行包一个；
2. 全场春装支持 15 天免费试穿，赠送运费险上门取件极速退换；
3. PLUS 会员享双倍积分返还与专属尺码顾问服务。</div>
  </div>

  <!-- 8. 移动端吸底悬浮转化栏 (h5-fixed-bottom) -->
  <div class="h5-fixed-bottom">
    <div class="h5-fixed-actions">
      <div class="h5-fixed-act-item" data-h5-action="tel" data-tel="400-820-2026">
        <span class="h5-fixed-act-icon">💬</span>
        <span class="h5-fixed-act-label">客服</span>
      </div>
      <div class="h5-fixed-act-item" data-h5-action="modal" data-modal-title="已收藏春季焕新专场" data-modal-content="已为您收藏「2026 春季机能风尚大赏」，新品补货与限时闪降将第一时间通知您！">
        <span class="h5-fixed-act-icon">⭐</span>
        <span class="h5-fixed-act-label">收藏</span>
      </div>
    </div>
    <button type="button" class="h5-fixed-btn arco-btn arco-btn-primary" data-h5-action="scroll" data-scroll-target="#spring-goods" style="background: linear-gradient(135deg, #165DFF 0%, #2563EB 100%);">立即抢购春装新品</button>
  </div>
</section>
`.trim(),
  css: `
${H5_COMPONENT_BASE_CSS}
body {
  background: #F4F8FF;
}
.spring-page {
  background: linear-gradient(180deg, #EAF2FF 0%, #F4F8FF 32%, #F8FAFC 100%);
}
.spring-page .h5-nav {
  background: rgba(255, 255, 255, 0.94);
  border-bottom-color: #DBEAFE;
}
.spring-page .h5-nav__item.is-active {
  color: #165DFF !important;
  box-shadow: inset 0 -2.5px 0 #165DFF !important;
}
.spring-page .h5-action-grid {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 12px 0;
}
.spring-page .h5-action-card {
  padding: 12px 4px;
  border-color: #DBEAFE;
  border-radius: 12px;
}
.spring-page .h5-tabs,
.spring-page .h5-pgrid__card,
.spring-page .h5-collapse {
  border-color: #DBEAFE;
}
.spring-page .h5-collapse__head {
  background: #EFF6FF;
}
`.trim(),
}

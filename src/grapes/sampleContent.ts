/** Demo H5 page (mobile-first) loaded when no saved project exists. */
export const SAMPLE_HTML = `
<section class="h5-page">
  <nav class="h5-nav">
    <a class="h5-nav__item is-active" href="#home">首页</a>
    <a class="h5-nav__item" href="#category">分类</a>
    <a class="h5-nav__item" href="#cart">购物车</a>
    <a class="h5-nav__item" href="#me">我的</a>
  </nav>
  <div class="h5-hero">
    <h1 class="h5-hero__title">春季焕新好物节</h1>
    <p class="h5-hero__desc">精选数码、穿搭与家居好物，一站式打造你的春日生活方式。</p>
    <a class="h5-btn" href="#">马上逛逛</a>
  </div>
  <div class="h5-stats">
    <div class="h5-stat">
      <div class="h5-stat__value" style="color:#165DFF">12.5k</div>
      <div class="h5-stat__label">今日访客</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color:#00B42A">3.2k</div>
      <div class="h5-stat__label">成交订单</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color:#FF7D00">4.8%</div>
      <div class="h5-stat__label">转化率</div>
    </div>
  </div>
  <h2 class="h5-section-title">热卖推荐</h2>
  <div class="h5-products">
    <div class="h5-card">
      <div class="h5-card__img" style="background:linear-gradient(135deg,#94BFFF,#165DFF)"></div>
      <div class="h5-card__body">
        <div class="h5-card__title">无线降噪耳机 Pro</div>
        <div class="h5-card__price">¥599 <span>¥899</span></div>
      </div>
    </div>
    <div class="h5-card">
      <div class="h5-card__img" style="background:linear-gradient(135deg,#7BE188,#0FC6C2)"></div>
      <div class="h5-card__body">
        <div class="h5-card__title">极简机械键盘</div>
        <div class="h5-card__price">¥399 <span>¥529</span></div>
      </div>
    </div>
  </div>
  <h2 class="h5-section-title">精选清单</h2>
  <div class="h5-list">
    <div class="h5-list__item">
      <div class="h5-list__thumb" style="background:linear-gradient(135deg,#FFB4A2,#F53F3F)"></div>
      <div class="h5-list__meta">
        <div class="h5-list__title">春日香氛蜡烛礼盒</div>
        <div class="h5-list__sub">治愈系家居 · 限时包邮</div>
        <div class="h5-list__price">¥129 <span>¥199</span></div>
      </div>
    </div>
    <div class="h5-list__item">
      <div class="h5-list__thumb" style="background:linear-gradient(135deg,#C9B6FF,#722ED1)"></div>
      <div class="h5-list__meta">
        <div class="h5-list__title">轻薄防晒夹克</div>
        <div class="h5-list__sub">防风透气 · 多色可选</div>
        <div class="h5-list__price">¥259 <span>¥399</span></div>
      </div>
    </div>
    <div class="h5-list__item">
      <div class="h5-list__thumb" style="background:linear-gradient(135deg,#FFE4A8,#FF7D00)"></div>
      <div class="h5-list__meta">
        <div class="h5-list__title">便携手冲咖啡套装</div>
        <div class="h5-list__sub">露营好物 · 热卖</div>
        <div class="h5-list__price">¥189 <span>¥269</span></div>
      </div>
    </div>
  </div>
  <p class="h5-footer">© 2026 LowCode H5 · Arco Design</p>
</section>
`.trim()

/**
 * Editable page styles. Includes notch safe-area + scrollable body so the
 * phone frame can show full content (top tabs clear of notch, bottom reachable).
 */
export const SAMPLE_CSS = `
* { box-sizing: border-box; }
html {
  height: 100%;
  overflow: hidden;
}
body {
  margin: 0;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  background: #fff;
  color: #1D2129;
}
.h5-page {
  width: 100%;
  min-height: 100%;
  background: #fff;
  padding-bottom: 28px; /* home indicator clearance */
}
/* Sticky tabs sit below Dynamic Island / notch (~48px safe top) */
.h5-nav {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: flex-end;
  min-height: 94px;
  padding: 54px 0 0; /* --h5-safe-top */
  background: #F2F3F5;
  border-bottom: 1px solid #E5E6EB;
}
.h5-nav__item {
  flex: 1;
  text-align: center;
  padding: 12px 4px;
  color: #86909C;
  font-size: 13px;
  text-decoration: none;
  line-height: 1.2;
}
.h5-nav__item.is-active {
  color: #165DFF;
  background: #fff;
  font-weight: 700;
  box-shadow: inset 0 -2px 0 #165DFF;
}
.h5-hero {
  padding: 28px 20px 24px;
  background: linear-gradient(160deg, #E8F3FF 0%, #fff 72%);
}
.h5-hero__title {
  margin: 0 0 10px;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #1D2129;
}
.h5-hero__desc {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.7;
  color: #86909C;
}
.h5-btn {
  display: inline-block;
  background: #165DFF;
  color: #fff;
  text-decoration: none;
  padding: 12px 22px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 15px;
}
.h5-stats {
  display: flex;
  gap: 8px;
  padding: 16px 12px;
  border-top: 1px solid #F2F3F5;
  border-bottom: 1px solid #F2F3F5;
}
.h5-stat { flex: 1; text-align: center; padding: 8px 4px; }
.h5-stat__value { font-size: 20px; font-weight: 800; }
.h5-stat__label { margin-top: 4px; font-size: 12px; color: #86909C; }
.h5-section-title {
  margin: 20px 16px 12px;
  font-size: 18px;
  font-weight: 800;
  color: #1D2129;
}
.h5-products {
  display: flex;
  gap: 12px;
  padding: 0 12px 8px;
}
.h5-card {
  flex: 1;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}
.h5-card__img { height: 96px; }
.h5-card__body { padding: 10px; }
.h5-card__title { font-size: 13px; font-weight: 700; line-height: 1.4; color: #1D2129; }
.h5-card__price { margin-top: 6px; color: #F53F3F; font-weight: 800; font-size: 15px; }
.h5-card__price span {
  color: #C9CDD4;
  font-size: 12px;
  font-weight: 500;
  text-decoration: line-through;
  margin-left: 4px;
}
.h5-list { padding: 0 12px 8px; display: flex; flex-direction: column; gap: 10px; }
.h5-list__item {
  display: flex;
  gap: 12px;
  padding: 10px;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  background: #fff;
}
.h5-list__thumb {
  width: 72px;
  height: 72px;
  border-radius: 10px;
  flex-shrink: 0;
}
.h5-list__meta { flex: 1; min-width: 0; }
.h5-list__title { font-size: 14px; font-weight: 700; color: #1D2129; }
.h5-list__sub { margin-top: 4px; font-size: 12px; color: #86909C; }
.h5-list__price { margin-top: 8px; color: #F53F3F; font-weight: 800; font-size: 15px; }
.h5-list__price span {
  color: #C9CDD4;
  font-size: 12px;
  font-weight: 500;
  text-decoration: line-through;
  margin-left: 4px;
}
.h5-footer {
  text-align: center;
  color: #C9CDD4;
  font-size: 12px;
  padding: 24px 12px 36px;
  margin: 0;
}
`.trim()

/** 空白页只保留可读的正文默认样式，不带示例区块规则。 */
export const BLANK_CSS = `
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  background: #fff;
  color: #1D2129;
}
.h5-page { min-height: 100%; }
`.trim()

/**
 * Always-on canvas/preview chrome (scroll + safe area), not user-editable project CSS.
 *
 * 滚动模型必须是「window 滚动」（html overflow-y auto + body overflow visible）：
 * Grapes 的 canvasRectOffset 用 body.scrollTop 校正工具位置，只有 body 不滚动、
 * window 滚动时 body.scrollTop 恒为 0，选区/徽标/工具栏才不错位。
 * 之前 html overflow:hidden + body overflow-y:auto 会让 body 变成滚动元素，
 * 导致 iframe 内部滚动后选区偏移（滚动被重复减去）。
 */
export const FRAME_CHROME_CSS = `
html {
  height: 100% !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
}
body {
  margin: 0 !important;
  min-height: 100% !important;
  overflow: visible !important;
  -webkit-overflow-scrolling: touch !important;
}
/* Keep in-frame selected outline tight (backup when extHl off) */
.gjs-selected {
  outline: 2px solid #165DFF !important;
  outline-offset: -2px !important;
}
.gjs-hovered {
  outline: 1px solid rgba(22, 93, 255, 0.55) !important;
  outline-offset: -1px !important;
}
`.trim()

/**
 * 只注入编辑器画布。预览页不带这段，否则表单控件点不了。
 * 编辑态让 input / textarea / select / button 不抢焦点，点一下选中外层组件。
 */
export const EDITOR_CHROME_CSS = `
.h5-field input,
.h5-field textarea,
.h5-field select,
.h5-choice input,
.h5-agree input,
.h5-form button,
.h5-submit button {
  pointer-events: none;
}
`.trim()

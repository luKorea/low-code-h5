export type RawTemplateContent = {
  html: string
  css: string
  bgColor?: string
}

/**
 * H5 注册业务组件商业级公共默认样式基座：
 * 100% 覆盖 display.ts / marketingExtras.ts / form.ts / button.ts 全部注册组件及其内部子选择器，
 * 确保任意行业模板在 GrapesJS 画布编辑态、实时预览台与独立导出的单文件 HTML 中均呈现高水准排版。
 */
export const H5_COMPONENT_BASE_CSS = `
* {
  box-sizing: border-box;
}
html {
  height: 100%;
  -webkit-text-size-adjust: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
body {
  margin: 0;
  min-height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", Roboto, sans-serif;
  color: #1D2129;
  background: #F4F5F8;
}
html::-webkit-scrollbar,
body::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.h5-page {
  width: 100%;
  min-height: 100%;
  padding-top: 44px;
  padding-bottom: calc(92px + max(16px, env(safe-area-inset-bottom, 0px)));
}
.h5-page > .h5-nav:first-child {
  margin-top: -44px;
}

/* 通用按钮与基础辅助区块 */
.h5-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  border: 0;
  user-select: none;
  transition: transform 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease;
}
.h5-btn:active {
  transform: scale(0.97);
}
.h5-divider {
  height: 1px;
  margin: 14px 12px;
  background: #E5E6EB;
}
.h5-spacer {
  width: 100%;
}
.h5-title {
  margin: 16px 12px 10px;
  font-size: 16px;
  font-weight: 800;
  color: #1D2129;
  letter-spacing: -0.01em;
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.35;
}
.h5-title::before {
  content: "";
  width: 3.5px;
  height: 15px;
  border-radius: 2px;
  background: currentColor;
  flex-shrink: 0;
}

/* 1. 顶部吸顶导航栏 (h5-nav) */
.h5-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  min-height: 94px;
  padding: 54px 8px 0;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #E5E6EB;
}
.h5-nav__item {
  flex: 1;
  text-align: center;
  padding: 10px 4px;
  color: #4E5969;
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
  line-height: 1.25;
  white-space: nowrap;
  transition: all 0.15s ease;
}
.h5-nav__item.is-active {
  color: #165DFF;
  font-weight: 700;
  box-shadow: inset 0 -2.5px 0 currentColor;
}

/* 2. 公告条 (h5-notice) */
.h5-notice {
  margin: 8px 12px;
  padding: 9px 12px;
  border-radius: 10px;
  background: #FFF7E8;
  color: #D25F00;
  border: 1px solid #FFE4BA;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  display: flex;
  align-items: center;
  gap: 8px;
}
.h5-notice__badge {
  padding: 2px 6px;
  border-radius: 4px;
  background: #FF7D00;
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 700;
  flex-shrink: 0;
}
.h5-notice__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 3. 实时战报跑马灯 (h5-marquee) */
.h5-marquee {
  margin: 8px 12px;
  padding: 8px 12px;
  border-radius: 999px;
  background: linear-gradient(90deg, #FFF7E8 0%, #FFECE8 100%);
  border: 1px solid #FFD8BF;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 8px;
}
.h5-marquee__tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #F53F3F;
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.4;
  flex-shrink: 0;
}
.h5-marquee__viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}
.h5-marquee__track {
  display: inline-block;
  font-size: 12px;
  color: #9A3412;
  font-weight: 500;
  will-change: transform;
}

/* 4. 活动主视觉头图 (h5-hero) 与横幅 (h5-banner) */
.h5-hero {
  margin: 10px 12px;
  padding: 26px 18px 24px;
  border-radius: 16px;
  background: linear-gradient(145deg, #165DFF 0%, #3B82F6 100%);
  background-size: cover;
  background-position: center;
  color: #FFFFFF;
  position: relative;
  overflow: hidden;
}
.h5-hero__badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  margin-bottom: 10px;
}
.h5-hero__title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.28;
  letter-spacing: -0.01em;
  color: #FFFFFF;
}
.h5-hero__desc {
  margin: 0 0 18px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.9);
}
.h5-hero__cta {
  padding: 10px 24px;
  border-radius: 999px;
  background: #FFFFFF;
  color: #165DFF;
  font-size: 13.5px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.h5-banner {
  margin: 10px 12px;
  padding: 18px 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, #165DFF 0%, #0E42D2 100%);
  background-size: cover;
  background-position: center;
  color: #FFFFFF;
}
.h5-banner__tag {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  opacity: 0.88;
  margin-bottom: 4px;
}
.h5-banner__title {
  font-size: 17px;
  font-weight: 800;
  margin-bottom: 4px;
}
.h5-banner__desc {
  font-size: 12px;
  opacity: 0.9;
}

/* 5. 全宽轮播图 (h5-carousel) */
.h5-carousel {
  width: 100%;
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
  background: #1D2129;
}
.h5-carousel::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}
.h5-carousel__slide {
  flex: 0 0 100%;
  width: 100%;
  height: 176px;
  scroll-snap-align: start;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  color: #FFFFFF;
  text-align: center;
  background-size: cover;
  background-position: center;
}
.h5-slide-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  opacity: 0.86;
  margin-bottom: 4px;
}
.h5-slide-title {
  font-size: 22px;
  font-weight: 800;
  margin-bottom: 4px;
}
.h5-slide-sub {
  font-size: 13px;
  opacity: 0.9;
}

/* 6. 快捷金刚区 (h5-action-grid) */
.h5-action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 12px;
  margin: 10px 0;
}
.h5-action-card,
.h5-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 8px;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  text-decoration: none;
  text-align: center;
  cursor: pointer;
}
.h5-action-card__icon,
.h5-grid-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  font-size: 18px;
  flex-shrink: 0;
}
.h5-action-card__title,
.h5-grid-text {
  font-size: 12.5px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.3;
}
.h5-action-card__desc {
  margin-top: 2px;
  font-size: 10.5px;
  color: #86909C;
  line-height: 1.3;
}

/* 7. 限时倒计时 (h5-countdown) */
.h5-countdown {
  margin: 10px 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1D2129 0%, #272E3B 100%);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1);
}
.h5-countdown__title {
  font-size: 12.5px;
  font-weight: 700;
  color: #FFF7E8;
  display: flex;
  align-items: center;
  gap: 4px;
}
.h5-countdown__digits {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  color: #C9CDD4;
}
.h5-countdown__num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 23px;
  height: 23px;
  padding: 0 5px;
  border-radius: 5px;
  background: #F53F3F;
  color: #FFFFFF;
  font-size: 12.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* 8. 营销优惠券 (h5-coupon) */
.h5-coupon {
  margin: 10px 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFF1F0 0%, #FFF7E8 100%);
  border: 1px dashed #F53F3F;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}
.h5-coupon__left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 66px;
  padding-right: 12px;
  border-right: 1px dashed rgba(0, 0, 0, 0.12);
  flex-shrink: 0;
}
.h5-coupon__amount {
  font-size: 23px;
  font-weight: 900;
  line-height: 1.05;
  color: #F53F3F;
}
.h5-coupon__limit {
  margin-top: 4px;
  font-size: 10.5px;
  font-weight: 500;
  color: #86909C;
}
.h5-coupon__center {
  flex: 1;
  min-width: 0;
}
.h5-coupon__name {
  font-size: 13.5px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.35;
}
.h5-coupon__desc {
  margin-top: 3px;
  font-size: 11px;
  color: #86909C;
  line-height: 1.4;
}
.h5-coupon__btn {
  height: 30px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: #F53F3F;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.h5-coupon__btn:active {
  transform: scale(0.96);
}
.h5-coupon__btn.is-received {
  background: #86909C !important;
  color: #FFFFFF !important;
  cursor: default;
}

/* 9. 数据三列 (h5-stats) */
.h5-stats {
  margin: 10px 12px;
  padding: 14px 10px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  display: flex;
  align-items: center;
  gap: 8px;
}
.h5-stat {
  flex: 1;
  text-align: center;
  padding: 2px 4px;
}
.h5-stat__value {
  font-size: 19px;
  font-weight: 800;
  line-height: 1.2;
  color: #165DFF;
  font-variant-numeric: tabular-nums;
}
.h5-stat__label {
  margin-top: 4px;
  font-size: 11.5px;
  color: #86909C;
  font-weight: 500;
}

/* 10. 单体商品卡 (h5-product) 与双列商品橱窗 (h5-product-grid + .h5-pgrid__*) */
.h5-products {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 12px;
}
.h5-product {
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
}
.h5-product__img {
  position: relative;
  height: 112px;
  background-size: cover;
  background-position: center;
}
.h5-product__body {
  padding: 10px;
}
.h5-product__title {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.4;
}
.h5-product__price {
  color: #F53F3F;
  font-size: 15.5px;
  font-weight: 800;
}
.h5-product__compare {
  margin-left: 5px;
  color: #86909C;
  font-size: 11px;
  text-decoration: line-through;
}

.h5-product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 4px 12px 8px;
}
.h5-pgrid__card {
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.04);
}
.h5-pgrid__img {
  position: relative;
  height: 122px;
  background-size: cover;
  background-position: center;
}
.h5-pgrid__badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2.5px 8px;
  border-radius: 5px;
  background: rgba(245, 63, 63, 0.94);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.35;
}
.h5-pgrid__body {
  padding: 10px 10px 12px;
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-between;
}
.h5-pgrid__title {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.42;
}
.h5-pgrid__prices {
  margin-top: 8px;
  display: flex;
  align-items: baseline;
  gap: 5px;
}
.h5-pgrid__price {
  color: #F53F3F;
  font-size: 16px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.h5-pgrid__compare {
  color: #86909C;
  font-size: 11px;
  text-decoration: line-through;
}

/* 11. 选项卡切换 (h5-tabs + .h5-tabs__*) */
.h5-tabs {
  margin: 10px 12px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
}
.h5-tabs__nav {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: #F2F3F5;
  border-bottom: 1px solid #E5E6EB;
  padding: 4px;
  gap: 4px;
}
.h5-tabs__btn {
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #4E5969;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.15s ease;
}
.h5-tabs__btn.is-active {
  background: #FFFFFF;
  color: #165DFF;
  font-weight: 700;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}
.h5-tabs__panels {
  padding: 14px;
}
.h5-tabs__panel {
  font-size: 12.5px;
  color: #4E5969;
  line-height: 1.7;
  white-space: pre-line;
}

/* 12. 流程时间轴 (h5-steps + .h5-steps__*) */
.h5-steps {
  margin: 10px 12px;
  padding: 16px 14px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
}
.h5-steps__item {
  display: flex;
  gap: 12px;
  padding-bottom: 16px;
  position: relative;
}
.h5-steps__item:last-child {
  padding-bottom: 0;
}
.h5-steps__item:not(:last-child)::after {
  content: "";
  position: absolute;
  left: 13px;
  top: 28px;
  bottom: 2px;
  width: 1.5px;
  background: #E5E6EB;
}
.h5-steps__num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #E8F3FF;
  color: #165DFF;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}
.h5-steps__body {
  flex: 1;
  min-width: 0;
  padding-top: 2px;
}
.h5-steps__title {
  font-size: 13.5px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.35;
}
.h5-steps__desc {
  margin-top: 3px;
  font-size: 12px;
  color: #86909C;
  line-height: 1.5;
}

/* 13. 私域吸粉活码卡 (h5-qrcode-card + .h5-qrcode__*) */
.h5-qrcode-card {
  margin: 10px 12px;
  padding: 14px;
  background: linear-gradient(135deg, #F0F7FF 0%, #FFFFFF 100%);
  border: 1px solid #BFDBFE;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 10px rgba(22, 93, 255, 0.05);
}
.h5-qrcode__img {
  width: 76px;
  height: 76px;
  border-radius: 8px;
  background-color: #FFFFFF;
  background-size: cover;
  background-position: center;
  border: 1px solid #DBEAFE;
  flex-shrink: 0;
}
.h5-qrcode__body {
  flex: 1;
  min-width: 0;
}
.h5-qrcode__title {
  font-size: 14px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.35;
}
.h5-qrcode__desc {
  margin-top: 4px;
  font-size: 11.5px;
  color: #4E5969;
  line-height: 1.45;
}
.h5-qrcode__btn {
  display: inline-block;
  margin-top: 8px;
  padding: 5px 13px;
  border-radius: 999px;
  background: #165DFF;
  color: #FFFFFF;
  font-size: 11.5px;
  font-weight: 600;
  text-decoration: none;
}

/* 14. 图文条目 (h5-list-item) 与图文混排 (h5-media) */
.h5-list-item {
  margin: 8px 12px;
  padding: 12px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  display: flex;
  align-items: center;
  gap: 12px;
}
.h5-list__thumb {
  width: 54px;
  height: 54px;
  border-radius: 8px;
  flex-shrink: 0;
  background-size: cover;
  background-position: center;
}
.h5-list__content {
  flex: 1;
  min-width: 0;
}
.h5-list__title {
  font-size: 14px;
  font-weight: 700;
  color: #1D2129;
}
.h5-list__desc {
  margin-top: 4px;
  font-size: 12px;
  color: #86909C;
  line-height: 1.45;
}

.h5-media {
  margin: 10px 12px;
  padding: 13px 12px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  display: flex;
  align-items: center;
  gap: 12px;
}
.h5-media__img {
  width: 92px;
  height: 92px;
  border-radius: 10px;
  flex-shrink: 0;
  background-size: cover;
  background-position: center;
}
.h5-media__content {
  flex: 1;
  min-width: 0;
}
.h5-media__title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1D2129;
  line-height: 1.35;
}
.h5-media__desc {
  margin-top: 4px;
  font-size: 12px;
  color: #4E5969;
  line-height: 1.5;
}
.h5-media__btn {
  display: inline-block;
  margin-top: 8px;
  padding: 5px 13px;
  border-radius: 999px;
  background: #165DFF;
  color: #FFFFFF;
  font-size: 11.5px;
  font-weight: 600;
  text-decoration: none;
}

/* 15. 折叠规则问答 (h5-collapse) */
.h5-collapse {
  margin: 10px 12px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
}
.h5-collapse__head {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #F7F8FA;
  cursor: pointer;
  user-select: none;
}
.h5-collapse__title {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
}
.h5-collapse__arrow {
  font-size: 11.5px;
  color: #86909C;
  transition: transform 0.2s ease;
}
.h5-collapse__body {
  padding: 12px 14px;
  font-size: 12px;
  color: #4E5969;
  line-height: 1.75;
  white-space: pre-line;
  border-top: 1px solid #E5E6EB;
  background: #FFFFFF;
}

/* 16. 表单体系 (h5-form, h5-field, h5-radio, h5-checkbox, h5-agree, h5-submit) */
.h5-form,
.arco-form {
  margin: 12px;
  padding: 16px 14px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 14px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
}
.h5-form__header {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #F2F3F5;
}
.h5-form__title {
  font-size: 16px;
  font-weight: 800;
  color: #1D2129;
}
.h5-form__subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: #86909C;
  line-height: 1.45;
}

.h5-field,
.arco-form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 0 12px;
  padding: 0;
  width: 100%;
}
.h5-field__label,
.arco-form-item-label {
  display: flex;
  align-items: center;
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  line-height: 20px;
}
.h5-field.is-required .h5-field__label::before,
.h5-field[data-required="true"] .h5-field__label::before,
.h5-field:has(.h5-field__control[required]) .h5-field__label::before,
.arco-form-item.is-required .arco-form-item-label::before,
.h5-agree.is-required .h5-choice__text::before,
.h5-agree[data-required="true"] .h5-choice__text::before,
.h5-agree:has(.h5-field__control[required]) .h5-choice__text::before {
  content: "*";
  color: #F53F3F;
  font-weight: 700;
  margin-right: 4px;
  line-height: 1;
}

.arco-input-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  background: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
  transition: all 0.15s ease;
}
.arco-input-wrapper:focus-within {
  background: #FFFFFF;
  border-color: #165DFF;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.14);
}
.arco-input,
.h5-field input.h5-field__control:not([type="checkbox"]):not([type="radio"]) {
  width: 100%;
  height: 38px;
  padding: 8px 12px;
  font-size: 13.5px;
  color: #1D2129;
  background: transparent;
  border: 0;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
}
.h5-field > input.h5-field__control:not([type="checkbox"]):not([type="radio"]) {
  background: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
}
.arco-input::placeholder,
.h5-field input.h5-field__control::placeholder {
  color: #86909C;
}

.arco-select-wrapper {
  position: relative;
  display: flex;
  width: 100%;
}
.arco-select,
.h5-field select.h5-field__control {
  width: 100%;
  height: 38px;
  padding: 8px 32px 8px 12px;
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
  font-size: 13.5px;
  color: #1D2129;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 48 48' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M39.6 17.4L24 33 8.4 17.4' stroke='%2386909C' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 12px 12px;
}

.arco-textarea,
.h5-field textarea.h5-field__control {
  width: 100%;
  min-height: 80px;
  padding: 8px 12px;
  background: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
  font-size: 13.5px;
  color: #1D2129;
  outline: none;
  resize: vertical;
}

.h5-choice__list,
.arco-radio-group,
.arco-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 2px 0;
}
.h5-choice.is-inline .h5-choice__list,
.h5-choice.is-inline .arco-radio-group,
.h5-choice.is-inline .arco-checkbox-group {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px 14px;
}
.arco-radio,
.arco-checkbox,
.h5-choice__item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: #1D2129;
  line-height: 22px;
  cursor: pointer;
  user-select: none;
  position: relative;
}
.arco-radio-original,
.arco-checkbox-original {
  opacity: 0;
  position: absolute;
  width: 0;
  height: 0;
  margin: 0;
  pointer-events: none;
}
.arco-radio-mask {
  width: 16px;
  height: 16px;
  min-width: 16px;
  border: 1.5px solid #C9CDD4;
  border-radius: 50%;
  background: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s ease;
}
.arco-radio-original:checked + .arco-radio-mask {
  border-color: #165DFF;
}
.arco-radio-original:checked + .arco-radio-mask::after {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #165DFF;
  display: block;
}
.arco-checkbox-mask {
  width: 16px;
  height: 16px;
  min-width: 16px;
  border: 1.5px solid #C9CDD4;
  border-radius: 4px;
  background: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s ease;
}
.arco-checkbox-mask-icon {
  width: 10px;
  height: 10px;
  color: #FFFFFF;
  opacity: 0;
  transform: scale(0.6);
  transition: all 0.15s ease;
}
.arco-checkbox-original:checked + .arco-checkbox-mask {
  background: #165DFF;
  border-color: #165DFF;
}
.arco-checkbox-original:checked + .arco-checkbox-mask .arco-checkbox-mask-icon {
  opacity: 1;
  transform: scale(1);
}
.arco-radio-text,
.arco-checkbox-text,
.h5-choice__text {
  font-size: 13.5px;
  color: #1D2129;
  line-height: 21px;
}

.h5-agree {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  margin: 2px 0 12px;
  width: 100%;
  cursor: pointer;
}
.h5-agree .arco-checkbox-mask {
  margin-top: 2px;
}
.h5-agree .h5-choice__text {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  color: #4E5969;
  line-height: 1.55;
}

.h5-field__error,
.arco-form-message-error {
  display: none;
  font-size: 12px;
  color: #F53F3F;
  line-height: 1.4;
  margin-top: 2px;
}

.h5-submit {
  padding-top: 4px;
}
.arco-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  border: 0;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.h5-submit__btn {
  display: block;
  width: 100%;
  height: 44px;
  border: 0;
  border-radius: 10px;
  background: #165DFF;
  color: #FFFFFF;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
.h5-submit__btn:active {
  transform: scale(0.98);
}
.h5-form__done {
  display: none;
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: #E8FFEA;
  border: 1px solid #AFF0B5;
  color: #00B42A;
  font-size: 12.5px;
  font-weight: 600;
  text-align: center;
}

/* 17. 吸底悬浮转化栏 (h5-fixed-bottom) */
.h5-fixed-bottom {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  z-index: 999;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px calc(10px + max(20px, env(safe-area-inset-bottom, 0px)));
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid #E5E6EB;
  box-shadow: 0 -3px 14px rgba(15, 23, 42, 0.08);
}
.h5-fixed-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #4E5969;
  font-size: 11px;
  text-align: center;
  flex-shrink: 0;
}
.h5-fixed-act-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  user-select: none;
}
.h5-fixed-act-icon {
  font-size: 16px;
  line-height: 1.1;
}
.h5-fixed-act-label {
  font-size: 11px;
  color: #64748B;
  font-weight: 500;
}
.h5-fixed-btn {
  flex: 1;
  height: 40px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #165DFF 0%, #0E42D2 100%);
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(22, 93, 255, 0.24);
}
.h5-fixed-btn:active {
  transform: scale(0.98);
}

.h5-video {
  margin: 10px 12px;
  border-radius: 14px;
  position: relative;
  background: #1D2129;
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.h5-video__ph {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  color: #C9CDD4;
  font-size: 12px;
  cursor: pointer;
}
.h5-video__player {
  display: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #000000;
  object-fit: cover;
}

.h5-footer {
  text-align: center;
  color: #94A3B8;
  font-size: 11.5px;
  padding: 16px 12px 20px;
  margin: 0;
}
`.trim()

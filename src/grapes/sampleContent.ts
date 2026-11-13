/**
 * 2026 圣诞暖冬心愿季 - 全组件移动端 H5 示例页模板
 * 100% 对齐字节跳动 Arco Design 移动端表单规范与现代轻奢设计。
 */
export const SAMPLE_HTML = `
<section class="h5-page">
  <!-- 顶部吸顶导航栏 (h5-nav) -->
  <nav class="h5-nav">
    <a class="h5-nav__item is-active" href="#home">圣诞主场</a>
    <a class="h5-nav__item" href="#gifts">限定礼盒</a>
    <a class="h5-nav__item" href="#wishes">心愿工坊</a>
    <a class="h5-nav__item" href="#events">暖冬预告</a>
  </nav>

  <!-- 圣诞限定福利公告条 (h5-notice) -->
  <div class="h5-notice">
    <span class="h5-notice__badge">特惠</span>
    <span class="h5-notice__text">全场满 300 减 60，前 500 名完成心愿投递赠送圣诞手工曲奇！</span>
  </div>

  <!-- 圣诞倒计时限时特惠 (h5-countdown) -->
  <div class="h5-countdown">
    <div class="h5-countdown__title">⚡ 距暖冬心愿专场截止仅剩</div>
    <div class="h5-countdown__digits">
      <span class="h5-countdown__num h5-cd__d">02</span>
      <span>天</span>
      <span class="h5-countdown__num h5-cd__h">18</span>
      <span>时</span>
      <span class="h5-countdown__num h5-cd__m">45</span>
      <span>分</span>
      <span class="h5-countdown__num h5-cd__s">32</span>
      <span>秒</span>
    </div>
  </div>

  <!-- 圣诞全宽自动轮播图 (h5-carousel) -->
  <div class="h5-carousel" data-slide-images='["","",""]'>
    <div class="h5-carousel__slide" style="background: radial-gradient(circle at 80% 20%, rgba(255,230,180,0.2) 0%, transparent 40%), linear-gradient(135deg, #A81313 0%, #D42323 100%);">
      <div class="h5-slide-content">
        <div class="h5-slide-tag">WINTER FESTIVAL 2026</div>
        <div class="h5-slide-title">圣诞暖冬奇妙夜</div>
        <div class="h5-slide-sub">雪落成诗 · 与爱相遇</div>
      </div>
    </div>
    <div class="h5-carousel__slide" style="background: radial-gradient(circle at 20% 30%, rgba(186,231,255,0.2) 0%, transparent 40%), linear-gradient(135deg, #0D4726 0%, #1D5F3B 100%);">
      <div class="h5-slide-content">
        <div class="h5-slide-tag">HOLIDAY GIFT BOX</div>
        <div class="h5-slide-title">圣诞心愿速递计划</div>
        <div class="h5-slide-sub">全城甄选 · 准时送达</div>
      </div>
    </div>
    <div class="h5-carousel__slide" style="background: radial-gradient(circle at 50% 20%, rgba(255,215,140,0.2) 0%, transparent 40%), linear-gradient(135deg, #6E0C13 0%, #9E1030 100%);">
      <div class="h5-slide-content">
        <div class="h5-slide-tag">SPECIAL MARKET</div>
        <div class="h5-slide-title">飘雪冬日市集特惠</div>
        <div class="h5-slide-sub">限定热红酒香氛礼包</div>
      </div>
    </div>
  </div>

  <!-- 圣诞活动头图 (h5-hero) -->
  <section class="h5-hero" data-img-target="bg">
    <div class="h5-hero__badge">2026 暖冬嘉年华</div>
    <h1 class="h5-hero__title">圣诞暖冬心愿季</h1>
    <p class="h5-hero__desc">飘雪冬日，与美好如约而至。心愿盲盒、热红酒香氛与限定心愿速递盛大开启，寄送一份温情暖意。</p>
    <a class="h5-btn h5-hero__cta" href="#christmas-form" data-h5-action="scroll" data-scroll-target="#christmas-form">立即投递心愿</a>
  </section>

  <!-- 圣诞专属立减神券 (h5-coupon) -->
  <div class="h5-coupon">
    <div class="h5-coupon__left">
      <div class="h5-coupon__amount">¥50</div>
      <div class="h5-coupon__limit">满 299 可用</div>
    </div>
    <div class="h5-coupon__center">
      <div class="h5-coupon__name">圣诞限定专享立减券</div>
      <div class="h5-coupon__desc">全场暖冬好礼通用 · 数量有限领完即止</div>
    </div>
    <button class="h5-coupon__btn arco-btn arco-btn-primary" type="button">立即领取</button>
  </div>

  <!-- 暖冬心愿数据三列 (h5-stats) -->
  <div class="h5-stats">
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #C41818;">99.8k</div>
      <div class="h5-stat__label">圣诞心愿送达</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #D4A359;">18.5k</div>
      <div class="h5-stat__label">惊喜礼盒寄出</div>
    </div>
    <div class="h5-stat">
      <div class="h5-stat__value" style="color: #1D5F3B;">99.9%</div>
      <div class="h5-stat__label">服务好评率</div>
    </div>
  </div>

  <!-- 交互动作快捷金刚区 (h5-button 全动作展示：弹窗、复制口令、一键拨号、锚点定位) -->
  <div class="h5-action-grid">
    <a class="h5-btn h5-action-card" data-h5-action="modal" data-modal-title="2026 圣诞专属 50 元礼遇券" data-modal-content="恭喜获得圣诞暖冬 50 元礼券！全场实付满 199 元即可全额抵扣，有效期至 12 月 26 日 24:00。">
      <div class="h5-action-card__icon">
        <svg width="22" height="22" viewBox="0 0 48 48" fill="none"><path d="M4 14h40v26a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V14z" fill="#FFF1F0" stroke="#C41818" stroke-width="4"/><path d="M24 14v28M4 24h40" stroke="#C41818" stroke-width="4"/><path d="M16 14s-2-8 8-8 8 8 8 8" stroke="#C41818" stroke-width="4" stroke-linecap="round"/></svg>
      </div>
      <span class="h5-action-card__title">领 50 元礼券</span>
      <span class="h5-action-card__desc">点击弹窗领取</span>
    </a>
    <a class="h5-btn h5-action-card" data-h5-action="copy" data-copy-text="XMAS-2026-VIPGIFT" data-copy-toast="已成功复制圣诞心愿专属兑换口令：XMAS-2026-VIPGIFT！">
      <div class="h5-action-card__icon">
        <svg width="22" height="22" viewBox="0 0 48 48" fill="none"><path d="M13 12.432v-4.62A2.813 2.813 0 0 1 15.813 5h24.374A2.813 2.813 0 0 1 43 7.813v24.374A2.813 2.813 0 0 1 40.187 35h-4.945" stroke="#1D5F3B" stroke-width="4"/><rect x="5" y="13" width="30" height="30" rx="3" fill="#E8FFEA" stroke="#1D5F3B" stroke-width="4"/></svg>
      </div>
      <span class="h5-action-card__title">复制心愿口令</span>
      <span class="h5-action-card__desc">写入剪贴板</span>
    </a>
    <a class="h5-btn h5-action-card" data-h5-action="tel" data-tel-number="400-888-2026" href="tel:400-888-2026">
      <div class="h5-action-card__icon">
        <svg width="22" height="22" viewBox="0 0 48 48" fill="none"><path d="M13.257 6.42a2 2 0 0 1 2.453-.333l6.577 3.946a2 2 0 0 1 .806 2.476l-2.096 4.891a22.25 22.25 0 0 0 9.658 9.658l4.891-2.096a2 2 0 0 1 2.476.806l3.946 6.577a2 2 0 0 1-.333 2.453l-4.52 4.068a4 4 0 0 1-4.225.816C23.01 34.694 13.306 24.99 8.32 15.118a4 4 0 0 1 .816-4.225l4.12-4.473z" fill="#FFF7E8" stroke="#D4A359" stroke-width="4"/></svg>
      </div>
      <span class="h5-action-card__title">圣诞咨询热线</span>
      <span class="h5-action-card__desc">一键调起拨号</span>
    </a>
    <a class="h5-btn h5-action-card" data-h5-action="scroll" data-scroll-target="#christmas-form">
      <div class="h5-action-card__icon">
        <svg width="22" height="22" viewBox="0 0 48 48" fill="none"><path d="M24 4v36M12 28l12 12 12-12" stroke="#165DFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <span class="h5-action-card__title">直达心愿表单</span>
      <span class="h5-action-card__desc">平滑滚动定位</span>
    </a>
  </div>

  <!-- 分割线 (h5-divider) -->
  <div class="h5-divider"></div>

  <!-- 标题文本 (h5-title) -->
  <div class="h5-title" id="gifts">限定好礼 · 甄选推荐</div>

  <!-- 圣诞限定商品卡网格 (h5-product) -->
  <div class="h5-products">
    <div class="h5-product">
      <div class="h5-product__img" data-img-target="bg" style="background: linear-gradient(135deg, #FFA39E 0%, #C41818 100%);">
        <span class="h5-product-tag">圣诞限定</span>
      </div>
      <div class="h5-product__body">
        <div class="h5-product__title">暖冬热红酒与肉桂香氛礼盒</div>
        <div class="h5-product__price-wrap">
          <span class="h5-product__price">¥168</span>
          <span class="h5-product__compare">¥298</span>
        </div>
      </div>
    </div>
    <div class="h5-product">
      <div class="h5-product__img" data-img-target="bg" style="background: linear-gradient(135deg, #FFE7BA 0%, #D48806 100%);">
        <span class="h5-product-tag">热卖爆款</span>
      </div>
      <div class="h5-product__body">
        <div class="h5-product__title">手工限定姜饼人曲奇烘焙盒</div>
        <div class="h5-product__price-wrap">
          <span class="h5-product__price">¥88</span>
          <span class="h5-product__compare">¥158</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 圣诞活动横幅 (h5-banner) -->
  <div class="h5-banner" data-img-target="bg">
    <div class="h5-banner__tag">HOLIDAY SPECIAL</div>
    <div class="h5-banner__title">全场心愿好礼 满 300 减 60</div>
    <div class="h5-banner__desc">加送圣诞限定烫金礼袋与驯鹿手写祝福贺卡</div>
  </div>

  <!-- 标题文本 (h5-title) -->
  <div class="h5-title" id="events">暖冬预告 · 精彩活动</div>

  <!-- 圣诞图文条目列表 (h5-list-item) -->
  <div class="h5-list">
    <div class="h5-list-item">
      <div class="h5-list__thumb" data-img-target="bg" style="background: linear-gradient(135deg, #D9F7BE 0%, #389E0D 100%);"></div>
      <div class="h5-list__content">
        <div class="h5-list__title">平安夜烛光室内弦乐音乐会</div>
        <div class="h5-list__desc">12月24日 19:30 · 飘雪中庭，免费赠送热可可与手作贺卡</div>
      </div>
    </div>
    <div class="h5-list-item">
      <div class="h5-list__thumb" data-img-target="bg" style="background: linear-gradient(135deg, #FFE4BA 0%, #FA541C 100%);"></div>
      <div class="h5-list__content">
        <div class="h5-list__title">圣诞老人巡游与点灯首秀</div>
        <div class="h5-list__desc">12月25日 全天 · 梦幻花车巡游，全场随机派发心愿盲盒</div>
      </div>
    </div>
  </div>

  <!-- 图文混排组件 (h5-media) -->
  <div class="h5-media">
    <div class="h5-media__img" data-img-target="bg" style="background: linear-gradient(135deg, #FFD8BF 0%, #D4380D 100%);"></div>
    <div class="h5-media__content">
      <div class="h5-media__title">圣诞限定心愿盲盒计划</div>
      <div class="h5-media__desc">每份盲盒均内含圣诞专属纪念勋章与心愿签，更有机会抽取双人温泉度假券。</div>
      <a class="h5-media__btn" href="#christmas-form" data-h5-action="scroll" data-scroll-target="#christmas-form">查看盲盒攻略</a>
    </div>
  </div>

  <!-- 视频组件 (h5-video) -->
  <div class="h5-video" data-video-src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4">
    <div class="h5-video__ph">
      <span class="h5-video__play-icon">▶</span>
      <span class="h5-video__label">暖冬微电影《冬日的相遇》· 点击播放</span>
    </div>
    <video class="h5-video__player" controls="controls" style="display:none; position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"></video>
  </div>

  <!-- 基础组件：栅格多列 (column3) 圣诞专属权益 -->
  <div class="h5-benefits-row">
    <div class="h5-benefit-col">
      <div class="h5-benefit-title">极速必达</div>
      <div class="h5-benefit-desc">平安夜当晚送达</div>
    </div>
    <div class="h5-benefit-col">
      <div class="h5-benefit-title">精美包装</div>
      <div class="h5-benefit-desc">配圣诞丝带与铃铛</div>
    </div>
    <div class="h5-benefit-col">
      <div class="h5-benefit-title">手写祝福</div>
      <div class="h5-benefit-desc">定制手写烫金卡片</div>
    </div>
  </div>

  <!-- 基础链接 (link) -->
  <div class="h5-review-link-wrap">
    <a class="h5-link" href="#christmas-form" data-h5-action="scroll" data-scroll-target="#christmas-form">
      了解更多 2026 暖冬盛典现场安排与打卡地图 &gt;
    </a>
  </div>

  <!-- 间距组件 (h5-spacer) -->
  <div class="h5-spacer" style="height: 12px;"></div>

  <!-- 核心表单组件系统 (h5-form) - 100% 对齐字节跳动 Arco Design 移动端规范 -->
  <form class="h5-form arco-form is-horizontal" id="christmas-form" action="#" method="post">
    <div class="h5-form__header">
      <div class="h5-form__title">圣诞心愿投递与好礼预约</div>
      <div class="h5-form__subtitle">请填写心愿与收件信息，我们将按期为您派送暖冬心愿礼盒</div>
    </div>

    <!-- 搜索框 (h5-search) -->
    <div class="h5-field arco-form-item" data-field="search">
      <div class="arco-input-wrapper arco-input-search">
        <input class="arco-input h5-field__control" type="search" name="q" placeholder="搜索你心仪的圣诞限定好物..." />
      </div>
    </div>

    <!-- 单行输入 (h5-field 姓名，必填) -->
    <div class="h5-field arco-form-item is-required" data-field="text" data-required="true" data-error-msg="请填写心愿收件人姓名或昵称">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">收件人</label>
      </div>
      <div class="arco-form-item-wrapper-col">
        <div class="arco-input-wrapper">
          <input class="arco-input h5-field__control" type="text" name="name" required placeholder="请输入姓名或昵称" />
        </div>
        <div class="h5-field__error arco-form-message arco-form-message-error">请填写心愿收件人姓名或昵称</div>
      </div>
    </div>

    <!-- 手机号 (h5-field-tel 手机号，必填) -->
    <div class="h5-field arco-form-item is-required" data-field="tel" data-required="true" data-error-msg="请填写有效的接收手机号">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">手机号码</label>
      </div>
      <div class="arco-form-item-wrapper-col">
        <div class="arco-input-wrapper">
          <input class="arco-input h5-field__control" type="tel" name="mobile" required placeholder="请输入 11 位手机号码" />
        </div>
        <div class="h5-field__error arco-form-message arco-form-message-error">请填写有效的接收手机号</div>
      </div>
    </div>

    <!-- 下拉选择 (h5-select，必填) -->
    <div class="h5-field arco-form-item is-required" data-field="select" data-required="true" data-error-msg="请选择心愿期望派送时间">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">送达时间</label>
      </div>
      <div class="arco-form-item-wrapper-col">
        <div class="arco-select-wrapper">
          <select class="arco-select h5-field__control" name="delivery_time" required>
            <option value="12月24日 平安夜当晚速递">12月24日 平安夜当晚速递</option>
            <option value="12月25日 圣诞节早晨唤醒">12月25日 圣诞节早晨唤醒</option>
            <option value="12月31日 跨年之夜惊喜投递">12月31日 跨年之夜惊喜投递</option>
          </select>
        </div>
        <div class="h5-field__error arco-form-message arco-form-message-error">请选择心愿期望派送时间</div>
      </div>
    </div>

    <!-- 单选 (h5-radio) -->
    <div class="h5-field h5-choice arco-form-item is-required" data-field="radio" data-required="true" data-error-msg="请选择心仪的心愿礼物品类">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">心愿好礼</label>
      </div>
      <div class="h5-choice__list arco-radio-group">
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control" type="radio" name="gift_type" value="暖冬热红酒香薰" checked />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">暖冬热红酒香薰礼盒</span>
        </label>
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control" type="radio" name="gift_type" value="手工姜饼人曲奇套装" />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">手工姜饼人曲奇套装</span>
        </label>
        <label class="arco-radio h5-choice__item">
          <input class="arco-radio-original h5-field__control" type="radio" name="gift_type" value="圣诞羊绒暖冬围巾" />
          <span class="arco-radio-mask"></span>
          <span class="arco-radio-text h5-choice__text">圣诞羊绒暖冬围巾</span>
        </label>
      </div>
      <div class="h5-field__error arco-form-message arco-form-message-error">请选择心仪的心愿礼物品类</div>
    </div>

    <!-- 多选 (h5-checkbox) -->
    <div class="h5-field h5-choice arco-form-item" data-field="checkbox">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">包装配件</label>
      </div>
      <div class="h5-choice__list arco-checkbox-group">
        <label class="arco-checkbox h5-choice__item">
          <input class="arco-checkbox-original h5-field__control" type="checkbox" name="custom_pack" value="手写烫金祝福贺卡" checked />
          <span class="arco-checkbox-mask">
            <svg class="arco-checkbox-mask-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z"/></svg>
          </span>
          <span class="arco-checkbox-text h5-choice__text">附带圣诞手写烫金祝福贺卡</span>
        </label>
        <label class="arco-checkbox h5-choice__item">
          <input class="arco-checkbox-original h5-field__control" type="checkbox" name="custom_pack" value="圣诞红丝带与小铃铛" checked />
          <span class="arco-checkbox-mask">
            <svg class="arco-checkbox-mask-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z"/></svg>
          </span>
          <span class="arco-checkbox-text h5-choice__text">精美圣诞红丝带与金色小铃铛</span>
        </label>
        <label class="arco-checkbox h5-choice__item">
          <input class="arco-checkbox-original h5-field__control" type="checkbox" name="custom_pack" value="完全保密惊喜发货" />
          <span class="arco-checkbox-mask">
            <svg class="arco-checkbox-mask-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z"/></svg>
          </span>
          <span class="arco-checkbox-text h5-choice__text">完全保密惊喜发货（隐藏寄件人）</span>
        </label>
      </div>
    </div>

    <!-- 多行文本输入 (h5-textarea) -->
    <div class="h5-field arco-form-item" data-field="textarea">
      <div class="arco-form-item-label-col">
        <label class="arco-form-item-label h5-field__label">祝福寄语</label>
      </div>
      <div class="arco-form-item-wrapper-col">
        <div class="arco-textarea-wrapper">
          <textarea class="arco-textarea h5-field__control" name="wish_message" rows="3" placeholder="写下你对 TA 或对新一年的美好祝福吧..."></textarea>
        </div>
      </div>
    </div>

    <!-- 协议勾选 (h5-agree 必填) -->
    <div class="h5-field arco-form-item is-required" data-field="agree" data-required="true" data-error-msg="请先阅读并勾选活动协议">
      <label class="arco-checkbox h5-agree">
        <input class="arco-checkbox-original h5-field__control" type="checkbox" name="agree" required />
        <span class="arco-checkbox-mask">
          <svg class="arco-checkbox-mask-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z"/></svg>
        </span>
        <span class="arco-checkbox-text h5-choice__text">我已阅读并同意《2026 圣诞心愿投递与隐私安全须知》</span>
      </label>
      <div class="h5-field__error arco-form-message arco-form-message-error">请先阅读并勾选活动协议</div>
    </div>

    <!-- 提交按钮 (h5-submit) -->
    <div class="h5-submit">
      <button class="arco-btn arco-btn-primary arco-btn-size-large h5-submit__btn" type="submit">🎁 立即投递圣诞心愿</button>
    </div>

    <!-- 提交完成提示 -->
    <p class="h5-form__done">圣诞心愿投递成功！我们会尽快为您安排暖心派送。</p>
  </form>

  <!-- 活动规则与常见疑问解答 (h5-collapse) -->
  <div class="h5-collapse">
    <div class="h5-collapse__head">
      <div class="h5-collapse__title">📌 2026 圣诞心愿投递规则与常见答疑</div>
      <span class="h5-collapse__arrow">▼</span>
    </div>
    <div class="h5-collapse__body">
      1. 心愿礼盒由圣诞速递专员按您预约的日期在当日准时送达；<br/>
      2. 优惠券领取后在 2026 年 12 月 31 日前均有效，每单限抵扣一张；<br/>
      3. 完全保密寄件模式将对收件人隐去寄件人真实姓名与联系电话；<br/>
      4. 如需临时修改送达时间，请随时点击下方悬浮栏咨询在线客服。
    </div>
  </div>

  <!-- 页脚 (h5-footer) -->
  <p class="h5-footer">© 2026 Winter Festival · LowCode H5</p>

  <!-- 移动端吸底悬浮快捷转化栏 (h5-fixed-bottom) -->
  <div class="h5-fixed-bottom">
    <div class="h5-fixed-actions">
      <div class="h5-fixed-act-item" data-h5-action="tel" data-tel="400-888-2026">
        <span class="h5-fixed-act-icon">💬</span>
        <span class="h5-fixed-act-label">客服</span>
      </div>
      <div class="h5-fixed-act-item" data-h5-action="modal" data-modal-title="收藏成功" data-modal-content="已为您收藏「2026 圣诞暖冬心愿季」专属活动页！">
        <span class="h5-fixed-act-icon">⭐</span>
        <span class="h5-fixed-act-label">收藏</span>
      </div>
    </div>
    <button class="h5-fixed-btn arco-btn arco-btn-primary" type="button" data-h5-action="scroll" data-scroll-target="#christmas-form">🎁 立即投递圣诞心愿</button>
  </div>
</section>
`.trim()

/**
 * 2026 圣诞暖冬心愿季主题样式表 (SAMPLE_CSS)
 * 采用轻奢雪白底色、典雅圣诞深红（#C41818）与字节跳动 Arco Design 表单组件规范。
 */
export const SAMPLE_CSS = `
* { box-sizing: border-box; }
html {
  height: 100%;
  overflow: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
body {
  margin: 0;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", Roboto, sans-serif;
  background: #F4F5F8;
  color: #1D2129;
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
  background: #F4F5F8;
  padding-top: 44px;
  padding-bottom: calc(96px + max(16px, env(safe-area-inset-bottom, 0px))) !important; /* 留出吸底悬浮栏 + 安全区空间，防遮挡 */
}
.h5-page > .h5-nav:first-child {
  margin-top: -44px;
}

/* 顶部吸顶导航栏 */
.h5-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  min-height: 94px;
  padding: 54px 8px 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #E5E6EB;
}
.h5-nav__item {
  flex: 1;
  text-align: center;
  padding: 10px 4px;
  color: #4E5969;
  font-size: 14px;
  text-decoration: none;
  line-height: 1.2;
  font-weight: 500;
  transition: all 0.15s ease;
}
.h5-nav__item.is-active {
  color: #C41818;
  font-weight: 700;
  box-shadow: inset 0 -2.5px 0 #C41818;
}

/* 圣诞公告条 */
.h5-notice {
  padding: 9px 14px;
  background: #FFF1F0;
  color: #CF1322;
  font-size: 13px;
  border-bottom: 1px solid #FFCCC7;
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.4;
}
.h5-notice__badge {
  background: #C41818;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}
.h5-notice__text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 圣诞倒计时 */
.h5-countdown {
  margin: 10px 12px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #1D2129 0%, #2A1F1F 100%);
  border-radius: 12px;
  border: 1px solid rgba(212, 163, 89, 0.25);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #FFFFFF;
}
.h5-countdown__title {
  font-size: 13px;
  font-weight: 700;
  color: #FFE8B8;
  display: flex;
  align-items: center;
  gap: 4px;
}
.h5-countdown__digits {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #C9CDD4;
}
.h5-countdown__num {
  background: #C41818;
  color: #FFFFFF;
  padding: 3px 6px;
  border-radius: 4px;
  font-weight: 800;
  font-size: 13px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* 轮播图 */
.h5-carousel {
  width: 100%;
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  margin: 0;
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
  scroll-snap-align: start;
  height: 176px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  text-align: center;
  padding: 0 20px;
}
.h5-slide-tag {
  font-size: 11px;
  letter-spacing: 1.5px;
  font-weight: 700;
  opacity: 0.85;
  margin-bottom: 4px;
}
.h5-slide-title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}
.h5-slide-sub {
  font-size: 13px;
  opacity: 0.9;
}

/* 圣诞活动头图 */
.h5-hero {
  margin: 10px 12px;
  padding: 24px 18px;
  border-radius: 14px;
  background: linear-gradient(135deg, #A81313 0%, #C41818 55%, #8E131C 100%);
  color: #fff;
  text-align: center;
  box-shadow: 0 4px 16px rgba(196, 24, 24, 0.16);
}
.h5-hero__badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}
.h5-hero__title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: #FFFFFF;
}
.h5-hero__desc {
  margin: 0 auto 18px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.88);
  max-width: 300px;
}
.h5-btn {
  display: inline-block;
  text-decoration: none;
  cursor: pointer;
}
.h5-hero__cta {
  background: #FFFFFF;
  color: #C41818;
  padding: 10px 24px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.15s ease;
}
.h5-hero__cta:active {
  transform: scale(0.97);
}

/* 圣诞优惠券 */
.h5-coupon {
  margin: 10px 12px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #FFF1F0 0%, #FFF7E8 100%);
  border: 1px dashed #FF7875;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(245, 63, 63, 0.05);
}
.h5-coupon__left {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  min-width: 64px;
}
.h5-coupon__amount {
  font-size: 24px;
  font-weight: 800;
  color: #C41818;
  line-height: 1;
}
.h5-coupon__limit {
  font-size: 11px;
  color: #86909C;
  margin-top: 4px;
  font-weight: 500;
}
.h5-coupon__center {
  flex: 1;
  min-width: 0;
  border-left: 1px dashed #FFCCC7;
  padding-left: 12px;
}
.h5-coupon__name {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
}
.h5-coupon__desc {
  font-size: 11px;
  color: #86909C;
  margin-top: 3px;
  line-height: 1.4;
}
.h5-coupon__btn {
  background: #C41818 !important;
  color: #FFFFFF !important;
  border: none !important;
  padding: 6px 14px !important;
  border-radius: 999px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.15s ease;
}
.h5-coupon__btn:active {
  transform: scale(0.96);
}
.h5-coupon__btn.is-received {
  background: #86909C !important;
  cursor: default;
}

/* 暖冬数据三列 */
.h5-stats {
  display: flex;
  gap: 8px;
  padding: 14px 12px;
  background: #FFFFFF;
  margin: 10px 12px;
  border-radius: 12px;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
.h5-stat {
  flex: 1;
  text-align: center;
  padding: 4px 2px;
}
.h5-stat__value {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.3px;
}
.h5-stat__label {
  margin-top: 4px;
  font-size: 12px;
  color: #86909C;
  font-weight: 500;
}

/* 快捷交互金刚区 */
.h5-action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 12px;
  margin: 10px 0;
}
.h5-action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px 10px;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
  text-decoration: none;
  cursor: pointer;
  transition: all 0.15s ease;
}
.h5-action-card:active {
  background: #F7F8FA;
  transform: scale(0.98);
}
.h5-action-card__icon {
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.h5-action-card__title {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
}
.h5-action-card__desc {
  font-size: 11px;
  color: #86909C;
  margin-top: 2px;
}

/* 分割线与间距 */
.h5-divider {
  height: 1px;
  margin: 14px 12px;
  background: #E5E6EB;
}
.h5-spacer {
  width: 100%;
}

/* 模块标题 (对齐 Arco 样式：左侧纯色条点缀) */
.h5-title {
  margin: 14px 12px 10px;
  font-size: 16px;
  font-weight: 700;
  color: #1D2129;
  display: flex;
  align-items: center;
  gap: 8px;
}
.h5-title::before {
  content: "";
  width: 3px;
  height: 15px;
  background: #C41818;
  border-radius: 2px;
  display: inline-block;
}

/* 商品卡网格 */
.h5-products {
  display: flex;
  gap: 10px;
  padding: 0 12px;
}
.h5-product {
  flex: 1;
  background: #FFFFFF;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
.h5-product__img {
  height: 110px;
  position: relative;
  background-size: cover;
  background-position: center;
}
.h5-product-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
}
.h5-product__body {
  padding: 10px 10px 12px;
}
.h5-product__title {
  font-size: 13px;
  font-weight: 600;
  color: #1D2129;
  line-height: 1.4;
  height: 36px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.h5-product__price-wrap {
  margin-top: 6px;
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.h5-product__price {
  color: #C41818;
  font-size: 17px;
  font-weight: 800;
}
.h5-product__compare {
  color: #86909C;
  font-size: 11px;
  text-decoration: line-through;
}

/* 圣诞横幅图 */
.h5-banner {
  width: auto !important;
  height: auto !important;
  margin: 10px 12px !important;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #A81313 0%, #C41818 60%, #8E131C 100%);
  color: #fff;
  padding: 18px 16px !important;
  box-shadow: 0 4px 12px rgba(196, 24, 24, 0.14);
  box-sizing: border-box !important;
}
.h5-banner__tag {
  font-size: 10px;
  font-weight: 700;
  color: #FFD591;
  letter-spacing: 1px;
  margin-bottom: 4px;
}
.h5-banner__title {
  font-size: 17px;
  font-weight: 800;
  color: #FFFFFF;
  margin-bottom: 4px;
}
.h5-banner__desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.88);
}

/* 图文条目列表 */
.h5-list {
  padding: 0 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.h5-list-item {
  display: flex;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
  align-items: center;
}
.h5-list__thumb {
  width: 52px;
  height: 52px;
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
  margin-top: 3px;
  font-size: 12px;
  color: #86909C;
  line-height: 1.4;
}

/* 图文混排 */
.h5-media {
  display: flex;
  gap: 12px;
  padding: 14px 12px;
  margin: 10px 12px;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E5E6EB;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
  align-items: center;
}
.h5-media__img {
  width: 82px;
  height: 82px;
  border-radius: 8px;
  flex-shrink: 0;
  background-size: cover;
  background-position: center;
}
.h5-media__content {
  flex: 1;
  min-width: 0;
}
.h5-media__title {
  font-size: 15px;
  font-weight: 700;
  color: #1D2129;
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
  background: #C41818;
  color: #FFFFFF;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
}

/* 视频组件 */
.h5-video {
  margin: 10px 12px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  background: #1D2129;
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}
.h5-video__ph {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.h5-video__play-icon {
  font-size: 24px;
  color: #FFFFFF;
  background: rgba(196, 24, 24, 0.85);
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}
.h5-video__label {
  font-size: 13px;
  font-weight: 600;
  color: #F2F3F5;
}

/* 基础三列权益 */
.h5-benefits-row {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  margin: 10px 12px;
  background: #FFFFFF;
  border-radius: 10px;
  border: 1px solid #E5E6EB;
}
.h5-benefit-col {
  flex: 1;
  text-align: center;
}
.h5-benefit-title {
  font-size: 13px;
  font-weight: 700;
  color: #1D2129;
}
.h5-benefit-desc {
  margin-top: 2px;
  font-size: 11px;
  color: #86909C;
}

/* 链接包裹 */
.h5-review-link-wrap {
  text-align: center;
  padding: 6px 12px;
}
.h5-link {
  color: #C41818;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}

/* ==========================================================================
   字节跳动 Arco Design 表单组件完整规范样式系统
   ========================================================================== */
.h5-form,
.arco-form {
  width: auto !important;
  margin: 10px 12px !important;
  padding: 16px 14px !important;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E5E6EB;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  box-sizing: border-box !important;
}
.h5-form__header {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #F2F3F5;
}
.h5-form__title {
  font-size: 16px;
  font-weight: 700;
  color: #1D2129;
}
.h5-form__subtitle {
  font-size: 12px;
  color: #86909C;
  margin-top: 4px;
}

/* 表单字段容器 (Arco Form Item) */
.h5-field,
.arco-form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 !important;
  margin: 0 0 12px !important;
  background: transparent;
  width: 100% !important;
  box-sizing: border-box !important;
}

/* 字段标签 (Arco Form Item Label 规范: 14px, #4E5969, 500 字重) */
.h5-field__label,
.arco-form-item-label {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: #4E5969;
  line-height: 22px;
}

/* 必填标示红星 (Arco 规范: 前置红色 * 号) */
.h5-field.is-required .h5-field__label::before,
.h5-field[data-required="true"] .h5-field__label::before,
.h5-field:has(.h5-field__control[required]) .h5-field__label::before,
.arco-form-item.is-required .arco-form-item-label::before,
.h5-agree.is-required .h5-choice__text::before,
.h5-agree[data-required="true"] .h5-choice__text::before,
.h5-agree:has(.h5-field__control[required]) .h5-choice__text::before {
  content: "*";
  color: #F53F3F;
  font-family: SimSun, sans-serif;
  font-weight: 700;
  margin-right: 4px;
  line-height: 1;
}

/* Arco Input Wrapper 与 Input 规范 */
.arco-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 6px;
  transition: all 0.15s ease-in-out;
  padding: 0;
}
.arco-input-wrapper:hover {
  background-color: #F2F3F5;
  border-color: #C9CDD4;
}
.arco-input-wrapper:focus-within {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}

.arco-input,
.h5-field input.h5-field__control:not([type="checkbox"]):not([type="radio"]) {
  width: 100%;
  height: 38px;
  box-sizing: border-box;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.5715;
  color: #1D2129;
  background-color: transparent;
  border: none;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}
.arco-input::placeholder,
.h5-field input.h5-field__control::placeholder {
  color: #86909C;
  font-size: 14px;
}

/* 兼容未包 wrapper 的裸 input */
.h5-field > input.h5-field__control:not([type="checkbox"]):not([type="radio"]) {
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 6px;
}
.h5-field > input.h5-field__control:not([type="checkbox"]):not([type="radio"]):focus {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}

/* Arco Search 搜索框规范 */
.arco-input-search {
  border-radius: 999px;
  background-color: #F2F3F5;
  border-color: transparent;
}
.arco-input-search .arco-input,
.h5-field[data-field="search"] input.h5-field__control {
  border-radius: 999px;
  background-color: #F2F3F5;
  border: 1px solid transparent;
  padding: 8px 14px 8px 36px;
  background-image: url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 48 48' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M33.072 33.071L42 42M21 36C12.716 36 6 29.284 6 21S12.716 6 21 6s15 6.716 15 15-6.716 15-15 15z' stroke='%2386909C' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 12px center;
  background-size: 16px 16px;
}
.arco-input-search .arco-input:focus,
.h5-field[data-field="search"] input.h5-field__control:focus {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}

/* Arco Select 下拉选择器规范 */
.arco-select-wrapper {
  position: relative;
  display: flex;
  width: 100%;
  box-sizing: border-box;
}
.arco-select,
.h5-field select.h5-field__control {
  width: 100%;
  height: 38px;
  padding: 8px 32px 8px 12px;
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
  box-sizing: border-box;
  background-image: url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 48 48' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M39.6 17.4L24 33 8.4 17.4' stroke='%2386909C' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 12px 12px;
  transition: all 0.15s ease-in-out;
}
.arco-select:hover,
.h5-field select.h5-field__control:hover {
  background-color: #F2F3F5;
  border-color: #C9CDD4;
}
.arco-select:focus,
.h5-field select.h5-field__control:focus {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}

/* Arco Textarea 文本域规范 */
.arco-textarea-wrapper {
  display: block;
  width: 100%;
  box-sizing: border-box;
}
.arco-textarea,
.h5-field textarea.h5-field__control {
  width: 100%;
  box-sizing: border-box;
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.5715;
  color: #1D2129;
  outline: none;
  resize: vertical;
  min-height: 80px;
  transition: all 0.15s ease-in-out;
}
.arco-textarea:hover,
.h5-field textarea.h5-field__control:hover {
  background-color: #F2F3F5;
  border-color: #C9CDD4;
}
.arco-textarea:focus,
.h5-field textarea.h5-field__control:focus {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}
.arco-textarea::placeholder,
.h5-field textarea.h5-field__control::placeholder {
  color: #86909C;
  font-size: 14px;
}

/* 单选与多选列表容器 */
.h5-choice__list,
.arco-radio-group,
.arco-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 0;
}

/* Arco Radio 单选框完整规范 */
.arco-radio,
.h5-choice__item {
  display: inline-flex;
  align-items: center;
  position: relative;
  cursor: pointer;
  font-size: 14px;
  color: #1D2129;
  line-height: 22px;
  user-select: none;
  margin: 0;
  text-align: left;
  justify-content: flex-start;
}
.arco-radio-original {
  opacity: 0;
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  margin: 0;
  pointer-events: none;
}
.arco-radio-mask {
  width: 16px;
  height: 16px;
  min-width: 16px;
  box-sizing: border-box;
  border: 1.5px solid #C9CDD4;
  border-radius: 50%;
  background-color: #FFFFFF;
  margin-right: 8px;
  position: relative;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.arco-radio:hover .arco-radio-mask {
  border-color: #C41818;
}
.arco-radio-original:checked + .arco-radio-mask {
  border-color: #C41818;
  background-color: #FFFFFF;
}
.arco-radio-original:checked + .arco-radio-mask::after {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #C41818;
  display: block;
}
.arco-radio-text,
.h5-choice__text {
  font-size: 14px;
  color: #1D2129;
  line-height: 22px;
}

/* Arco Checkbox 复选框完整规范 */
.arco-checkbox {
  display: inline-flex;
  align-items: center;
  position: relative;
  cursor: pointer;
  font-size: 14px;
  color: #1D2129;
  line-height: 22px;
  user-select: none;
  margin: 0;
  text-align: left;
  justify-content: flex-start;
}
.arco-checkbox-original {
  opacity: 0;
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  margin: 0;
  pointer-events: none;
}
.arco-checkbox-mask {
  width: 16px;
  height: 16px;
  min-width: 16px;
  box-sizing: border-box;
  border: 1.5px solid #C9CDD4;
  border-radius: 3px;
  background-color: #FFFFFF;
  margin-right: 8px;
  position: relative;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.arco-checkbox-mask-icon {
  width: 10px;
  height: 10px;
  color: #FFFFFF;
  opacity: 0;
  transform: scale(0.6);
  transition: all 0.15s ease;
}
.arco-checkbox:hover .arco-checkbox-mask {
  border-color: #C41818;
}
.arco-checkbox-original:checked + .arco-checkbox-mask {
  border-color: #C41818;
  background-color: #C41818;
}
.arco-checkbox-original:checked + .arco-checkbox-mask .arco-checkbox-mask-icon {
  opacity: 1;
  transform: scale(1);
}
.arco-checkbox-text {
  font-size: 14px;
  color: #1D2129;
  line-height: 22px;
}

/* 协议勾选 (水平同行并排，解决单独居中排版问题，彻底移除生硬外框) */
.h5-field[data-field="agree"] {
  margin: 2px 0 12px !important;
  padding: 0 !important;
}
.h5-agree {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: flex-start !important;
  gap: 8px !important;
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  user-select: none !important;
  border: none !important;
  outline: none !important;
  background: transparent !important;
}
.h5-agree .arco-checkbox-mask {
  margin-top: 2px !important;
  margin-right: 0 !important;
  flex-shrink: 0 !important;
}
.h5-agree .h5-choice__text {
  flex: 1 !important;
  min-width: 0 !important;
  font-size: 13px !important;
  color: #4E5969 !important;
  line-height: 20px !important;
}


/* 表单左右排版 (Horizontal Form Layout) & 选项横向排列 */
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical),
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: flex-start !important;
  gap: 4px 10px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__label,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-label-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__label {
  flex: 0 0 82px !important;
  width: 82px !important;
  padding-top: 8px !important;
  line-height: 20px !important;
  margin: 0 !important;
}
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .h5-field__label,
.h5-choice.is-horizontal > .arco-form-item-label-col,
.h5-choice.is-horizontal > .h5-field__label {
  padding-top: 4px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-wrapper-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-choice__list,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__control,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-wrapper-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-choice__list,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__control {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  width: auto !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__error,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__error {
  flex: 0 0 100% !important;
  padding-left: 92px !important;
  box-sizing: border-box !important;
}
.h5-choice.is-inline .h5-choice__list,
.h5-choice.is-inline .arco-radio-group,
.h5-choice.is-inline .arco-checkbox-group {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  gap: 8px 14px !important;
}

/* 错误回显提示 (Arco Form Error 状态) */
.h5-field__error,
.arco-form-message-error {
  display: none;
  font-size: 12px;
  color: #F53F3F;
  line-height: 1.4;
  margin-top: 4px;
}

/* FAQ 规则折叠面板 */
.h5-collapse {
  width: auto !important;
  margin: 10px 12px !important;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  box-sizing: border-box !important;
}
.h5-collapse__head {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  background: #F7F8FA;
  user-select: none;
}
.h5-collapse__title {
  font-size: 13px;
  font-weight: 600;
  color: #1D2129;
}
.h5-collapse__arrow {
  font-size: 12px;
  color: #86909C;
  transition: transform 0.2s ease;
}
.h5-collapse__body {
  padding: 12px 14px;
  font-size: 12px;
  color: #4E5969;
  line-height: 1.8;
  border-top: 1px solid #E5E6EB;
  background: #FFFFFF;
}

/* 移动端吸底悬浮快捷转化栏（真机真实吸底 fixed，绝不随内容滚动偏移或悬空） */
.h5-fixed-bottom {
  position: fixed !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  background: rgba(255, 255, 255, 0.96) !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid #E5E6EB;
  z-index: 999 !important;
  display: flex !important;
  align-items: center !important;
  padding: 10px 14px calc(10px + max(24px, env(safe-area-inset-bottom, 0px))) !important;
  box-shadow: 0 -3px 14px rgba(0, 0, 0, 0.08);
  gap: 12px;
  box-sizing: border-box !important;
  margin: 0 !important;
}
.h5-fixed-actions {
  display: flex;
  gap: 16px;
  color: #4E5969;
  font-size: 11px;
  text-align: center;
}
.h5-fixed-act-item {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  user-select: none;
}
.h5-fixed-act-icon {
  font-size: 16px;
  line-height: 1;
}
.h5-fixed-act-label {
  font-size: 11px;
  color: #86909C;
  font-weight: 500;
}
.h5-fixed-btn {
  flex: 1;
  height: 40px;
  background: linear-gradient(135deg, #E02020 0%, #C41818 100%) !important;
  color: #FFFFFF !important;
  border: none !important;
  border-radius: 999px !important;
  font-size: 14px !important;
  font-weight: 700 !important;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(196, 24, 24, 0.25);
  transition: all 0.15s ease;
}
.h5-fixed-btn:active {
  transform: scale(0.98);
}

/* Arco Button Primary 按钮规范 */
.h5-submit {
  padding: 4px 0 0 !important;
  margin: 0 !important;
}
.arco-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  line-height: 1.5715;
  font-size: 14px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  text-decoration: none;
  border: 1px solid transparent;
  transition: all 0.15s ease;
}
.arco-btn-primary,
.h5-submit__btn {
  background-color: #C41818;
  color: #FFFFFF;
  border-color: transparent;
}
.arco-btn-primary:active,
.h5-submit__btn:active {
  background-color: #A81313;
  transform: scale(0.98);
}
.arco-btn-size-large {
  display: block;
  width: 100%;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.5px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(196, 24, 24, 0.22);
}

.h5-form__done {
  display: none;
  margin: 12px 0 0;
  padding: 10px;
  background: #E8FFEA;
  border: 1px solid #AFF0B5;
  border-radius: 6px;
  font-size: 13px;
  color: #00B42A;
  text-align: center;
  font-weight: 600;
}

/* 页脚 */
.h5-footer {
  text-align: center;
  color: #86909C;
  font-size: 12px;
  padding: 12px 12px 20px !important;
  margin: 0 !important;
}
`.trim()

export const SPRING_HTML = `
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
  </div>
  <p class="h5-footer">© 2026 LowCode H5 · Arco Design</p>
</section>
`.trim()

export const SPRING_CSS = `
* { box-sizing: border-box; }
html { height: 100%; overflow: hidden; }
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
.h5-page { width: 100%; min-height: 100%; background: #fff; padding-top: 44px; padding-bottom: 28px; }
.h5-page > .h5-nav:first-child { margin-top: -44px; }
.h5-nav {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: flex-end;
  min-height: 94px;
  padding: 54px 0 0;
  background: #F2F3F5;
  border-bottom: 1px solid #E5E6EB;
}
.h5-nav__item { flex: 1; text-align: center; padding: 12px 4px; color: #86909C; font-size: 13px; text-decoration: none; line-height: 1.2; }
.h5-nav__item.is-active { color: #165DFF; background: #fff; font-weight: 700; box-shadow: inset 0 -2px 0 #165DFF; }
.h5-hero { padding: 28px 20px 24px; background: linear-gradient(160deg, #E8F3FF 0%, #fff 72%); }
.h5-hero__title { margin: 0 0 10px; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; color: #1D2129; }
.h5-hero__desc { margin: 0 0 18px; font-size: 14px; line-height: 1.7; color: #86909C; }
.h5-btn { display: inline-block; background: #165DFF; color: #fff; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 700; font-size: 15px; }
.h5-stats { display: flex; gap: 8px; padding: 16px 12px; border-top: 1px solid #F2F3F5; border-bottom: 1px solid #F2F3F5; }
.h5-stat { flex: 1; text-align: center; padding: 8px 4px; }
.h5-stat__value { font-size: 20px; font-weight: 800; }
.h5-stat__label { margin-top: 4px; font-size: 12px; color: #86909C; }
.h5-products { display: flex; gap: 12px; padding: 0 12px 8px; }
.h5-card { flex: 1; border: 1px solid #E5E6EB; border-radius: 12px; overflow: hidden; background: #fff; }
.h5-card__img { height: 96px; }
.h5-card__body { padding: 10px; }
.h5-card__title { font-size: 13px; font-weight: 700; line-height: 1.4; color: #1D2129; }
.h5-card__price { margin-top: 6px; color: #F53F3F; font-weight: 800; font-size: 15px; }
.h5-card__price span { color: #C9CDD4; font-size: 12px; font-weight: 500; text-decoration: line-through; margin-left: 4px; }
.h5-list { padding: 0 12px 8px; display: flex; flex-direction: column; gap: 10px; }
.h5-list__item { display: flex; gap: 12px; padding: 10px; border: 1px solid #E5E6EB; border-radius: 12px; background: #fff; }
.h5-list__thumb { width: 72px; height: 72px; border-radius: 10px; flex-shrink: 0; }
.h5-list__meta { flex: 1; min-width: 0; }
.h5-list__title { font-size: 14px; font-weight: 700; color: #1D2129; }
.h5-list__sub { margin-top: 4px; font-size: 12px; color: #86909C; }
.h5-list__price { margin-top: 8px; color: #F53F3F; font-weight: 800; font-size: 15px; }
.h5-list__price span { color: #C9CDD4; font-size: 12px; font-weight: 500; text-decoration: line-through; margin-left: 4px; }
.h5-footer { text-align: center; color: #C9CDD4; font-size: 12px; padding: 24px 12px 36px; margin: 0; }
`.trim()

export const BLANK_CSS = `
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  background: #fff;
  color: #1D2129;
}
.h5-page {
  width: 100%;
  min-height: 100%;
  padding-top: 44px;
  padding-bottom: 28px;
}
.h5-page > .h5-nav:first-child {
  margin-top: -44px;
}
.h5-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  min-height: 94px;
  padding: 54px 8px 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #E5E6EB;
}
.h5-nav__item {
  flex: 1;
  text-align: center;
  padding: 10px 4px;
  color: #4E5969;
  font-size: 14px;
  text-decoration: none;
  line-height: 1.2;
  font-weight: 500;
  transition: all 0.15s ease;
}
.h5-nav__item.is-active {
  color: #C41818;
  font-weight: 700;
  box-shadow: inset 0 -2.5px 0 #C41818;
}
.h5-carousel {
  width: 100%;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
.h5-carousel::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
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
  display: inline-block;
  margin-right: 4px;
  line-height: 1;
}

/* 表单左右排版 (Horizontal Form Layout) & 选项横向排列 */
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical),
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: flex-start !important;
  gap: 4px 10px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__label,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-label-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__label {
  flex: 0 0 82px !important;
  width: 82px !important;
  padding-top: 8px !important;
  line-height: 20px !important;
  margin: 0 !important;
}
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .h5-field__label,
.h5-choice.is-horizontal > .arco-form-item-label-col,
.h5-choice.is-horizontal > .h5-field__label {
  padding-top: 4px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-wrapper-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-choice__list,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__control,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-wrapper-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-choice__list,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__control {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  width: auto !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__error,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__error {
  flex: 0 0 100% !important;
  padding-left: 92px !important;
  box-sizing: border-box !important;
}
.h5-choice.is-inline .h5-choice__list,
.h5-choice.is-inline .arco-radio-group,
.h5-choice.is-inline .arco-checkbox-group {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  gap: 8px 14px !important;
}

.h5-field__error,
.arco-form-message-error {
  display: none;
  font-size: 12px;
  color: #F53F3F;
  line-height: 1.4;
  margin-top: 2px;
}
`.trim()

export const FRAME_CHROME_CSS = `
html {
  height: 100% !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
body {
  margin: 0 !important;
  min-height: 100% !important;
  overflow: visible !important;
  -webkit-overflow-scrolling: touch !important;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
html::-webkit-scrollbar,
body::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}
.h5-page {
  padding-top: 44px;
  padding-bottom: calc(96px + max(16px, env(safe-area-inset-bottom, 0px))) !important;
}
.h5-fixed-bottom {
  position: fixed !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  z-index: 999 !important;
  box-sizing: border-box !important;
  background: rgba(255, 255, 255, 0.96) !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid #E5E6EB;
  display: flex !important;
  align-items: center !important;
  padding: 10px 14px calc(10px + max(24px, env(safe-area-inset-bottom, 0px))) !important;
  box-shadow: 0 -3px 14px rgba(0, 0, 0, 0.08);
  gap: 12px;
  margin: 0 !important;
}
.h5-banner {
  width: auto !important;
  height: auto !important;
  margin: 10px 12px !important;
  padding: 18px 16px !important;
  box-sizing: border-box !important;
}
.h5-collapse {
  width: auto !important;
  margin: 10px 12px !important;
  box-sizing: border-box !important;
}
.h5-form,
.arco-form {
  width: auto !important;
  margin: 10px 12px !important;
  padding: 16px 14px !important;
  box-sizing: border-box !important;
}
.h5-field,
.arco-form-item {
  padding: 0 !important;
  margin: 0 0 12px !important;
}
.h5-field[data-field="agree"] {
  margin: 2px 0 12px !important;
  padding: 0 !important;
}
.h5-submit {
  padding: 4px 0 0 !important;
  margin: 0 !important;
}
.h5-footer {
  padding: 12px 12px 20px !important;
  margin: 0 !important;
}
.h5-page > .h5-nav:first-child {
  margin-top: -44px;
}
.h5-nav__item {
  color: #4E5969;
  font-weight: 500;
  box-shadow: none;
  transition: all 0.15s ease;
}
.h5-nav__item.is-active {
  color: #C41818 !important;
  font-weight: 700 !important;
  box-shadow: inset 0 -2.5px 0 #C41818 !important;
}
.gjs-selected {
  outline: 2px solid #165DFF !important;
  outline-offset: -2px !important;
}
.gjs-hovered {
  outline: 1px solid rgba(22, 93, 255, 0.55) !important;
  outline-offset: -1px !important;
}
.h5-carousel {
  width: 100%;
  box-sizing: border-box;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
.h5-carousel::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}


/* 表单左右排版 (Horizontal Form Layout) & 选项横向排列 */
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical),
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: flex-start !important;
  gap: 4px 10px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__label,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-label-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__label {
  flex: 0 0 82px !important;
  width: 82px !important;
  padding-top: 8px !important;
  line-height: 20px !important;
  margin: 0 !important;
}
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .arco-form-item-label-col,
.h5-form.is-horizontal .h5-choice:not(.is-vertical) > .h5-field__label,
.h5-choice.is-horizontal > .arco-form-item-label-col,
.h5-choice.is-horizontal > .h5-field__label {
  padding-top: 4px !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .arco-form-item-wrapper-col,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-choice__list,
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__control,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .arco-form-item-wrapper-col,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-choice__list,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__control {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  width: auto !important;
}
.h5-form.is-horizontal .h5-field:not([data-field="search"]):not([data-field="agree"]):not(.is-vertical) > .h5-field__error,
.h5-field.is-horizontal:not([data-field="search"]):not([data-field="agree"]) > .h5-field__error {
  flex: 0 0 100% !important;
  padding-left: 92px !important;
  box-sizing: border-box !important;
}
.h5-choice.is-inline .h5-choice__list,
.h5-choice.is-inline .arco-radio-group,
.h5-choice.is-inline .arco-checkbox-group {
  flex-direction: row !important;
  flex-wrap: wrap !important;
  gap: 8px 14px !important;
}

/* 字节跳动 Arco Design 表单组件全局常驻规则 */
.h5-field.is-required .h5-field__label::before,
.h5-field[data-required="true"] .h5-field__label::before,
.h5-field:has(.h5-field__control[required]) .h5-field__label::before,
.arco-form-item.is-required .arco-form-item-label::before,
.h5-agree.is-required .h5-choice__text::before,
.h5-agree[data-required="true"] .h5-choice__text::before,
.h5-agree:has(.h5-field__control[required]) .h5-choice__text::before {
  content: "*" !important;
  color: #F53F3F !important;
  font-weight: 700 !important;
  display: inline-block !important;
  margin-right: 4px !important;
  line-height: 1 !important;
}
.h5-field__error,
.arco-form-message-error {
  font-size: 12px;
  color: #F53F3F;
  line-height: 1.4;
  margin-top: 4px;
}
.arco-radio-group,
.arco-checkbox-group,
.h5-choice__list {
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
.arco-radio,
.arco-checkbox,
.h5-choice__item {
  display: inline-flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 8px !important;
  font-size: 14px !important;
  color: #1D2129 !important;
  cursor: pointer !important;
  user-select: none !important;
  line-height: 22px !important;
  text-align: left !important;
  justify-content: flex-start !important;
}
.arco-radio-original,
.arco-checkbox-original {
  opacity: 0 !important;
  position: absolute !important;
  width: 0 !important;
  height: 0 !important;
  margin: 0 !important;
  pointer-events: none !important;
}
.arco-radio-mask {
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  max-width: 16px !important;
  box-sizing: border-box !important;
  border: 1.5px solid #C9CDD4 !important;
  border-radius: 50% !important;
  background-color: #FFFFFF !important;
  margin-right: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
  transition: all 0.15s ease !important;
}
.arco-radio-original:checked + .arco-radio-mask {
  border-color: #C41818 !important;
  background-color: #FFFFFF !important;
}
.arco-radio-original:checked + .arco-radio-mask::after {
  content: "" !important;
  width: 8px !important;
  height: 8px !important;
  border-radius: 50% !important;
  background-color: #C41818 !important;
  display: block !important;
}
.arco-checkbox-mask {
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  max-width: 16px !important;
  box-sizing: border-box !important;
  border: 1.5px solid #C9CDD4 !important;
  border-radius: 3px !important;
  background-color: #FFFFFF !important;
  margin-right: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
  transition: all 0.15s ease !important;
}
.arco-checkbox-mask-icon {
  width: 10px !important;
  height: 10px !important;
  color: #FFFFFF !important;
  opacity: 0 !important;
  transform: scale(0.6) !important;
  transition: all 0.15s ease !important;
}
.arco-checkbox-original:checked + .arco-checkbox-mask {
  background-color: #C41818 !important;
  border-color: #C41818 !important;
}
.arco-checkbox-original:checked + .arco-checkbox-mask .arco-checkbox-mask-icon {
  opacity: 1 !important;
  transform: scale(1) !important;
}
.arco-radio-text,
.arco-checkbox-text,
.h5-choice__text {
  font-size: 14px !important;
  color: #1D2129 !important;
  line-height: 22px !important;
}
.h5-agree {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: flex-start !important;
  gap: 8px !important;
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  border: none !important;
  outline: none !important;
  background: transparent !important;
}
.h5-agree .arco-checkbox-mask {
  margin-top: 2px !important;
  flex-shrink: 0 !important;
}
.h5-agree .h5-choice__text {
  flex: 1 !important;
  min-width: 0 !important;
  font-size: 13px !important;
  color: #4E5969 !important;
  line-height: 20px !important;
}
`.trim()

export const EDITOR_CHROME_CSS = `
.h5-field input:not(.arco-radio-original):not(.arco-checkbox-original),
.h5-field textarea,
.h5-field select,
.h5-choice input,
.h5-agree input,
.h5-form button,
.h5-submit button {
  pointer-events: none;
}
`.trim()

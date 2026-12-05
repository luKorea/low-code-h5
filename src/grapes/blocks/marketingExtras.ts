import type { Editor } from 'grapesjs'
import { defineComponent, editableChild, lockedChild } from './define'

const CAT = 'H5 组件'

function gridProductCard(badge: string, title: string, price: string, compare: string, gradient: string) {
  return editableChild({
    tagName: 'div',
    classes: ['h5-pgrid__card'],
    style: {
      background: '#ffffff',
      border: '1px solid #E5E6EB',
      'border-radius': '12px',
      overflow: 'hidden',
      display: 'flex',
      'flex-direction': 'column',
    },
    components: [
      editableChild({
        tagName: 'div',
        classes: ['h5-pgrid__img'],
        attributes: { 'data-img-target': 'bg' },
        style: {
          position: 'relative',
          height: '116px',
          background: gradient,
          'background-size': 'cover',
          'background-position': 'center',
        },
        components: [
          editableChild({
            type: 'text',
            tagName: 'span',
            classes: ['h5-pgrid__badge'],
            content: badge,
            style: {
              position: 'absolute',
              top: '8px',
              left: '8px',
              padding: '2px 7px',
              'border-radius': '4px',
              background: 'rgba(245, 63, 63, 0.92)',
              color: '#ffffff',
              'font-size': '10px',
              'font-weight': '700',
            },
          }),
        ],
      }),
      lockedChild({
        tagName: 'div',
        style: { padding: '10px' },
        components: [
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-pgrid__title'],
            content: title,
            style: {
              'font-size': '13px',
              'font-weight': '700',
              color: '#1D2129',
              'line-height': '1.4',
            },
          }),
          lockedChild({
            tagName: 'div',
            style: { 'margin-top': '6px', display: 'flex', 'align-items': 'baseline', gap: '5px' },
            components: [
              editableChild({
                type: 'text',
                tagName: 'span',
                classes: ['h5-pgrid__price'],
                content: price,
                style: { color: '#F53F3F', 'font-size': '15px', 'font-weight': '800' },
              }),
              editableChild({
                type: 'text',
                tagName: 'span',
                classes: ['h5-pgrid__compare'],
                content: compare,
                style: {
                  color: '#86909C',
                  'font-size': '11px',
                  'text-decoration': 'line-through',
                },
              }),
            ],
          }),
        ],
      }),
    ],
  })
}

export function registerMarketingExtraBlocks(editor: Editor) {
  // 1. 双列商品橱窗 (h5-product-grid)
  defineComponent(editor, {
    type: 'h5-product-grid',
    label: '双列商品橱窗',
    tagName: 'div',
    className: 'h5-product-grid',
    selectRoot: true,
    droppable: false,
    style: {
      display: 'grid',
      'grid-template-columns': 'repeat(2, 1fr)',
      gap: '10px',
      padding: '8px 12px',
    },
    traits: [],
    components: [
      gridProductCard('爆款直降', '云感轻羽防晒冲锋衣', '¥199', '¥399', 'linear-gradient(135deg,#60A5FA,#2563EB)'),
      gridProductCard('限时秒杀', '极简无线磁吸快充宝', '¥89', '¥169', 'linear-gradient(135deg,#34D399,#059669)'),
    ],
    match: (el) => !!el?.classList?.contains('h5-product-grid'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,3H11V13H3V3M13,3H21V13H13V3M3,15H11V21H3V15M13,15H21V21H13V15Z"/></svg>`,
      content: { type: 'h5-product-grid' },
    },
  })

  // 2. 实时战报跑马灯 (h5-marquee)
  defineComponent(editor, {
    type: 'h5-marquee',
    label: '战报跑马灯',
    tagName: 'div',
    className: 'h5-marquee',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '8px 12px',
      padding: '8px 12px',
      'border-radius': '999px',
      background: 'linear-gradient(90deg, #FFF7E8 0%, #FFECE8 100%)',
      border: '1px solid #FFD8BF',
      overflow: 'hidden',
      display: 'flex',
      'align-items': 'center',
      gap: '8px',
    },
    traits: [],
    components: [
      lockedChild({
        type: 'text',
        tagName: 'span',
        classes: ['h5-marquee__tag'],
        content: '实时播报',
        style: {
          padding: '2px 7px',
          'border-radius': '999px',
          background: '#F53F3F',
          color: '#ffffff',
          'font-size': '10px',
          'font-weight': '700',
          'flex-shrink': '0',
        },
      }),
      lockedChild({
        tagName: 'div',
        classes: ['h5-marquee__viewport'],
        style: { flex: '1', 'min-width': '0', overflow: 'hidden', 'white-space': 'nowrap' },
        components: [
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-marquee__track'],
            content:
              '刚刚 138****8821 成功领取 ¥50 专享券 · 刚刚 李女士 完成活动报名登记 · 刚刚 陈先生 抢购了限定礼盒',
            style: {
              display: 'inline-block',
              'font-size': '12px',
              color: '#9A3412',
              'font-weight': '500',
            },
          }),
        ],
      }),
    ],
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5MarqueeInit) return
      root.dataset.h5MarqueeInit = '1'
      const track = root.querySelector('.h5-marquee__track') as HTMLElement | null
      if (!track) return
      let offset = 0
      setInterval(() => {
        const w = track.offsetWidth || 240
        offset -= 1
        if (Math.abs(offset) > w) offset = (root.offsetWidth || 300) * 0.6
        track.style.transform = `translateX(${offset}px)`
      }, 36)
    },
    match: (el) => !!el?.classList?.contains('h5-marquee'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12,8H4A2,2 0 0,0 2,10V14A2,2 0 0,0 4,16H5V20A1,1 0 0,0 6,21H8A1,1 0 0,0 9,20V16H12L17,20V4L12,8M21.5,12C21.5,13.71 20.54,15.26 19,16V8C20.53,8.75 21.5,10.3 21.5,12Z"/></svg>`,
      content: { type: 'h5-marquee' },
    },
  })

  // 3. 选项卡内容切换 (h5-tabs)
  defineComponent(editor, {
    type: 'h5-tabs',
    label: '选项卡切换',
    tagName: 'div',
    className: 'h5-tabs',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      background: '#ffffff',
      border: '1px solid #E5E6EB',
      'border-radius': '12px',
      overflow: 'hidden',
    },
    traits: [],
    components: [
      lockedChild({
        tagName: 'div',
        classes: ['h5-tabs__nav'],
        style: {
          display: 'grid',
          'grid-template-columns': 'repeat(3, 1fr)',
          background: '#F7F8FA',
          'border-bottom': '1px solid #E5E6EB',
          padding: '4px',
          gap: '4px',
        },
        components: ['精选权益', '参与指南', '售后保障'].map((txt, idx) =>
          editableChild({
            type: 'text',
            tagName: 'button',
            classes: ['h5-tabs__btn', ...(idx === 0 ? ['is-active'] : [])],
            attributes: { type: 'button', 'data-tab-idx': String(idx) },
            content: txt,
            style: {
              height: '32px',
              border: '0',
              'border-radius': '8px',
              background: idx === 0 ? '#ffffff' : 'transparent',
              color: idx === 0 ? '#165DFF' : '#4E5969',
              'font-size': '12.5px',
              'font-weight': idx === 0 ? '700' : '500',
              cursor: 'pointer',
            },
          }),
        ),
      }),
      lockedChild({
        tagName: 'div',
        classes: ['h5-tabs__panels'],
        style: { padding: '14px' },
        components: [
          '全场正价商品享满 299 立减 50 专属津贴，VIP 会员额外赠双倍积分与定制周边。',
          '点击页面上方领券按钮领取资格，下单结算时系统将自动抵扣最高优惠金额。',
          '支持 7 天无理由退换与极速退款服务，专属客服 7×24 小时在线响应。',
        ].map((body, idx) =>
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-tabs__panel'],
            attributes: { 'data-panel-idx': String(idx) },
            content: body,
            style: {
              display: idx === 0 ? 'block' : 'none',
              'font-size': '13px',
              color: '#4E5969',
              'line-height': '1.65',
            },
          }),
        ),
      }),
    ],
    script: function (this: unknown) {
      const root = this as unknown as HTMLElement
      if (!root || root.dataset.h5TabsInit) return
      root.dataset.h5TabsInit = '1'
      const btns = Array.prototype.slice.call(root.querySelectorAll('.h5-tabs__btn')) as HTMLElement[]
      const panels = Array.prototype.slice.call(root.querySelectorAll('.h5-tabs__panel')) as HTMLElement[]
      btns.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          btns.forEach((b, i) => {
            const on = i === idx
            b.classList.toggle('is-active', on)
            b.style.background = on ? '#ffffff' : 'transparent'
            b.style.color = on ? '#165DFF' : '#4E5969'
            b.style.fontWeight = on ? '700' : '500'
          })
          panels.forEach((p, i) => {
            p.style.display = i === idx ? 'block' : 'none'
          })
        })
      })
    },
    match: (el) => !!el?.classList?.contains('h5-tabs'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,3H21A2,2 0 0,1 23,5V19A2,2 0 0,1 21,21H3A2,2 0 0,1 1,19V5A2,2 0 0,1 3,3M3,5V9H9V5H3M11,5V9H16V5H11M18,5V9H21V5H18M3,11V19H21V11H3Z"/></svg>`,
      content: { type: 'h5-tabs' },
    },
  })

  // 4. 活动流程时间轴 (h5-steps)
  const stepRow = (num: string, title: string, desc: string, isLast = false) =>
    lockedChild({
      tagName: 'div',
      classes: ['h5-steps__item'],
      style: {
        display: 'flex',
        gap: '12px',
        'padding-bottom': isLast ? '0' : '14px',
        position: 'relative',
      },
      components: [
        lockedChild({
          type: 'text',
          tagName: 'div',
          classes: ['h5-steps__num'],
          content: num,
          style: {
            width: '26px',
            height: '26px',
            'border-radius': '50%',
            background: '#E8F3FF',
            color: '#165DFF',
            'font-size': '12px',
            'font-weight': '800',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'center',
            'flex-shrink': '0',
          },
        }),
        lockedChild({
          tagName: 'div',
          style: { flex: '1', 'min-width': '0' },
          components: [
            editableChild({
              type: 'text',
              tagName: 'div',
              classes: ['h5-steps__title'],
              content: title,
              style: { 'font-size': '13.5px', 'font-weight': '700', color: '#1D2129' },
            }),
            editableChild({
              type: 'text',
              tagName: 'div',
              classes: ['h5-steps__desc'],
              content: desc,
              style: { 'margin-top': '3px', 'font-size': '12px', color: '#86909C', 'line-height': '1.5' },
            }),
          ],
        }),
      ],
    })

  defineComponent(editor, {
    type: 'h5-steps',
    label: '流程时间轴',
    tagName: 'div',
    className: 'h5-steps',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      padding: '16px 14px',
      background: '#ffffff',
      border: '1px solid #E5E6EB',
      'border-radius': '12px',
    },
    traits: [],
    components: [
      stepRow('01', '在线提交预约信息', '填写姓名与手机号，3 秒锁定专属活动名额'),
      stepRow('02', '获取电子核销凭证', '报名成功后自动展示确认提示，顾问同步跟进'),
      stepRow('03', '到场核销领取礼遇', '凭报名手机号现场签到并领取伴手礼盒', true),
    ],
    match: (el) => !!el?.classList?.contains('h5-steps'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z"/></svg>`,
      content: { type: 'h5-steps' },
    },
  })

  // 5. 私域企微/公众号吸粉活码卡 (h5-qrcode-card)
  const qrPlaceholderSvg =
    "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='8' fill='%23EFF6FF'/%3E%3Crect x='12' y='12' width='22' height='22' rx='3' fill='%23165DFF'/%3E%3Crect x='17' y='17' width='12' height='12' fill='%23fff'/%3E%3Crect x='46' y='12' width='22' height='22' rx='3' fill='%23165DFF'/%3E%3Crect x='51' y='17' width='12' height='12' fill='%23fff'/%3E%3Crect x='12' y='46' width='22' height='22' rx='3' fill='%23165DFF'/%3E%3Crect x='17' y='51' width='12' height='12' fill='%23fff'/%3E%3Crect x='46' y='46' width='10' height='10' fill='%23165DFF'/%3E%3Crect x='58' y='58' width='10' height='10' fill='%23165DFF'/%3E%3C/svg%3E"

  defineComponent(editor, {
    type: 'h5-qrcode-card',
    label: '私域活码卡',
    tagName: 'div',
    className: 'h5-qrcode-card',
    selectRoot: true,
    droppable: false,
    style: {
      margin: '10px 12px',
      padding: '14px',
      background: 'linear-gradient(135deg, #F0F7FF 0%, #FFFFFF 100%)',
      border: '1px solid #BFDBFE',
      'border-radius': '12px',
      display: 'flex',
      'align-items': 'center',
      gap: '12px',
    },
    traits: [],
    components: [
      editableChild({
        tagName: 'div',
        classes: ['h5-qrcode__img'],
        attributes: { 'data-img-target': 'bg' },
        style: {
          width: '74px',
          height: '74px',
          'border-radius': '8px',
          'background-image': `url("${qrPlaceholderSvg}")`,
          'background-size': 'cover',
          'background-position': 'center',
          border: '1px solid #DBEAFE',
          'flex-shrink': '0',
        },
      }),
      lockedChild({
        tagName: 'div',
        style: { flex: '1', 'min-width': '0' },
        components: [
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-qrcode__title'],
            content: '扫码加入福利官企微群',
            style: { 'font-size': '14px', 'font-weight': '700', color: '#1D2129' },
          }),
          editableChild({
            type: 'text',
            tagName: 'div',
            classes: ['h5-qrcode__desc'],
            content: '进群立领 20 元无门槛暗券，每周五群内免单抽奖',
            style: { 'margin-top': '4px', 'font-size': '11.5px', color: '#4E5969', 'line-height': '1.45' },
          }),
          editableChild({
            tagName: 'a',
            classes: ['h5-btn', 'h5-qrcode__btn'],
            attributes: {
              href: '#',
              'data-h5-action': 'copy',
              'data-copy-text': 'VIP_Helper_2026',
              'data-copy-toast': '微信号已复制，打开微信添加好友即可',
            },
            content: '复制福利官微信号',
            style: {
              display: 'inline-block',
              'margin-top': '8px',
              padding: '5px 12px',
              'border-radius': '999px',
              background: '#165DFF',
              color: '#ffffff',
              'font-size': '11.5px',
              'font-weight': '600',
              'text-decoration': 'none',
            },
          }),
        ],
      }),
    ],
    match: (el) => !!el?.classList?.contains('h5-qrcode-card'),
    block: {
      category: CAT,
      media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3,11H5V13H3V11M11,5H13V9H11V5M9,11H13V15H11V13H9V11M15,11H17V13H19V11H21V13H19V15H21V19H19V21H17V19H13V21H11V17H15V15H17V13H15V11M19,19V15H17V19H19M15,3H21V9H15V3M17,5V7H19V5H17M3,3H9V9H3V3M5,5V7H7V5H5M3,15H9V21H3V15M5,17V19H7V17H5Z"/></svg>`,
      content: { type: 'h5-qrcode-card' },
    },
  })
}

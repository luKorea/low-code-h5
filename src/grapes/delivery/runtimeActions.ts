/**
 * H5 页面交互动作与营销组件的自包含运行时系统
 * 在画布预览、/preview 页面以及最终导出的静态 HTML 中均会自动注入执行，
 * 确保即使没有后端，也能完美闭环运行按钮交互、复制提示、平滑锚点滚动、营销弹窗、表单数据收集、自定义下拉浮层及背景音乐。
 */

export const RUNTIME_ACTIONS_CSS = `
/* 移动端轻量悬浮 Toast 提示胶囊 */
.h5-runtime-toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0.9);
  background: rgba(0, 0, 0, 0.82);
  color: #ffffff;
  padding: 10px 20px;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  text-align: center;
  z-index: 99999;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  max-width: 80vw;
  word-break: break-word;
}
.h5-runtime-toast.is-show {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

/* 移动端营销/通用交互弹窗 */
.h5-runtime-modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.58);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99998;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.25s ease, visibility 0.25s ease;
  padding: 24px;
  box-sizing: border-box;
}
.h5-runtime-modal-mask.is-open {
  opacity: 1;
  visibility: visible;
}
.h5-runtime-modal-box {
  background: #ffffff;
  border-radius: 20px;
  width: 100%;
  max-width: 320px;
  padding: 24px 20px 20px;
  box-sizing: border-box;
  text-align: center;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.26);
  transform: scale(0.88);
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.h5-runtime-modal-mask.is-open .h5-runtime-modal-box {
  transform: scale(1);
}
.h5-runtime-modal__title {
  font-size: 17px;
  font-weight: 700;
  color: #1D2129;
  margin-bottom: 10px;
  line-height: 1.4;
}
.h5-runtime-modal__content {
  font-size: 14px;
  color: #4E5969;
  line-height: 1.6;
  margin-bottom: 20px;
  max-height: 50vh;
  overflow-y: auto;
  word-break: break-word;
}
.h5-runtime-modal__btn {
  display: block;
  width: 100%;
  height: 42px;
  line-height: 42px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #165DFF 0%, #2563EB 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(22, 93, 255, 0.28);
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.h5-runtime-modal__btn:active {
  opacity: 0.88;
  transform: scale(0.98);
}

/* 页面背景音乐 (BGM) 悬浮旋转光盘挂件 */
.h5-bgm-widget {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  border: 1.5px solid rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease;
}
.h5-bgm-widget svg {
  width: 18px;
  height: 18px;
  fill: #ffffff;
}
.h5-bgm-widget.is-playing {
  animation: h5BgmRotate 3.6s linear infinite;
}
@keyframes h5BgmRotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 自定义 Arco Select 优雅浮层下拉（取代浏览器粗糙原生弹窗） */
.arco-select-wrapper,
.h5-field[data-field="select"] {
  position: relative !important;
}
.arco-select-custom-view {
  width: 100%;
  height: 38px;
  box-sizing: border-box;
  background-color: #F7F8FA;
  border: 1px solid #E5E6EB;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 14px;
  color: #1D2129;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  user-select: none;
}
.arco-select-custom-view:hover {
  background-color: #F2F3F5;
  border-color: #C9CDD4;
}
.arco-select-custom-view.is-open {
  background-color: #FFFFFF;
  border-color: #C41818;
  box-shadow: 0 0 0 2px rgba(196, 24, 24, 0.15);
}
.arco-select-custom-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.arco-select-custom-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
  transition: transform 0.2s ease;
  color: #86909C;
}
.arco-select-custom-view.is-open .arco-select-custom-arrow {
  transform: rotate(180deg);
}

.arco-select-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 1000;
  background: #FFFFFF;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  max-height: 220px;
  overflow-y: auto;
  display: none;
  padding: 4px;
  box-sizing: border-box;
}
.arco-select-dropdown.is-open {
  display: block;
}
.arco-select-option {
  padding: 9px 12px;
  font-size: 14px;
  color: #1D2129;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background 0.1s ease;
  user-select: none;
}
.arco-select-option:hover {
  background-color: #F2F3F5;
}
.arco-select-option.is-selected {
  color: #C41818;
  font-weight: 600;
  background-color: #FFF1F0;
}
.arco-select-option-check {
  width: 14px;
  height: 14px;
  color: #C41818;
  display: none;
}
.arco-select-option.is-selected .arco-select-option-check {
  display: block;
}
`

export const FORM_PARENT_ORIGIN_TOKEN = '__FORM_PARENT_ORIGIN__'

export const RUNTIME_ACTIONS_SCRIPT = `
(function() {
  if (window.__H5_RUNTIME_INITIALIZED__) return;
  window.__H5_RUNTIME_INITIALIZED__ = true;
  var FORM_PARENT_ORIGIN = __FORM_PARENT_ORIGIN__;

  // 1. 原生轻量 Toast 容器
  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'h5-runtime-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg || '操作成功';
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      if (toastEl) toastEl.classList.remove('is-show');
    }, 1800);
  }

  // 2. 原生移动端营销弹窗
  var modalMask = null;
  var modalTitleEl = null;
  var modalContentEl = null;
  function showModal(title, content) {
    if (!modalMask) {
      modalMask = document.createElement('div');
      modalMask.className = 'h5-runtime-modal-mask';
      modalMask.innerHTML = '<div class="h5-runtime-modal-box">' +
        '<div class="h5-runtime-modal__title"></div>' +
        '<div class="h5-runtime-modal__content"></div>' +
        '<button type="button" class="h5-runtime-modal__btn">我知道了</button>' +
      '</div>';
      modalMask.querySelector('.h5-runtime-modal__btn').addEventListener('click', function() {
        modalMask.classList.remove('is-open');
      });
      modalMask.addEventListener('click', function(e) {
        if (e.target === modalMask) modalMask.classList.remove('is-open');
      });
      document.body.appendChild(modalMask);
      modalTitleEl = modalMask.querySelector('.h5-runtime-modal__title');
      modalContentEl = modalMask.querySelector('.h5-runtime-modal__content');
    }
    modalTitleEl.textContent = title || '温馨提示';
    modalContentEl.textContent = content || '';
    modalMask.classList.add('is-open');
  }

  // 3. 复制文本到剪贴板
  function copyText(text, toastMsg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function() {
        showToast(toastMsg || '复制成功');
      }).catch(function() {
        fallbackCopy(text, toastMsg);
      });
    } else {
      fallbackCopy(text, toastMsg);
    }
  }
  function fallbackCopy(text, toastMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(toastMsg || '复制成功');
    } catch (e) {
      showToast('复制失败，请长按手动复制');
    }
    document.body.removeChild(ta);
  }

  // 4. 全局监听点击动作
  document.addEventListener('click', function(e) {
    var target = e.target;
    var actionEl = target.closest('[data-h5-action]');
    if (!actionEl) {
      // 兼容直接写在 href="tel:..." 或 href="#..." 的普通链接
      var linkEl = target.closest('a');
      if (linkEl) {
        var href = linkEl.getAttribute('href') || '';
        if (href.indexOf('#') === 0 && href.length > 1) {
          e.preventDefault();
          var anchor = document.querySelector(href);
          if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
        }
      }
      return;
    }

    var action = actionEl.getAttribute('data-h5-action');
    if (!action || action === 'url') return; // 普通外链放行浏览器默认行为

    e.preventDefault();

    if (action === 'tel') {
      var tel = actionEl.getAttribute('data-tel') || actionEl.getAttribute('href') || '';
      tel = tel.replace(/^tel:/, '').trim();
      if (tel) window.location.href = 'tel:' + tel;
      else showToast('未配置拨打电话号码');
    } else if (action === 'copy') {
      var text = actionEl.getAttribute('data-copy-text') || '';
      var toast = actionEl.getAttribute('data-copy-toast') || '复制成功';
      copyText(text, toast);
    } else if (action === 'scroll') {
      var sel = actionEl.getAttribute('data-scroll-target') || actionEl.getAttribute('href') || '';
      if (sel) {
        try {
          var dest = document.querySelector(sel);
          if (dest) {
            dest.scrollIntoView({ behavior: 'smooth' });
          } else {
            showToast('未找到跳转目标区域');
          }
        } catch (err) {
          /* ignore */
        }
      }
    } else if (action === 'modal') {
      var mTitle = actionEl.getAttribute('data-modal-title') || '活动通知';
      var mContent = actionEl.getAttribute('data-modal-content') || '';
      showModal(mTitle, mContent);
    }
  });

  // 4.5 吸顶导航栏 Tab 切换高亮与锚点跳转
  document.addEventListener('click', function(e) {
    var navItem = e.target && e.target.closest ? e.target.closest('.h5-nav__item') : null;
    if (!navItem) return;
    var nav = navItem.closest('.h5-nav');
    if (nav) {
      var siblings = nav.querySelectorAll('.h5-nav__item');
      for (var i = 0; i < siblings.length; i++) {
        siblings[i].classList.remove('is-active');
      }
      navItem.classList.add('is-active');
    }
    var href = navItem.getAttribute('href') || '';
    if (href.indexOf('#') === 0 && href.length > 1) {
      try {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch (err) {
        /* ignore */
      }
    }
  });

  // 5. 监听表单提交，自动持久化至本地表单收集池（仅在必填校验全部通过后记录）
  window.addEventListener('submit', function(e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains('h5-form')) return;
    setTimeout(function() {
      try {
        if (form.querySelector('.is-error')) return;
        var controls = form.querySelectorAll('.h5-field__control');
        for (var rIdx = 0; rIdx < controls.length; rIdx++) {
          var ctrl = controls[rIdx];
          var wrap = ctrl.closest('.h5-field');
          var req = ctrl.hasAttribute('required') ||
            (wrap && (wrap.classList.contains('is-required') || wrap.getAttribute('data-required') === 'true'));
          if (!req) continue;
          if (ctrl.type === 'checkbox' || ctrl.type === 'radio') {
            var grpName = ctrl.getAttribute('name');
            if (grpName) {
              var anyChecked = false;
              for (var gIdx = 0; gIdx < controls.length; gIdx++) {
                var peer = controls[gIdx];
                if ((peer.type === 'checkbox' || peer.type === 'radio') && peer.name === grpName && peer.checked) {
                  anyChecked = true;
                  break;
                }
              }
              if (!anyChecked) return;
            } else if (!ctrl.checked) {
              return;
            }
          } else if (!ctrl.value || !String(ctrl.value).trim()) {
            return;
          }
        }
        var formTitle = (form.querySelector('.h5-form__title') || {}).textContent || '未命名表单';
        var pageTitle = document.title || 'H5 页面';
        var formData = {};
        for (var i = 0; i < controls.length; i++) {
          var c = controls[i];
          var fieldWrap = c.closest('.h5-field');
          var labelEl = fieldWrap ? fieldWrap.querySelector('.h5-field__label') : null;
          var key = (labelEl ? labelEl.textContent : '') || c.name || ('字段' + (i + 1));
          key = key.replace(/^\\*\\s*/, '').trim();
          if (c.type === 'checkbox' || c.type === 'radio') {
            if (c.checked) {
              if (formData[key]) formData[key] += ', ' + c.value;
              else formData[key] = c.value;
            }
          } else if (c.value) {
            formData[key] = c.value;
          }
        }
        var now = new Date();
        var pad = function(n) { return (n < 10 ? '0' : '') + n; };
        var timeStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' +
                      pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
        var record = {
          id: 'sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          formTitle: formTitle.trim(),
          pageTitle: pageTitle.trim(),
          submittedAt: timeStr,
          data: formData
        };
        var endpoint = document.body && document.body.getAttribute('data-form-endpoint');
        if (endpoint) {
          try {
            var endpointUrl = new URL(endpoint);
            if (endpointUrl.protocol === 'http:' || endpointUrl.protocol === 'https:') {
              fetch(endpointUrl.href, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(record),
                mode: 'cors',
                keepalive: true
              }).catch(function() {});
            }
          } catch (ex) {}
        }
        var serverPageId = (document.body && document.body.getAttribute('data-lowcode-page-id')) || '';
        if (!serverPageId) {
          var mPath = new RegExp('/(?:lowcode/)?p/([a-z0-9]{6,16})(?:/|$)', 'i').exec(window.location.pathname || '');
          if (mPath) serverPageId = mPath[1].toLowerCase();
        }
        if (serverPageId && /^[a-z0-9]{6,16}$/i.test(serverPageId)) {
          fetch('/lowcode/api/pages/' + encodeURIComponent(serverPageId.toLowerCase()) + '/submissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record),
            keepalive: true
          }).catch(function() {});
        }
        var embedded = window.parent && window.parent !== window;
        if (embedded) {
          if (!FORM_PARENT_ORIGIN) return;
          try {
            window.parent.postMessage({
              source: 'lowcode-h5-form',
              type: 'submission',
              record: record
            }, FORM_PARENT_ORIGIN);
          } catch (ex) {}
          return;
        }
        var KEY = 'lowcode-h5-form-submissions';
        var list = [];
        try {
          var raw = localStorage.getItem(KEY);
          if (raw) list = JSON.parse(raw) || [];
        } catch (ex) {}
        list.unshift(record);
        try {
          localStorage.setItem(KEY, JSON.stringify(list));
        } catch (ex) {}
        try {
          window.dispatchEvent(new CustomEvent('h5:form-submitted', { detail: record }));
        } catch (ex) {}
      } catch (err) {}
    }, 60);
  }, true);

  // 6. 背景音乐 (BGM) 挂件自动装载与播放交互
  function setupBgm() {
    var bgmEl = document.querySelector('[data-bgm-url]');
    var bgmUrl = bgmEl ? bgmEl.getAttribute('data-bgm-url') : '';
    if (!bgmUrl) return;
    var autoPlay = bgmEl.getAttribute('data-bgm-autoplay') === 'true';
    var audio = document.createElement('audio');
    audio.src = bgmUrl;
    audio.loop = true;
    audio.preload = 'auto';

    var widget = document.createElement('div');
    widget.className = 'h5-bgm-widget';
    widget.setAttribute('title', '背景音乐控制');
    widget.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>';
    document.body.appendChild(widget);

    var isPlaying = false;
    function play() {
      audio.play().then(function() {
        isPlaying = true;
        widget.classList.add('is-playing');
        document.removeEventListener('pointerdown', arm);
        document.removeEventListener('keydown', arm);
      }).catch(function() {
        isPlaying = false;
        widget.classList.remove('is-playing');
      });
    }
    function pause() {
      audio.pause();
      isPlaying = false;
      widget.classList.remove('is-playing');
    }

    widget.addEventListener('click', function() {
      if (isPlaying) pause();
      else play();
    });

    function arm() {
      if (!isPlaying) play();
    }

    if (autoPlay) {
      document.addEventListener('pointerdown', arm);
      document.addEventListener('keydown', arm);
      document.addEventListener('WeixinJSBridgeReady', function() {
        if (!window.WeixinJSBridge) return;
        window.WeixinJSBridge.invoke('getNetworkType', {}, arm);
      });
      if (window.WeixinJSBridge) {
        window.WeixinJSBridge.invoke('getNetworkType', {}, arm);
      }
    }
  }

  // 7. 自定义 Arco Select 优雅浮层下拉交互（替换粗糙的原生操作系统弹窗）
  function setupCustomSelects() {
    var selectWrappers = document.querySelectorAll('.arco-select-wrapper, .h5-field[data-field="select"]');
    selectWrappers.forEach(function(wrap) {
      if (wrap.dataset.h5SelectInit) return;
      var nativeSelect = wrap.querySelector('select');
      if (!nativeSelect) return;
      wrap.dataset.h5SelectInit = '1';
      wrap.style.position = 'relative';

      var customBox = document.createElement('div');
      customBox.className = 'arco-select-custom-view';
      var textSpan = document.createElement('span');
      textSpan.className = 'arco-select-custom-text';
      var selOpt = nativeSelect.options[nativeSelect.selectedIndex];
      textSpan.textContent = selOpt ? selOpt.textContent : (nativeSelect.getAttribute('placeholder') || '请选择');
      customBox.appendChild(textSpan);

      var arrow = document.createElement('span');
      arrow.className = 'arco-select-custom-arrow';
      arrow.innerHTML = '<svg width="12" height="12" viewBox="0 0 48 48" fill="none"><path d="M39.6 17.4L24 33 8.4 17.4" stroke="#86909C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      customBox.appendChild(arrow);

      var dropdown = document.createElement('div');
      dropdown.className = 'arco-select-dropdown';

      var checkIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      checkIcon.setAttribute('viewBox', '0 0 16 16');
      checkIcon.setAttribute('class', 'arco-select-option-check');
      checkIcon.setAttribute('fill', 'currentColor');
      var checkPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      checkPath.setAttribute('d', 'M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 0 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0z');
      checkIcon.appendChild(checkPath);

      function renderOptions() {
        dropdown.innerHTML = '';
        Array.prototype.slice.call(nativeSelect.options).forEach(function(opt, idx) {
          var item = document.createElement('div');
          item.className = 'arco-select-option' + (opt.selected ? ' is-selected' : '');
          item.dataset.value = opt.value;
          var label = document.createElement('span');
          label.textContent = opt.textContent || '';
          item.appendChild(label);
          item.appendChild(checkIcon.cloneNode(true));
          item.addEventListener('click', function(e) {
            e.stopPropagation();
            nativeSelect.selectedIndex = idx;
            textSpan.textContent = opt.textContent;
            dropdown.classList.remove('is-open');
            customBox.classList.remove('is-open');
            nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
            renderOptions();
          });
          dropdown.appendChild(item);
        });
      }
      renderOptions();

      customBox.addEventListener('click', function(e) {
        e.stopPropagation();
        document.querySelectorAll('.arco-select-dropdown.is-open').forEach(function(d) {
          if (d !== dropdown) d.classList.remove('is-open');
        });
        document.querySelectorAll('.arco-select-custom-view.is-open').forEach(function(v) {
          if (v !== customBox) v.classList.remove('is-open');
        });
        var isOpen = dropdown.classList.toggle('is-open');
        customBox.classList.toggle('is-open', isOpen);
      });

      nativeSelect.style.display = 'none';
      wrap.appendChild(customBox);
      wrap.appendChild(dropdown);

      nativeSelect.addEventListener('change', function() {
        var opt = nativeSelect.options[nativeSelect.selectedIndex];
        if (opt) textSpan.textContent = opt.textContent;
        renderOptions();
      });
    });

    document.addEventListener('click', function() {
      document.querySelectorAll('.arco-select-dropdown.is-open').forEach(function(d) {
        d.classList.remove('is-open');
      });
      document.querySelectorAll('.arco-select-custom-view.is-open').forEach(function(v) {
        v.classList.remove('is-open');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setupBgm();
      setupCustomSelects();
    });
  } else {
    setupBgm();
    setupCustomSelects();
  }
})();
`

/** 把父页面源写成字面量。导出文件传空字符串，预览页传当前站点源。 */
export function runtimeActionsScript(parentOrigin: string): string {
  const literal = JSON.stringify(parentOrigin)
  if (!RUNTIME_ACTIONS_SCRIPT.includes(FORM_PARENT_ORIGIN_TOKEN)) {
    throw new Error('runtime script missing parent origin token')
  }
  return RUNTIME_ACTIONS_SCRIPT.replaceAll(FORM_PARENT_ORIGIN_TOKEN, literal)
}

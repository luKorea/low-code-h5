export function formatCurrentTime(): string {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

/**
 * 纯 DOM 注入辅助函数，用于在 GrapesJS 生成的 .gjs-frame-wrapper 内部常驻状态栏
 */
export function ensurePhoneStatusBarDom(wrapper: HTMLElement) {
  if (wrapper.querySelector('.phone-status-bar')) return
  const bar = document.createElement('div')
  bar.className = 'phone-status-bar'
  bar.setAttribute('aria-hidden', 'true')
  bar.innerHTML = `
    <div class="phone-status-bar__left">
      <span class="phone-status-bar__time">${formatCurrentTime()}</span>
    </div>
    <div class="phone-status-bar__right">
      <span class="phone-status-bar__net">5G</span>
      <svg class="phone-status-bar__icon phone-status-bar__cellular" viewBox="0 0 17 11" width="17" height="11" fill="currentColor">
        <rect x="0" y="8" width="3" height="3" rx="0.8" />
        <rect x="4.5" y="5.5" width="3" height="5.5" rx="0.8" />
        <rect x="9" y="3" width="3" height="8" rx="0.8" />
        <rect x="13.5" y="0.5" width="3" height="10.5" rx="0.8" />
      </svg>
      <svg class="phone-status-bar__icon phone-status-bar__wifi" viewBox="0 0 16 12" width="16" height="12" fill="currentColor">
        <path d="M8 9.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM3.4 6.7a6.5 6.5 0 0 1 9.2 0 .8.8 0 0 0 1.1-1.1 8 8 0 0 0-11.4 0 .8.8 0 1 0 1.1 1.1zm-2.3-2.3a9.8 9.8 0 0 1 13.8 0 .8.8 0 1 0 1.1-1.1A11.4 11.4 0 0 0 .1 3.3a.8.8 0 0 0 1.1 1.1z" />
      </svg>
      <div class="phone-status-bar__battery">
        <div class="phone-status-bar__battery-pill">
          <div class="phone-status-bar__battery-fill"></div>
        </div>
        <div class="phone-status-bar__battery-tip"></div>
      </div>
    </div>
  `
  wrapper.appendChild(bar)

  const timeEl = bar.querySelector<HTMLElement>('.phone-status-bar__time')
  if (timeEl) {
    const timer = setInterval(() => {
      if (!bar.isConnected) {
        clearInterval(timer)
        return
      }
      timeEl.textContent = formatCurrentTime()
    }, 2000)
  }
}

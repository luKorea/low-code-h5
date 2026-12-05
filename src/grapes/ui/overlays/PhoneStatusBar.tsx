import { useEffect, useState } from 'react'
import { formatCurrentTime } from './phoneStatusBarDom'

/**
 * 手机模拟器原生 iOS 风格状态栏组件：
 * - 左侧：实时当前时间（例如 09:41 / 20:45），自动同步
 * - 中间：留出灵动岛 / 黑色刘海区域（92px × 22px）
 * - 右侧：蜂窝网络满格信号 (4格) + 5G 网络标识 + Wi-Fi 曲线图标 + 满电量胶囊
 */
export function PhoneStatusBar() {
  const [time, setTime] = useState(formatCurrentTime)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatCurrentTime())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="phone-status-bar" aria-hidden="true">
      <div className="phone-status-bar__left">
        <span className="phone-status-bar__time">{time}</span>
      </div>
      <div className="phone-status-bar__right">
        <span className="phone-status-bar__net">5G</span>
        {/* 蜂窝网络信号格 4 格 */}
        <svg
          className="phone-status-bar__icon phone-status-bar__cellular"
          viewBox="0 0 17 11"
          width="17"
          height="11"
          fill="currentColor"
        >
          <rect x="0" y="8" width="3" height="3" rx="0.8" />
          <rect x="4.5" y="5.5" width="3" height="5.5" rx="0.8" />
          <rect x="9" y="3" width="3" height="8" rx="0.8" />
          <rect x="13.5" y="0.5" width="3" height="10.5" rx="0.8" />
        </svg>
        {/* Wi-Fi 图标 */}
        <svg
          className="phone-status-bar__icon phone-status-bar__wifi"
          viewBox="0 0 16 12"
          width="16"
          height="12"
          fill="currentColor"
        >
          <path d="M8 9.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM3.4 6.7a6.5 6.5 0 0 1 9.2 0 .8.8 0 0 0 1.1-1.1 8 8 0 0 0-11.4 0 .8.8 0 1 0 1.1 1.1zm-2.3-2.3a9.8 9.8 0 0 1 13.8 0 .8.8 0 1 0 1.1-1.1A11.4 11.4 0 0 0 .1 3.3a.8.8 0 0 0 1.1 1.1z" />
        </svg>
        {/* 电池胶囊 */}
        <div className="phone-status-bar__battery">
          <div className="phone-status-bar__battery-pill">
            <div className="phone-status-bar__battery-fill" />
          </div>
          <div className="phone-status-bar__battery-tip" />
        </div>
      </div>
    </div>
  )
}

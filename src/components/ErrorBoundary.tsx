import { Component, type ReactNode } from 'react'
import { clearEditorStorage } from '@/grapes/persistence/storage'

type Props = { children: ReactNode }
type State = { hasError: boolean; message?: string }

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    height: '100%',
    display: 'grid',
    placeItems: 'center',
    padding: 24,
    boxSizing: 'border-box',
    background: '#f3f4f6',
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  card: {
    maxWidth: 480,
    padding: '32px 36px',
    borderRadius: 12,
    background: '#fff',
    boxShadow: '0 8px 24px rgba(29, 33, 41, 0.08)',
    textAlign: 'center',
  },
  title: { margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#1d2129' },
  detail: { margin: '0 0 24px', fontSize: 13, color: '#86909c', lineHeight: 1.6 },
  actions: { display: 'flex', justifyContent: 'center', gap: 8 },
  button: {
    border: 0,
    borderRadius: 6,
    padding: '7px 16px',
    fontSize: 14,
    color: '#fff',
    background: '#165dff',
    cursor: 'pointer',
  },
  quiet: {
    border: '1px solid #e5e6eb',
    borderRadius: 6,
    padding: '7px 16px',
    fontSize: 14,
    color: '#1d2129',
    background: '#fff',
    cursor: 'pointer',
  },
}

/**
 * 顶层错误边界：编辑器初始化 / 懒加载失败时不再白屏，
 * 提供「清空本地数据并重试」的恢复入口。
 * 刻意不用 Arco 组件，避免把 Button/Result 拉进首屏 chunk。
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(err: unknown): State {
    return {
      hasError: true,
      message: err instanceof Error ? err.message : String(err),
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={styles.wrap}>
        <div style={styles.card}>
          <h2 style={styles.title}>编辑器出错了</h2>
          <p style={styles.detail}>
            {this.state.message || '发生了未知错误，可尝试清空本地数据后重试。'}
          </p>
          <div style={styles.actions}>
            <button type="button" style={styles.button} onClick={() => window.location.reload()}>
              刷新页面
            </button>
            <button
              type="button"
              style={styles.quiet}
              onClick={() => {
                if (!window.confirm('清空后，本机保存的页面和表单记录都会删掉。')) return
                clearEditorStorage()
                window.location.reload()
              }}
            >
              清空本地数据
            </button>
          </div>
        </div>
      </div>
    )
  }
}

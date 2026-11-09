import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ConfigProvider, Spin } from '@arco-design/web-react'
import zhCN from '@arco-design/web-react/es/locale/zh-CN'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { PreviewPage } from '@/pages/PreviewPage'

const GrapesEditor = lazy(() =>
  import('@/grapes/GrapesEditor').then((mod) => ({ default: mod.GrapesEditor })),
)

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      componentConfig={{
        Button: { size: 'small' },
      }}
    >
      <BrowserRouter>
        <ErrorBoundary>
          <Suspense
            fallback={
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Spin />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<GrapesEditor />} />
              <Route path="/preview" element={<PreviewPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </ConfigProvider>
  )
}

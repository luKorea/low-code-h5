import { defineConfig, type Plugin, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createLowcodeApiHandler } from './server/lowcodeApi.mjs'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

function spaFallback(): Plugin {
  return {
    name: 'spa-fallback',
    apply: 'build',
    closeBundle() {
      const indexPath = path.resolve(rootDir, 'dist/index.html')
      if (!fs.existsSync(indexPath)) return
      fs.copyFileSync(indexPath, path.resolve(rootDir, 'dist/404.html'))
    },
  }
}

/**
 * 纯前端本地局域网真机扫码同步中间件：
 * 仅在 dev / preview 服务期驻留内存，电脑保存草稿后自动同步，
 * 让同 Wi-Fi 手机扫码访问 /preview 时无需后端也能看到刚修改的真实页面。
 */
function lowcodeBridgePlugin(): Plugin {
  const handleLowcodeApi = createLowcodeApiHandler({
    basePrefix: '/lowcode',
    dataDir: path.resolve(rootDir, './data'),
  }) as (req: IncomingMessage, res: ServerResponse) => Promise<boolean>

  const attach = (middlewares: Connect.Server) => {
    middlewares.use((req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
      void handleLowcodeApi(req, res)
        .then((handled) => {
          if (!handled) next()
        })
        .catch(() => next())
    })
  }

  return {
    name: 'lowcode-lan-bridge',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    },
  }
}

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/lowcode/' : '/',
  plugins: [react(), spaFallback(), lowcodeBridgePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('grapesjs')) return 'vendor-grapes'
          if (id.includes('@codemirror') || id.includes('@lezer') || id.includes('codemirror')) {
            return 'vendor-codemirror'
          }
          if (id.includes('@arco-design')) return 'vendor-arco'
          if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: [
      'grapesjs',
      'grapesjs-blocks-basic',
      '@arco-design/web-react',
      '@arco-design/web-react/icon',
      '@codemirror/autocomplete',
      '@codemirror/lang-css',
      '@uiw/react-codemirror',
    ],
  },
}))

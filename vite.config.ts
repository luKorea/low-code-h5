import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lowcode/' : '/',
  plugins: [react(), spaFallback()],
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

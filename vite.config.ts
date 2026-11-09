import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 2000,
  },
  optimizeDeps: {
    include: [
      'grapesjs',
      'grapesjs-preset-webpage',
      'grapesjs-blocks-basic',
      '@arco-design/web-react',
      '@arco-design/web-react/icon',
    ],
  },
})

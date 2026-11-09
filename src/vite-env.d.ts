/// <reference types="vite/client" />

declare module 'grapesjs/locale/zh' {
  const zh: Record<string, unknown>
  export default zh
}

declare module 'grapesjs/locale/zh.mjs' {
  const zh: Record<string, unknown>
  export default zh
}

declare module 'grapesjs-preset-webpage' {
  import type { Plugin } from 'grapesjs'
  const plugin: Plugin
  export default plugin
}

declare module 'grapesjs-blocks-basic' {
  import type { Plugin } from 'grapesjs'
  const plugin: Plugin
  export default plugin
}

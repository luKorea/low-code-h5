import type { Plugin } from 'grapesjs'

/**
 * 替代 grapesjs-preset-webpage 的轻量实现。
 * preset 里我们只用到 link-block / quote / text-basic 三个区块，
 * 其余（导入弹窗命令、设备命令、面板重置、主题注入）在这个编辑器里都没有入口，
 * 不再引入整包。
 */
export const webpageBlocksPlugin: Plugin = (editor) => {
  const bm = editor.BlockManager
  bm.add('link-block', {
    label: '链接区块',
    category: '基础',
    select: true,
    media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3.9,12C3.9,10.29 5.29,8.9 7,8.9H11V7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12M8,13H16V11H8V13M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.71 18.71,15.1 17,15.1H13V17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7Z"/></svg>`,
    content: {
      type: 'link',
      editable: false,
      droppable: true,
      style: { display: 'inline-block', padding: '5px', 'min-height': '50px', 'min-width': '50px' },
    },
  })
  bm.add('quote', {
    label: '引用',
    category: '基础',
    select: true,
    media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M14,17H17L19,13V7H13V13H16M6,17H9L11,13V7H5V13H8L6,17Z" /></svg>`,
    content: `<blockquote class="quote">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore ipsum dolor sit
      </blockquote>`,
  })
  bm.add('text-basic', {
    label: '图文段落',
    category: '基础',
    select: true,
    media: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21,6V8H3V6H21M3,18H12V16H3V18M3,13H21V11H3V13Z" /></svg>`,
    content: `<section class="bdg-sect">
      <h1 class="heading">Insert title here</h1>
      <p class="paragraph">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua</p>
      </section>`,
  })
}

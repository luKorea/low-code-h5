# LowCode H5

基于 **GrapesJS** 画布 + **字节跳动 Arco Design**（`@arco-design/web-react`）外壳的 H5 可视化低代码编辑器。

## 功能

- 顶部工具栏：页面标题、设备切换（手机 / 平板 / 桌面）、撤销重做、示例页、导入 / 导出 JSON、导出 HTML、预览、保存
- 快捷键：`Ctrl/Cmd+S` 保存、`Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` / `Ctrl/Cmd+Y` 重做（输入框与画布编辑态不拦截）
- 左侧图标栏：物料 / 图层 / 资源（可收起）
- 中间 GrapesJS 画布（手机框样式），隐藏官方面板
- 右侧 Tabs：样式（选择器 + Style Manager + 布局工具）/ 属性（Trait Manager）
- 中文界面与 H5 业务区块；本地自动保存（项目 JSON + HTML/CSS 快照双写，快照仅供预览/导出，内容不变不重复写盘）
- 多标签页防护：检测到其他标签页的修改时提示刷新，避免相互覆盖
- 右侧样式面板：布局快捷工具 + 类名 + **直接 CSS 输入**（选中元素 / 整页两种模式）；原 StyleManager 挂载点隐藏

## 表单组件用法

- 画布内的表单控件（input/select/textarea）编辑态不抢焦点：**单击选中整个字段，双击文字可改文案**，标题/占位/字段名/必填在右侧「属性」Tab 编辑；**预览页里控件可正常输入和提交**。

## 开发

```bash
pnpm install
pnpm dev        # 开发服务器
pnpm build      # 类型检查 + 产物构建
pnpm lint       # oxlint
pnpm test       # vitest 单元测试
pnpm preview    # 预览构建产物
pnpm smoke      # Playwright 无头冒烟（需先 build + preview）
```

## 技术栈

- React 18 + Vite + TypeScript（strict）
- GrapesJS + grapesjs-blocks-basic（`grapesjs-preset-webpage` 已替换为内置的 `webpageBlocks.ts`，仅保留用到的 3 个区块）
- @arco-design/web-react（**按需引入组件级样式**，见 `src/main.tsx`，避免全量 arco.css）
- vitest / playwright（测试与无头冒烟）

## 目录结构

```
src/
  main.tsx                    入口：Arco 按需样式、全局 CSS
  App.tsx                     路由 + ErrorBoundary
  components/ErrorBoundary.tsx 顶层错误边界（清空本地数据可重试）
  grapes/
    GrapesEditor.tsx          编辑器外壳（纯渲染，~450 行）
    useGrapesEditor.ts        编辑器生命周期 hook（初始化/事件/动作）
    editor/
      zh.ts                   i18n 中文文案单一数据源
      plugins.ts              grapesjs 插件解析与配置
      webpageBlocks.ts        自研的 link-block / quote / text-basic 区块
      categories.ts           区块分类归一化（Basic/Extra → 中文）
      layerNaming.ts          图层友好命名
      i18nSetup.ts            运行时中文修补（与 zh.ts 共用一份映射）
      canvasStage.ts          画布缩放 / 工具栏 clamp / iframe 样式注入
    components/               业务组件系统（define/text/button/display/form/shared）
    storage.ts                本地存储（项目 JSON 真源 + 预览快照）
    sampleContent.ts          示例页 / 空白页 / 画布 chrome 样式
    ArcoSelectBridge.tsx      把 Grapes 原生 select 替换为 Arco Select（防抖扫描）
    LayoutFlexTools.tsx       布局快捷工具（走 Style Manager 写回）
  pages/PreviewPage.tsx       预览页（sandbox 无 allow-same-origin）
```

## 存储

- 画布真源：`lowcode-h5-gjs-project-v5`（Grapes autosave，每 2 步）。
- 预览/导出副本：`lowcode-h5-gjs-html-v5` / `-css-v5` / `-title`，在项目 JSON 为空时回填。
- 旧版本 key 由 `scrubLegacyStorage()` 清理。

## 组件能力（输出的页面是"能用的组件"）

- **导出/预览产物干净**：自动剥离 `data-gjs-*`、`draggable` 等编辑器痕迹；组件样式以 id 规则随 `<style>` 导出，交互脚本内联，产物可直接部署
- **图片类组件可配图**：商品卡、横幅、图文条目、活动头图、图文混排均支持「图片地址」（URL trait）与**「上传图片」按钮**（选中组件后在右侧属性面板直接传本地图片）；图片组件本身也有上传按钮 + 图片地址/替代文字
- **视频**：拖出为占位态，右侧属性可填视频地址（mp4/webm/ogg 直链）或**「上传本地视频」**（≤2.5MB 建议），支持自动播放/循环，导出为可独立播放的 `<video>`
- **资源上传**：本地演示版以 base64 内嵌（免上传服务器）；上传后**点击缩略图**即可替换选中图片、替换选中组件的背景图、逐帧填入轮播，或插入到页面末尾；**选图弹框**为浅色主题，弹框内点资源同样生效并自动关闭
- **CSS 输入面板**：选中元素/整页两种模式，应用结果有反馈（应用了几条/无效行警告），选中元素可一键「清空」恢复默认
- **轮播图**：支持每帧文案 + 每帧图片（逗号分隔），导出后自动轮播（3s），触摸时暂停
- **表单**：标题/占位/字段名/必填/提交地址/提交方式可配；导出后本地必填校验（空值标红拦截）、提交成功提示、可选真实提交（配置 action 后 fetch 提交）
- 按钮/链接：标题、跳转地址、打开方式可配；控件编辑态不抢焦点，预览页可正常交互

## 测试与验证

- `pnpm test`：storage / i18n / text / CSS 解析 / 导出净化 / 图片 trait（42 例）。
- `pnpm smoke`：无头浏览器端到端验证 25 项——编辑器初始化、CSS 面板应用与清空、表单必填拦截+标红+提交成功、轮播自动播放、**资源上传→点击插入图片**、导出无 Grapes 痕迹、无 JS 错误。
- CI（`.github/workflows/ci.yml`）：lint + 类型检查 + 单测 + 构建 + Playwright 冒烟。

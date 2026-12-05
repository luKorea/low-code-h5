# LowCode H5 Studio 2.0

基于 **GrapesJS** 可视化引擎 + **Arco Design** + **CodeMirror 6** 打造的多场景 H5 与数据大屏低代码工作台，内置统一挂载于 `/lowcode/` 的零外部依赖轻量 Node 服务端，开箱支持**真机短链预览（`/lowcode/p/<随机ID>`）**、线上跨网分享与表单线索云端回流。

## 核心特性

- **轻量云端短链直出与真机闭环（统一挂载于 `/lowcode/`）**：
  - **真机纯净短链（`/lowcode/p/<随机ID>`）**：点击顶栏「扫码」或「预览」自动将最新页面持久化至轻量服务端并签发 8 位随机短 ID，手机跨网络扫码直出零框架纯净 HTML（秒开、不受大图体积限制、原生支持微信分享 OG 卡片抓取）。
  - **PC 多视口云端审阅台（`/lowcode/preview?id=<随机ID>`）**：支持把带 ID 的多视口审阅链接发给团队/客户，在电脑端一键切换 `375` / `430` / `768` / `1024 数据大屏` 视口审阅。
  - **原地热更新 + 独立换号**：本机持有 `editToken` 时再次保存/扫码默认原地热更新同一短链（已发出的二维码不失效）；点击「换新 ID」或他人修改时自动签发全新短 ID，互不覆盖。
  - **线上真机表单回流与图片落盘**：外部访客在手机端打开 `/lowcode/p/<随机ID>` 提交表单后，线索自动写入服务端并回流至工作台「线索与逻辑」面板（支持一键导出 Excel CSV）；上传位图自动客户端 WebP 压缩并落盘至 `/lowcode/uploads/<hash>.<ext>` 强缓存直出。
  - **纯静态无缝降级**：若仅托管静态 `dist/` 目录，自动降级启用 Gzip `#snap=` URL Hash 快照分享，保持 100% 可用。
- **Studio 2.0 双主题现代工作台**：
  - **首次默认清爽浅色 + 一键深色沉浸模式**：首次打开默认浅色（Light Mode），支持一键切换深色沉浸工作台（Dark Mode），主题状态严格隔离于宿主外壳，绝不污染画布 iframe 内页面配色。
  - **⌘K 全局命令面板**：随时呼出模糊检索面板，秒级切换模板、插入组件、切换视口、开启首屏线或执行导出指令。
  - **左侧五维导航**：精选模板抽屉、组件物料库（支持拖拽与**单击卡片直接插入**）、纯 React 图层大纲树、图片素材库、个人收藏块库。
  - **零代码样式 GUI + CodeMirror 6 双向协同**：滑块/色板调节内外边距、圆角、渐变材质、阴影与排版，并与 CodeMirror 6 编辑器实时双向同步。
- **精选多端模板中心（8 套全组件化行业模板）**：
  - **数据大屏（自动切换 `1024 × 768` 宽屏视口）**：全域经营数据大屏、云原生算力监控大屏（内置 `chart-header`、`chart-kpi`、`chart-line`、`chart-pie`、`chart-bar`、`chart-feed` 6 款零外部依赖 SVG 图表组件）。
  - **营销与行业 H5（`375 × 812` 移动视口）**：圣诞狂欢活动页、春季焕新活动页、超级品牌秒杀夜、AI 开发者峰会报名页、鲜果茶饮团购专场、空白活动页。

## 统一路由与目录结构（`/lowcode/`）

| 路径 | 用途 |
| :--- | :--- |
| `/lowcode/` | 低代码可视化编辑工作台（SPA） |
| `/lowcode/p/:id` | **真机扫码 / 正式外发短链**（零框架纯净 HTML 服务端直出） |
| `/lowcode/preview?id=:id` | PC 多视口模拟器审阅台（读取服务端 `:id` 渲染） |
| `/lowcode/api/pages` | 页面短链发布与热更新接口（`editToken` SHA-256 鉴权） |
| `/lowcode/api/pages/:id/submissions` | 线上真机表单线索提交、查询与清空接口 |
| `/lowcode/api/upload` & `/lowcode/uploads/:file` | 图片去重落盘与 immutable 静态直出 |

```text
├── server/
│   ├── index.mjs          # 生产一体机入口（托管 /lowcode/ 静态产物 + API + 短链直出）
│   └── lowcodeApi.mjs     # 零外部依赖核心中间件（与 Vite dev/preview 共用同一套引擎）
├── deploy/
│   └── nginx.lowcode.conf # Nginx /lowcode/ 反向代理即拷即用配置
├── data/                  # 运行时自动生成的轻量文件存储目录（pages/、submissions/、uploads/）
└── src/grapes/            # 前端六大限界上下文（ui/、blocks/、templates/、engine/、persistence/、delivery/）
```

## 本地开发与服务器上线部署

### 1. 本地开发与验证

```bash
pnpm install
pnpm dev              # 启动开发服务器（已内置挂载 /lowcode/api/* 与 /lowcode/p/:id 短链引擎）
pnpm lint             # oxlint 静态检查（0 warnings / 0 errors）
pnpm test             # Vitest 单元测试
pnpm build            # TypeScript 严格类型检查 + 生产构建（base: /lowcode/）
pnpm smoke            # Playwright 全链路冒烟验证（含 /lowcode/p/:id 真机短链与跨端表单回流验收）
```

### 2. 服务器部署（Nginx + PM2 统一挂载 `/lowcode/`）

```bash
# 1) 构建前端产物
pnpm install --frozen-lockfile
pnpm build

# 2) 启动轻量一体机服务（默认端口 3000，数据持久化在 ./data 目录）
PORT=3000 pnpm start
# 或使用 PM2 后台常驻：
pm2 start server/index.mjs --name lowcode-h5
```

随后将 `deploy/nginx.lowcode.conf` 中的 `location ^~ /lowcode/` 加入你的 Nginx 站点配置并执行 `nginx -t && nginx -s reload`，即可通过 `https://你的域名/lowcode/` 访问工作台，生成的真机预览与外发链接均为 `https://你的域名/lowcode/p/<随机ID>`。

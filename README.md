<div align="center">
  <img src="./docs/images/icon-256.png" alt="禾易遗 Icon" height="88" />
  &nbsp;&nbsp;&nbsp;
  <img src="./docs/images/logo-banner.png" alt="中国农业大学 禾易遗 Logo" height="88" />
  <h1>禾易遗 · SE Admin</h1>
  <p><strong>中国农业大学校园二手交易平台独立 Web 管理后台（《软件工程》课程设计）</strong></p>
  <p>管理员可以审核商品、处理交易争议、核对模拟钱包流水，也可以查看「问 AI」的对话和工具调用记录。</p>
  <p>
    <a href="#核心亮点与-ai-治理能力">功能概览</a> ·
    <a href="#代表性界面演示">界面演示</a> ·
    <a href="./docs/pages-showcase.md">完整图集</a> ·
    <a href="#架构设计">架构设计</a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#相关仓库">相关仓库</a>
  </p>
</div>

---

## 项目简介

**SE Admin** 是「禾易遗」的独立 Web 管理后台。它与学生端（`SE_Frontend`）分开部署，由 Nginx 托管静态文件，直接调用 `SE_Backend` 的 `/api/v1/admin/*` 接口。

管理员从「今日待办」查看待审核的商品和待处理的案件。处理争议时，可以查阅订单、私信和模拟托管记录。后台沿用学生端的「纸墨」配色，使用暖纸色（`#fdfbf6`）、深墨色（`#1c1c1c`）、CAU 绿（`#00873c`）和大地金（`#a2622a`）。

---

## 核心亮点与 AI 治理能力

| 模块 | 管理员可以做什么 |
| --- | --- |
| **AI 对话审计** | 按时间查看「问 AI」的对话，包括助手拒绝无关请求时的回复。展开 `AiAgentRun`，可以查看模型、对话轮次，以及 `search_items`、`recommend_for_me` 等工具的参数、耗时和返回的商品 ID。 |
| **GLM 向量测试** | 输入文本，选择输出维度（256 / 512 / 1024 / 2048），查看耗时、Token 用量、前 10 维向量值和统计指标。后端负责调用智谱接口，密钥保留在服务端。 |
| **AI 服务配置** | 添加兼容 OpenAI 或 Claude 接口的服务商，测试连接，分别为「问 AI」和发布文案生成等功能设置启用状态和优先级。修改后无需重启后端。 |
| **COS 图片管理** | 按文件名查找图片，查看文件大小和引用次数。误删的图片可以在软删除后恢复，后台会定期清理无人引用的图片。 |
| **运营统计** | 查看近 7、30、90 天或自选时段的新增用户、新增商品、成交订单、活跃用户和 GMV。Recharts 折线图显示变化趋势，柱状图显示热门商品的分类分布。 |
| **案件处理与对账** | 在「今日待办」和「案件中心」处理邮箱申诉、商品举报和订单争议。管理员可以查阅私信、核对全站流水和模拟托管状态、调整模拟钱包余额，并查看操作日志。 |

---

## 代表性界面演示

> 截图使用业务备份数据。统计页展示的是 2026 年 6 月 1 日至 30 日的数据。登录、用户详情、订单和模拟钱包等页面见[管理后台图集](./docs/pages-showcase.md)。

### 1. 今日待办与运营统计

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/dashboard.png" alt="今日待办仪表盘" width="100%" />
      <br />
      <strong>今日待办与最近审核动态</strong><br />
      <sub>查看待审核商品、申诉、举报和争议的数量，以及最近的操作记录。</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/analytics.png" alt="统计分析看板" width="100%" />
      <br />
      <strong>运营趋势与商品分类</strong><br />
      <sub>按日期查看用户、商品、订单和 GMV 的变化，以及各类商品的分布。</sub>
    </td>
  </tr>
</table>

### 2. AI 对话审计与服务商配置

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/ai-tools.png" alt="AI 对话与工具调用审计" width="100%" />
      <br />
      <strong>AI Agent 工具调用审计</strong><br />
      <sub>展开 Run 详情，可以看到 <code>search_items</code> 的中文参数和返回的在售商品。这次调用耗时 142 ms。</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/ai-config-v2.png" alt="AI 提供商热配置与连通性测试" width="100%" />
      <br />
      <strong>模型配置与连接测试</strong><br />
      <sub>为「问 AI」和标题生成选择兼容 OpenAI 的模型，设置视觉和工具开关。图中连接测试耗时 703 ms，页面不显示明文密钥。</sub>
    </td>
  </tr>
</table>

### 3. GLM 向量测试与 COS 图片管理

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/embedding-result.png" alt="GLM Embedding 向量测试台" width="100%" />
      <br />
      <strong>智谱 GLM Embedding 在线测试台</strong><br />
      <sub>输入一段关于台灯的描述，查看 1024 维向量预览和 Token 用量。这次请求耗时 218 ms，页面不显示密钥。</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/images.png" alt="COS 图片治理列表" width="100%" />
      <br />
      <strong>COS 图片管理</strong><br />
      <sub>删除或恢复图片前，可以先核对缩略图、文件名、大小、上传者和引用次数。</sub>
    </td>
  </tr>
</table>

> [完整图集](./docs/pages-showcase.md)收录了 25 个以上的后台页面，还包括邮箱申诉凭证审核、AI 拒答记录、分类与违禁词设置、私信取证和操作日志。

---

## 技术栈

| 层级 | 技术选型 | 说明 |
| --- | --- | --- |
| UI 框架 | React 19 + React DOM | 函数组件 + Hooks |
| 语言 | TypeScript | 严格类型检查 |
| 构建工具 | Vite 8.x | 本地开发端口 5173，带 `/api` 代理 |
| 样式方案 | Tailwind CSS 4.x | 原子化样式 + 纸墨主题 Token |
| 路由 | React Router DOM 7.x | 声明式路由 + `React.lazy()` 按需懒加载 |
| 服务端状态 | TanStack Query 5.x | 集中 Query Key、自动刷新与写后失效 |
| 表单校验 | React Hook Form + Zod 4 | 类型安全的表单状态与校验 |
| 数据可视化 | Recharts 3.x | 趋势折线图与分类柱状图 |
| 图标 | Lucide React | 统一线性矢量图标 |
| 测试 | Vitest + Playwright | 单元测试、组件测试与端到端测试 |

---

## 架构设计

### 部署与运行时配置

- **独立 SPA 部署**：构建产物由 Nginx 静态托管，支持 SPA History 回退。
- **运行时配置分离**：通过 `public/config.yaml` 动态加载 `api_base_url`，无需重新构建即可切换后端环境；开发环境由 Vite 代理 `/api` 解决跨域。

### 路由与守卫（`src/app/router.tsx`）

业务页面通过 `React.lazy()` 按需加载。`RequireAdmin` 会将未登录的用户转到 `/login`。如果系统还没有管理员，则引导用户前往 `/setup/bootstrap`。

- `/dashboard` — 今日待办与数据概览
- `/items`、`/items/:itemId` — 商品审核、详情与管理
- `/users`、`/users/:userId` — 用户管理、封禁处罚与画像视图
- `/cases`、`/cases/appeals/:appealId` 等 — 案件中心（邮箱申诉 / 举报 / 争议聚合）
- `/orders`、`/orders/:orderId` — 订单治理与争议裁决
- `/finance/*` — 模拟钱包、全站交易流水、模拟托管账户
- `/evidence/*` — COS 图片治理、私信争议取证、AI 对话审计
- `/analytics` — 运营统计与图表分析
- `/logs` — 管理员操作审计日志
- `/admins` — 管理员账号与角色管理
- `/settings/*` — 分类与违禁词、AI 提供商配置、GLM Embedding 在线测试

### 状态管理与 API 客户端

- **状态管理**使用 TanStack Query 缓存服务端数据，并按 `src/api/query-keys.ts` 中的键标记缓存失效。React Context 中的 `AdminSessionContext` 和 `ToastContext` 分别管理会话和通知。退出登录时清空查询缓存。
- **API 客户端**（`src/api/client.ts`）将 JWT 存入 `sessionStorage`，过期后清除。发送请求时添加 `Authorization: Bearer <token>`，收到响应后解析 `{ code, message, data, request_id }`。遇到 `401` 时清理会话并跳转到登录页。

### 项目结构

```text
src/
  app/
    router.tsx         # 声明式路由与懒加载
    providers.tsx      # QueryClient 与 Context Provider 组装
  api/
    client.ts          # fetch 封装、JWT 注入与 ApiError 映射
    query-keys.ts      # 集中 TanStack Query Keys
    types.ts           # 后端管理端 DTO 类型定义
  auth/
    useAdminSession.ts # 管理员会话 Context 与 Hook
    RequireAdmin.tsx   # 路由鉴权守卫
  components/
    layout/            # AdminLayout（响应式侧边栏）、PageHeader
    data-display/      # DataTable<T>、StatusBadge
    feedback/          # ConfirmDialog、Toast、NotConnected
  pages/               # 按路由域组织的管理页面
  utils/               # 金额、时间与格式化工具
```

---

## 快速开始

```bash
npm install
npm run dev          # 启动开发服务器（默认 http://localhost:5173）
npm run typecheck    # TypeScript 类型检查
npm run lint         # ESLint 检查
npm run test         # Vitest 单元测试
npm run test:e2e     # Playwright E2E 测试
npm run check        # 完整检查：typecheck + lint + test + build
npm run build        # 生产构建（输出到 dist/）
```

---

## 相关仓库

| 仓库 | 定位 | 核心技术栈 |
| --- | --- | --- |
| **[SE_Admin](https://github.com/HuLunTunTao/SE_Admin)**（当前仓库） | 独立 Web 管理后台与 AI 审计台 | React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · TanStack Query |
| **[SE_Backend](https://github.com/HuLunTunTao/SE_Backend)** | 后端核心 API、AI Agent 与向量检索 | Bun · Elysia · Prisma · PostgreSQL / pgvector · Vercel AI SDK |
| **[SE_Frontend](https://github.com/HuLunTunTao/SE_Frontend)** | 学生端小程序 / H5 | Uni-app 3 · Vue 3 · TypeScript · SCSS |
| **[SE_ImageSearch](https://github.com/HuLunTunTao/SE_ImageSearch)** | 本地 Rust 识图搜索 Worker | Rust · `tract-onnx` · MobileCLIP-S1 · pgvector |
| *[altcha-pow-client-for-uniapp-mp-weixin](https://github.com/HuLunTunTao/altcha-pow-client-for-uniapp-mp-weixin)* | 微信小程序原生 ALTCHA PoW 求解组件 | Uni-app · WebAssembly · PBKDF2 / SHA-256 |
| *[go_email_service](https://github.com/HuLunTunTao/go_email_service)* | 校园邮箱验证码邮件发送微服务 | Go · Gin · SMTP |

<div align="center">
  <img src="./docs/images/icon-256.png" alt="禾易遗 Icon" height="88" />
  &nbsp;&nbsp;&nbsp;
  <img src="./docs/images/logo-banner.png" alt="中国农业大学 禾易遗 Logo" height="88" />
  <h1>禾易遗 · SE Admin</h1>
  <p><strong>中国农业大学校园二手交易平台独立 Web 管理后台（《软件工程》课程设计）</strong></p>
  <p>基于 React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + TanStack Query，提供全链路交易治理、AI 对话审计与 Embedding 在线调试</p>
  <p>
    <a href="#核心亮点与-ai-治理能力">核心亮点</a> ·
    <a href="#代表性界面演示">界面演示</a> ·
    <a href="./docs/pages-showcase.md">完整图集</a> ·
    <a href="#架构设计">架构设计</a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#相关仓库">相关仓库</a>
  </p>
</div>

---

## 项目简介

**SE Admin** 是「禾易遗」校园二手交易平台的独立 Web 管理后台，与学生端（`SE_Frontend`）完全解耦、由 Nginx 静态托管部署，直接对接 `SE_Backend` 的 `/api/v1/admin/*` 管理接口。

界面沿用统一的**纸墨设计系统**（暖纸色 `#fdfbf6` + 深墨字 `#1c1c1c` + CAU 品牌绿 `#00873c` + 大地金 `#a2622a`），既覆盖日常商品审核、用户处罚、订单争议裁决、模拟钱包/托管对账、COS 图片治理等平台运营能力，也深度整合了 **AI 对话审计**、**多供应商热配置**与 **GLM Embedding 在线测试台**。

---

## 核心亮点与 AI 治理能力

| 能力模块 | 核心功能与工程价值 |
| --- | --- |
| **🤖 AI 对话与工具调用全链路审计** | 按时间线回放学生端「问 AI」的真实会话；支持展开每一次 `AiAgentRun`，查看调用模型、LLM 轮次、具体执行的工具（如 `search_items`、`recommend_for_me`）入参、耗时与命中商品 ID，并可核查越界输入拒答（如拒绝无关角色扮演并引导回购物场景）。 |
| **🧬 GLM Embedding 在线测试台** | 内置智谱文本向量调试工具，可在后台实时输入测试文本并切换输出维度（256 / 512 / 1024 / 2048），即时查看生成耗时、Token 消耗、向量前 10 维预览与统计指标，全程由后端代调、前端零密钥暴露。 |
| **⚙️ AI 供应商与功能热配置** | 支持在管理台直接维护 OpenAI / Claude 兼容大模型供应商、测试连通性，并按业务场景（问 AI Agent / 发布文案生成等）动态配置激活状态与优先级，无需重启后端服务。 |
| **🖼️ 对象存储图片治理** | 集中检索所有 COS 直传图片的文件名、体积与业务引用次数，支持合规软删与一键恢复，与后端孤儿图片清理机制协同闭环。 |
| **📊 运营数据看板与趋势分析** | 支持按近 7 / 30 / 90 天或自定义时间段统计新增用户、新增商品、成交订单、活跃用户与 GMV，通过 Recharts 呈现多维趋势折线图与热门商品分类柱状图。 |
| **⚖️ 全链路风控与模拟资金对账** | 聚合「今日待办」与「案件中心」（邮箱申诉 / 商品举报 / 订单争议），串联私信取证、模拟钱包调账、全站流水、托管状态追踪与管理员操作审计日志。 |

---

## 代表性界面演示

> 以下实机截图基于真实业务备份数据，统计分析窗口取 2026-06-01 至 2026-06-30。更多登录、用户详情、订单状态、模拟钱包/托管、AI 拒答审计、私信取证与操作日志截图见 [**完整管理后台页面演示图集**](./docs/pages-showcase.md)。

### 1. 今日待办 & 运营统计分析

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/dashboard.png" alt="今日待办仪表盘" width="100%" />
      <br />
      <strong>今日待办与最近审核动态</strong><br />
      <sub>集中呈现平台概览指标、待处理审核/申诉/举报/争议计数与最近操作日志</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/analytics.png" alt="统计分析看板" width="100%" />
      <br />
      <strong>多维运营统计与分类分布</strong><br />
      <sub>自定义时段筛选，展示新增用户/商品、成交订单、活跃用户、GMV 趋势及分类柱状图</sub>
    </td>
  </tr>
</table>

### 2. AI 对话审计 & AI 供应商热配置

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/ai-tools.png" alt="AI 对话与工具调用审计" width="100%" />
      <br />
      <strong>AI Agent 工具调用审计</strong><br />
      <sub>展开 Run 详情即可核验 <code>search_items</code> 耗时（142ms）、中文参数与返回的在售商品</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/ai-config-v2.png" alt="AI 提供商热配置与连通性测试" width="100%" />
      <br />
      <strong>AI 提供商热配置与连通性测试</strong><br />
      <sub>配置 OpenAI 兼容模型、视觉/工具开关及业务绑定（问 AI / 标题生成），在线测通延迟 703ms 且零明文密钥</sub>
    </td>
  </tr>
</table>

### 3. GLM 向量在线测试 & COS 图片治理

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/demo/embedding-result.png" alt="GLM Embedding 向量测试台" width="100%" />
      <br />
      <strong>智谱 GLM Embedding 在线测试台</strong><br />
      <sub>输入台灯场景描述，返回 1024 维向量预览、耗时（218ms）与 Token 统计，无密钥暴露</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/demo/images.png" alt="COS 图片治理列表" width="100%" />
      <br />
      <strong>COS 对象存储图片治理</strong><br />
      <sub>可视化核查图片缩略图、文件名、大小、上传者与引用计数，支持软删与恢复</sub>
    </td>
  </tr>
</table>

> 📂 **查看全部 25+ 管理后台页面**：含管理员登录、案件中心与邮箱申诉凭证审核、AI 对话列表与越界拒答审计、系统设置（分类与违禁词）、在售商品/用户/订单详情、模拟钱包/全站流水/托管账户、私信取证与操作日志，见 [**`docs/pages-showcase.md`**](./docs/pages-showcase.md)。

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

### 整体与运行时配置

- **独立 SPA 部署**：构建产物由 Nginx 静态托管，支持 SPA History 回退。
- **运行时配置分离**：通过 `public/config.yaml` 动态加载 `api_base_url`，无需重新构建即可切换后端环境；开发环境由 Vite 代理 `/api` 解决跨域。

### 路由与守卫（`src/app/router.tsx`）

所有业务页通过 `React.lazy()` 懒加载并由 `RequireAdmin` 守卫保护（未登录跳转 `/login`，系统无管理员时引导 `/setup/bootstrap`）：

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

- **分层状态管理**：服务端异步数据由 **TanStack Query**（`src/api/query-keys.ts`）统一缓存与失效；客户端全局会话与通知由轻量级 React Context（`AdminSessionContext`、`ToastContext`）维护，登出时自动清空 Query 缓存。
- **统一 API 封装**（`src/api/client.ts`）：JWT 存于 `sessionStorage` 并按过期时间自动清理；自动注入 `Authorization: Bearer <token>`，统一解包后端 `{ code, message, data, request_id }` 信封，遇到 `401` 自动清理会话并跳转登录。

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

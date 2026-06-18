<div align="center">
  <img src="./docs/images/icon-256.png" alt="SE Admin logo" height="96">
  <h1>SE Admin</h1>
  <p>校园二手交易平台管理后台，基于 React 19 + TypeScript + Vite + Tailwind CSS</p>
</div>

## 技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| UI 框架 | React 19 + React DOM | 函数组件 + Hooks |
| 语言 | TypeScript | 严格类型检查 |
| 构建工具 | Vite 8.x | 开发服务器端口 5173 |
| 样式方案 | Tailwind CSS 4.x | 原子化样式 |
| 路由 | React Router DOM 7.x | 声明式路由 + 懒加载 |
| 服务端状态 | TanStack Query 5.x | 缓存、自动刷新、乐观更新 |
| 表单处理 | React Hook Form + Zod | 类型安全的表单校验 |
| 图标 | Lucide React | 矢量图标 |
| 测试 | Vitest + Playwright | 单元测试 + E2E |

## 开发

```bash
npm install
npm run dev          # 启动开发服务器
npm run typecheck    # TypeScript 类型检查
npm run lint         # ESLint 检查
npm run test         # 运行单元测试
npm run test:e2e     # 运行 E2E 测试
npm run check        # 完整检查：typecheck + lint + test + build
npm run build        # 生产构建
```

## 架构设计

### 整体架构

SE Admin 是一个独立的 React 19 单页应用（SPA），面向校园二手交易平台的管理员工作流。它与 SE_Frontend（Uni-app 小程序前端）完全解耦，独立部署，直接对接 SE_Backend 的 `/api/v1/admin/*` 接口。

运行时通过 `public/config.yaml` 动态加载 `api_base_url`，支持部署后无需重新构建即可切换后端地址。Vite 开发服务器将 `/api` 代理到生产后端，解决本地跨域问题。

### 页面结构与路由

路由定义在 `src/app/router.tsx` 中，采用声明式 `<Routes>`，所有业务页面通过 `React.lazy()` 按需加载，配合 `<Suspense>` 显示加载占位。

**路由层级：**

- `/login` — 管理员登录（公开）
- `/setup/bootstrap` — 初始管理员创建（公开）
- `/dashboard` — 今日待办（数据概览 + 待处理事项）
- `/items`、`/items/:itemId` — 商品列表与详情
- `/users`、`/users/:userId` — 用户列表与详情
- `/cases`、`/cases/appeals/:appealId`、… — 案件中心（申诉/举报/争议聚合）
- `/orders`、`/orders/:orderId` — 订单列表与详情
- `/finance/*` — 钱包、交易流水、托管管理
- `/evidence/*` — 图片治理、争议取证、AI 对话审计
- `/logs` — 操作日志
- `/analytics` — 统计分析
- `/admins` — 管理员管理
- `/settings/*` — 系统设置、AI 提供商配置、Embedding 测试

**路由守卫：** `RequireAdmin` 组件检查管理员认证状态，未登录跳转 `/login`，未创建管理员跳转 `/setup/bootstrap`。

### 组件设计

组件按功能域分层存放于 `src/components/`：

- **`layout/`** — `AdminLayout`（侧边栏 + 顶部栏 + Outlet 布局）、`PageHeader`（页面标题栏）
- **`data-display/`** — `DataTable<T>`（通用表格，支持列定义、分页、加载/空态/错误态）、`StatusBadge`（状态标签，内置所有业务状态到中文标签和颜色的映射）
- **`feedback/`** — `ConfirmDialog`（受控确认弹窗，支持强制填写操作原因）、`Toast`（全局通知容器）、`NotConnected`（"功能未接入"降级提示）

### 状态管理

采用 **"服务端状态由 TanStack Query 管理，客户端全局状态由 React Context 管理"** 的轻量级策略：

- **TanStack Query**：集中管理 Query Keys（`src/api/query-keys.ts`），页面使用 `useQuery` 拉取数据、`useMutation` 处理写操作，并在 `onSuccess` 中自动失效相关缓存。
- **`AdminSessionContext`**：维护 `token`、`profile`、`bootstrapMode`、`isAuthenticated`，提供 `login`、`logout`、`updateProfile` 方法。登出时自动清空 TanStack Query 缓存。
- **`ToastContext`**：全局 Toast 通知，支持四种类型，最多同时显示 5 条，3.5 秒自动消失。

### 认证与 API 客户端

- JWT 存于 `sessionStorage`，支持过期时间自动清理。
- `api/client.ts` 是对原生 fetch 的封装，自动注入 `Authorization: Bearer <token>`，收到 401 时自动清除会话并跳转登录页。
- 统一解析后端 JSON Envelope（`{ code, message, data, request_id }`），将 HTTP 错误映射为标准化的 `ApiError`。

### 测试策略

- **单元测试**：Vitest + jsdom，基础设施完备，推荐针对 `src/utils/format.ts`、`src/api/client.ts` 等纯函数编写测试。
- **组件测试**：`@testing-library/react` + `@testing-library/user-event`，推荐覆盖 `DataTable`、`StatusBadge`、`ConfirmDialog` 等展示/交互组件。
- **E2E 测试**：Playwright 已预留目录，推荐覆盖登录 → 仪表盘 → 商品审核 → 用户封禁 → 订单争议处理的完整工作流。

### 设计风格

采用"纸张/墨水"设计系统：暖色纸张底色（`#fdfbf6`）搭配深色墨迹文字（`#1c1c1c`），以 CAU 品牌绿（`#00873c`）和大地金（`#a2622a`）为点缀，营造沉稳的学术管理氛围。侧边栏在 `max-lg` 下收缩为图标模式，在 `max-sm` 下隐藏。

## 项目结构

```text
src/
  app/
    router.tsx         # 路由定义
    providers.tsx      # QueryClient 与 Context Provider 组装
  api/
    client.ts          # 封装 fetch + JWT 注入 + 错误映射
    query-keys.ts      # 集中 Query Key 定义
    types.ts           # 后端 DTO TypeScript 接口
  auth/
    useAdminSession.ts # AdminSession Context + Hook
    RequireAdmin.tsx   # 路由守卫
  components/
    layout/            # 布局组件
    data-display/      # 数据展示组件
    feedback/          # 反馈组件
  pages/               # 页面级组件（按路由结构组织）
  utils/               # 工具函数
  assets/              # 静态资源
```

## 相关仓库

- [SE_Backend](https://github.com/HuLunTunTao/SE_Backend) — 后端服务（Bun + Elysia + PostgreSQL）
- [SE_Frontend](https://github.com/HuLunTunTao/SE_Frontend) — 微信小程序前端（Uni-app + Vue 3）
- [SE_ImageSearch](https://github.com/HuLunTunTao/SE_ImageSearch) — 识图搜索组件（Rust + ONNX + MobileCLIP）

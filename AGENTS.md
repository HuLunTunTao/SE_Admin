# AGENTS.md — SE Admin

独立 React 管理后台，服务管理员工作流。

## 项目边界

- 本项目是独立 React Web 项目，不是 `SE_Frontend` Uni-app 的一部分。
- 不修改 `SE_Frontend/`、`SE_Backend/`、`docs/spec/`。
- 对接 `SE_Backend` 已实现的 `/api/v1/admin` 接口。
- 未实现的后端能力统一提示"当前功能未接入"。

## 技术栈

- React 19 + TypeScript + Vite
- React Router、TanStack Query、React Hook Form + Zod
- Lucide React 图标
- CSS Modules + 全局 CSS Variables
- Vitest + Playwright

## 验证命令

```bash
npm run dev        # 启动开发服务器
npm run typecheck  # TypeScript 类型检查
npm run lint       # ESLint
npm run test       # Vitest 单元测试
npm run build      # 生产构建
npm run check      # 完整检查
```

## 禁止操作

- 不修改后端接口
- 不增加后端 CORS
- 不部署
- 不提交或推送 Git（除非用户明确授权）
- 不使用 mock 数据伪造成功
- 不修改本地缓存假装完成治理操作

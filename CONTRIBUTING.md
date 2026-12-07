# 贡献指南（Contributing）

感谢你对 **Liquid Glass Uni** 的关注与贡献！无论是修复跨端 Bug、补充英文文档、优化着⾊器性能，还是新增测试用例，都非常欢迎提交 PR。

## 开发环境要求

- Node.js `>= 20.0.0`
- pnpm `>= 9.0.0`
- 如需调试微信小程序，请安装微信开发者工具（基础库 `>= 2.25.0`）

## 本地开发流程

```bash
# 1. 克隆并安装依赖
pnpm install

# 2. 构建核心 Web 产物 & 类型声明
pnpm build

# 3. 启动文档站查看实时交互效果
pnpm docs:dev

# 4. 启动 uni-app 演示工程验证多端编译
pnpm playground:dev:h5
pnpm playground:build:mp-weixin
```

## 提交 PR 前请确认

1. `pnpm typecheck` 通过（0 TypeScript 错误）
2. `pnpm test` 全部单测通过
3. `pnpm build:all`（Web 产物 + VitePress 文档 + uni-app H5 & 微信小程序编译）全部通过
4. 如修改了组件 Props / 导出 API，请同步更新 `docs/components/`、`skills/liquid-glass-uni/references/components-api.md` 并运行 `pnpm sync:llms`
5. 切勿在跨端源码中直接写死未做平台判断的 `window` / `document` / `uni` / `wx` 全局调用（需保证纯 Web 与 VitePress SSR 安全）

# AI Agent Skill 接入

由于 `liquid-glass-uni` 同时横跨 **uni-app 多端（H5 / App / 微信小程序）** 与 **纯 Vue 3 Web**，存在若干跨端约定（例如微信小程序的 `useGlassBackdrop()` + `.lg-paint`、`wxcomponents/glass-tabs` 注册、`vite.config.ts` 排除预构建、Android 返回键接管等）。

为了让你在使用 **Claude Code / Cursor / Codex / Antigravity** 等 AI Coding Agent 接入本库时**一次写对、不踩跨端坑**，本仓库直接内置了符合开放 Agent Skills 规范的技能包：

```text
skills/liquid-glass-uni/
├── SKILL.md                      # 核心接入工作流与跨端铁律
├── references/
│   ├── components-api.md         # 全量组件 Props / Events / Slots 速查
│   └── platform-checklist.md     # 微信小程序 / App / 纯 Web 避坑清单
└── scripts/
    └── check-setup.mjs           # 一键诊断用户项目配置的 Node 脚本
```

## 安装与使用 Skill

### 方式 A：通过 Skills CLI 安装（推荐）

```bash
npx skills add SENFJ/liquid-glass-uni
```

### 方式 B：直接拷贝到项目的 `.agent/skills/` 或 `.claude/skills/`

```bash
cp -R node_modules/liquid-glass-uni/skills/liquid-glass-uni .claude/skills/
```

## 接入诊断脚本

无论是你本人还是 AI Agent，都可以直接运行内置脚本自动体检当前项目配置（自动识别是 uni-app 还是纯 Vue 3 Web、检查 Vue 版本、`vite.config.ts`、`pages.json` 与微信小程序 `wxcomponents`）：

```bash
node skills/liquid-glass-uni/scripts/check-setup.mjs /path/to/your-project
```

## `llms.txt` 机器可读索引

本仓库同时提供 `scripts/generate-llms.mjs`，可一键将全部文档与 API 汇总为标准 [`llms.txt`](/llms.txt)，方便任意 AI 工具直接检索阅读。

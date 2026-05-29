<!-- ============================================================
  📘 CLAUDE.md 学习指南
  ============================================================
  这是整个 harness 的"大脑"。Claude 每次对话都会读取它。
  
  核心原则（来自 Anthropic 官方）：
  1. 控制在 100 行以内 —— 超过 80 行指令遵循度开始下降
  2. 每行都要通过"删掉它 Claude 会犯错吗？"的测试
  3. 低频知识放 Skills（按需加载），不要塞在这里
  4. 硬性约束放 Hooks（自动执行），不要靠 Claude 自觉
  5. 用 @path 语法引用外部文件，保持主文件精简
  
  HTML 注释（就像你现在看到的这些）会被 Claude 自动跳过，
  不占用 context 窗口。所以注释只有你能看到，Claude 看不到。
  ============================================================ -->

# 心境 Mindscape

AI 心灵指引工具 —— 为 20-35 岁城市青年提供有深度、不巴纳姆、有具体行动建议的塔罗式自我觉察对话（合规定位：自我觉察工具，非占卜算命）。

详细需求与设计见 @docs/PRD.md 与 @docs/DESIGN.md。

## 技术栈

- 框架：Next.js 16.2.6（App Router + Turbopack）
- 样式：Tailwind CSS v4（CSS-first config，无 tailwind.config.ts，用 @theme inline）
- 语言：TypeScript 5
- React：19.2
- 后端：Next.js API Routes + Server Actions + Prisma + PostgreSQL（生产：Neon 免费层；开发：SQLite）
- AI：DeepSeek API（流式 SSE）
- 鉴权：Auth.js v5 + 邮箱 Magic Link（Resend 免费层）
- 部署：Vercel Hobby（免费）+ Vercel GitHub 自动部署
- 包管理器：npm
- Node 版本：>= 20

@AGENTS.md  <!-- Next.js 16 破坏性变更警示，必读 -->


## 命令

- 启动开发：`npm run dev`（Turbopack）
- 构建：`npm run build`
- 启动生产：`npm start`
- 类型检查：`npx tsc --noEmit`
- 代码检查：`npm run lint`
- 抽牌脚本（仅本地调试，需 Python 3.10+）：`/opt/homebrew/bin/python3.13 .claude/skills/daman-ovo-0404-tarot-skill/scripts/draw.py --spread <name>`

## 目录结构

```
src/
  app/                    # Next.js App Router（页面 + 路由 + API）
    (marketing)/          # 首页 / 关于 / 政策 — 无需登录
    (app)/                # 抽牌 / 历史 / 解读 — 需登录
    api/                  # API Routes
  components/             # 可复用 UI 组件
    ui/                   # 基础组件（Button/Input/Card）
    tarot/                # 牌面、牌阵展示、洗牌动画
    reading/              # 解读结果渲染
  lib/                    # 业务逻辑
    tarot/                # 抽牌引擎（draw.ts / cards.ts / spreads.ts）
    ai/                   # DeepSeek 客户端 + Prompt 注入
    db/                   # Prisma client + 查询封装
  hooks/                  # 自定义 hooks
  types/                  # TS 类型定义
```

## 代码规范

<!-- ⬇️ 只写"Claude 默认不会做但你需要它做"的规则 -->
- 组件文件 PascalCase，工具文件 camelCase
- 所有导出使用 named export，禁止 default export
- 样式使用 Tailwind utility classes，避免自定义 CSS
- 错误处理：用户可见的操作必须有 loading + error 状态

<!-- ⬇️ @import 引用详细规范，按需加载不占常驻 context -->
@docs/conventions.md

## 工作流

<!-- ⬇️ 流程概要。详细说明在 @import 的文件里 -->
1. **需求** → /vibe-coding-prd 产出 PRD
2. **设计** → /web-design 产出 DESIGN.md + 代码
3. **实现** → 子 Agent 分工，原子化交付，每功能一 commit
4. **测试** → /qa 端到端测试
5. **审查** → /review 代码审查

@docs/workflow.md

## Git 规范

- commit 格式：`feat:` / `fix:` / `refactor:` / `style:` / `docs:` / `test:`
- 每个功能独立 commit，禁止一个 commit 混多个功能
- commit message 用中文描述，type 前缀用英文

## NEVER

- NEVER 使用 `any` 类型，必须定义明确的类型
- NEVER 在组件中直接调用 API，必须通过 hooks 或 service 层
- NEVER 硬编码颜色/字号/间距，必须使用 design token 或 Tailwind
- NEVER 提交 .env 文件或任何包含密钥的文件
- NEVER 使用 `git push --force`
- NEVER 删除你没有创建的文件，除非我明确要求
- NEVER 一次性重构超过 3 个文件，大重构必须分步进行
- NEVER 在用户可见文案中出现「占卜」「算命」「预测命运」「转运」「灵签」「风水」「宿命」— 一律换为「自我觉察」「心境映照」「心灵指引」「能量提示」「心理原型」
- NEVER 使用纯黑 `#000` 或纯白 `#FFF`，永远走 CSS 变量（见 DESIGN.md §2）
- NEVER 在写 Next.js 代码前忘了查 AGENTS.md 的破坏性变更提醒（v16 vs 训练数据）
- NEVER 跳过 SKILL.md 三原则：Presence-first / Agency-first / Non-clinical

## 压缩指令

<!-- ⬇️ 当 context 接近上限时，Claude 会自动压缩对话历史。
     这一节告诉它压缩时必须保留什么信息，防止"失忆" -->
当执行 /compact 或自动压缩时，必须保留：
- 当前正在开发的功能及其验收标准
- 已完成和未完成的任务列表
- 已知的 bug 或待修复问题
- 关键的架构决策和原因

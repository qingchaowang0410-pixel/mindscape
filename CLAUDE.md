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

# [项目名称]

<!-- ⬆️ 改成你的项目名。一句话描述帮 Claude 理解上下文 -->
[一句话描述：这个产品为谁解决什么问题]

## 技术栈

<!-- ⬇️ 每次开新项目时填写。Claude 根据这里选择技术方案 -->
- 框架：[React / Vue / Next.js / Nuxt / 纯 HTML]
- 样式：[Tailwind CSS / CSS Modules / UnoCSS]
- 语言：[TypeScript / JavaScript]
- 后端：[Node.js / Supabase / Firebase / 无]
- 包管理器：[npm / pnpm / bun]
- Node 版本：[>=18]

## 命令

<!-- ⬇️ 关键！Claude 无法猜到你的命令。写错/不写 = 浪费 context 反复试错 -->
- 启动开发：`npm run dev`
- 构建：`npm run build`
- 类型检查：`npx tsc --noEmit`
- 代码检查：`npx eslint .`
- 格式化：`npx prettier --write .`
- 测试：`npm test`

## 目录结构

<!-- ⬇️ 只列关键目录。Claude 可以自己读文件树，不需要列每个文件 -->
```
src/
  components/   # 可复用 UI 组件
  pages/        # 页面路由
  hooks/        # 自定义 React/Vue hooks
  utils/        # 纯函数工具
  types/        # TypeScript 类型定义
  styles/       # 全局样式
  assets/       # 静态资源（图片、字体）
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

<!-- ⬇️ 这是最重要的部分之一！明确的禁止清单比模糊的"要注意"有效 10x
     来自得物实践：写了 NEVER 列表后，Claude 违规率从 ~15% 降到 <2% -->
- NEVER 使用 `any` 类型，必须定义明确的类型
- NEVER 在组件中直接调用 API，必须通过 hooks 或 service 层
- NEVER 硬编码颜色/字号/间距，必须使用 design token 或 Tailwind
- NEVER 提交 .env 文件或任何包含密钥的文件
- NEVER 使用 `git push --force`
- NEVER 删除你没有创建的文件，除非我明确要求
- NEVER 一次性重构超过 3 个文件，大重构必须分步进行

## 压缩指令

<!-- ⬇️ 当 context 接近上限时，Claude 会自动压缩对话历史。
     这一节告诉它压缩时必须保留什么信息，防止"失忆" -->
当执行 /compact 或自动压缩时，必须保留：
- 当前正在开发的功能及其验收标准
- 已完成和未完成的任务列表
- 已知的 bug 或待修复问题
- 关键的架构决策和原因

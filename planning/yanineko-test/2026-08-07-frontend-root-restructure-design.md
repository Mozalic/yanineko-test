# 前端根目录与本地归档重构设计

- 日期：2026-08-07
- 状态：已批准
- 目标分支：`feat/yanineko-quiz-phase1`
- 最终工作目录：`D:\Project\Codex\Yanineko`

## 决策摘要

仓库改为单一 React + TypeScript + Vite 前端项目，应用直接位于 Git 仓库根目录。Git 跟踪前端源码、配置、测试、依赖清单与锁文件、策划资料和最终发布素材；研究输入、历史评审、过程素材、依赖安装树、构建产物和本机状态不再跟踪。

非代码资料中只保留两类受跟踪内容：

1. `planning/` 下的产品策划，以及版权、来源和最终素材溯源等发布策划记录。
2. `public/generated/` 下实际参与构建、经过审计的最终发布素材。

根级 `README.md`、`AGENT.md`、`AGENTS.md` 和 `.gitignore` 作为仓库正常协作所必需的元数据继续跟踪。

## 目标与非目标

### 目标

- 从仓库根目录直接执行 `npm ci`、`npm run dev`、测试、构建和发布审计。
- 消除 `app/` 包装层和根级/应用级重复 README、`.gitignore`。
- 将本地研究和过程资料集中到被忽略的 `.archive/`。
- 只保留一套活跃路径说明，避免新协作者继续使用 `app/...`。
- 保留最终发布素材的版权、来源和哈希溯源，但将这些记录归入发布策划。
- 将完成的功能分支安全快进到 `main`，使主工作目录成为实际开发目录。

### 非目标

- 不改变产品功能、路由、计分、文案、视觉、素材内容或公开发布状态。
- 不引入 monorepo、workspace、第二个应用、后端、账号或部署配置。
- 不重写 Git 历史，也不删除功能分支。
- 不把 `reference/` 中的第三方研究素材迁入运行时或发布目录。

## 目标目录

```text
Yanineko/
├─ src/                         # 前端源码与共置测试，tracked
├─ public/
│  └─ generated/               # 最终发布素材，tracked
├─ scripts/                     # 平衡与发布审计脚本，tracked
├─ planning/                    # 产品与发布策划，tracked
│  ├─ yanineko-test/
│  │  ├─ INTEGRATED_PLAN.md
│  │  └─ archive/              # 被替代的历史策划，仍 tracked
│  └─ release/
│     ├─ COPYRIGHT.md
│     ├─ SOURCES.md
│     ├─ ASSET_MANIFEST.md
│     └─ generated-assets/
├─ .archive/                    # 本地归档，ignored
│  ├─ research/                 # 研究说明、第三方审阅素材、身份参考
│  ├─ history/                  # 历史计划、评审、交接与旧工具入口
│  └─ process/                  # 生成候选、验收截图、报告、日志等
├─ package.json
├─ package-lock.json
├─ index.html
├─ vite.config.ts
├─ vitest.config.ts
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ eslint.config.js
├─ README.md
├─ AGENT.md
├─ AGENTS.md
└─ .gitignore
```

`.archive/` 只存在于当前本机，不会随 clone、fetch 或 checkout 恢复。执行 `git clean -X` 会删除其中内容，因此它不是备份方案。

## 文件迁移规则

### 应用提升到根目录

以下内容保持内部结构不变，从 `app/` 提升到仓库根：

- `app/src/` → `src/`
- `app/public/` → `public/`
- `app/scripts/` → `scripts/`
- `app/index.html` → `index.html`
- `app/package.json`、`app/package-lock.json` → 根目录
- Vite、Vitest、TypeScript、ESLint 配置 → 根目录

`app/node_modules/` 和 `app/dist/` 不作为 Git 文件迁移。根目录通过锁文件重新安装依赖并重新构建；最终只保留被忽略的根级 `node_modules/` 与 `dist/`。

### 策划与发布记录

- 当前业务基线保留在 `planning/yanineko-test/`。
- 被替代的策划移入 `planning/yanineko-test/archive/`，继续由 Git 跟踪并标明替代关系。
- `reference/COPYRIGHT.md`、`reference/SOURCES.md`、`reference/ASSET_MANIFEST.md` 移入 `planning/release/`。
- `docs/generated-assets/` 移入 `planning/release/generated-assets/`。
- 所有活跃引用更新为根级 `src/`、`public/`、`scripts/`、`dist/` 路径。

### 本地忽略归档

- `reference/` 中除上述发布记录外的文字研究与本地二进制输入移入 `.archive/research/`。
- `docs/superpowers/`、`docs/reviews/` 移入 `.archive/history/docs/`。
- `.superpowers/` 中的过程文件移入 `.archive/process/superpowers/`。
- `HANDOVER.md` 与 `CLAUDE.MD` 的仍有效内容先合并进 `README.md` 或 `AGENT.md`，原文件再移入 `.archive/history/root/`。
- `app/README.md` 的有效工程说明合并进根 `README.md`，不保留第二份活跃 README。
- 历史文档中的旧 `app/...` 路径保持原样，因为它们记录的是当时真实结构；活跃路径扫描明确排除 `.archive/`。

## `.gitignore` 边界

至少忽略：

```gitignore
/node_modules/
/dist/
/coverage/
/.vite/
/.vitest/
*.tsbuildinfo
*.log
.env
.env.*
!.env.example
/.archive/
/.worktrees/
/.superpowers/
.DS_Store
Thumbs.db
```

不得忽略 `planning/`、`public/generated/`、`package-lock.json`、测试或构建配置。

## Git 与工作树迁移策略

1. 在现有功能工作树中确认分支、状态和受忽略文件清单，任何意外改动都会中止迁移。
2. 记录最终发布素材和需要保留的本地归档文件数量与哈希，防止跨工作树转移时漏失。
3. 在 `feat/yanineko-quiz-phase1` 上完成纯结构迁移和活跃文档更新；不混入功能改动。
4. 在功能工作树根目录安装依赖并运行全部自动化门禁。
5. 提交结构迁移后，将主工作区的 `main` 以 `--ff-only` 快进到该提交；若不能快进则停止，不自动合并或变基。
6. 将功能工作树中的 `.archive/` 复制到主工作区的 `.archive/`，比较文件数量和哈希后才允许清理源工作树。
7. 在 `D:\Project\Codex\Yanineko` 根目录重新安装依赖并再次运行关键门禁。
8. 只有在主工作区验证通过、归档核对无误且工作树目标路径精确确认后，才移除旧链接工作树。功能分支保留。

## 路径与文档更新

必须更新以下活跃文件中的 `app/...`、`cd app` 和 `../...` 引用：

- 根 `README.md`
- `AGENT.md` 与 `AGENTS.md` 中的目录/命令说明
- 合并后的工程说明
- `planning/release/` 下的来源、版权、资产清单与生成资产记录
- 被忽略但仍需本机执行的研究辅助脚本

历史计划、评审和报告在进入 `.archive/` 后不批量改写。

## 安全与失败处理

- 不使用 `git reset --hard`、历史重写或宽泛递归删除。
- 迁移前后都检查工作树状态；碰到未提交文件、目标重名或来源缺失即停止。
- `public/generated/` 与 `.archive/` 严格区分：前者是受测试保护的发布输入，后者是本机研究和过程资料。
- 在确认 `.archive/` 副本完整前，不移除旧工作树，也不清理其中的忽略文件。
- 仅删除可由锁文件或构建命令重建的旧 `node_modules/`、`dist/`、缓存和日志。
- Vite 提升到根目录后，不对公网绑定开发服务器；发布审计继续拒绝研究目录、官网域名、官方文件名和登记研究素材哈希。

## 验证方案

从新仓库根目录运行：

```powershell
npm ci
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git status --short --branch
```

附加结构检查：

- `git ls-files` 不再包含 `app/`、`reference/`、`docs/`、`.archive/`、`HANDOVER.md` 或 `CLAUDE.MD`。
- `git ls-files` 必须包含 `src/`、`public/generated/`、`planning/`、工程配置和锁文件。
- `git check-ignore -v` 必须证明 `.archive/`、`node_modules/`、`dist/`、缓存和日志会被忽略。
- 活跃文件扫描不得残留 `app/...`、`cd app` 或错误的父目录链接。
- 资产审计必须继续验证 18 个最终发布素材及其尺寸、格式和哈希契约。
- `main` 必须通过 `--ff-only` 到达已验证提交，主工作区根目录可直接执行 npm 命令。

## 验收标准

- `D:\Project\Codex\Yanineko\package.json` 存在，`app/` 不再存在。
- 根目录测试、lint、构建和发布审计全部通过。
- Git 只跟踪应用、必要仓库元数据、策划/发布记录和最终发布素材。
- 研究、历史和过程文件在本机 `.archive/` 中完整保留且被忽略。
- `main` 指向经过验证的结构迁移提交，归档核验完成后旧链接工作树已安全移除。

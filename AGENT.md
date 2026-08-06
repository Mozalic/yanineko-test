# Yanineko 测试项目协作说明

## 当前阶段

本仓库已经进入一期本地实现阶段，`app/` 中是可运行的 React/Vite 静态应用，不再是“只有策划案”的空仓库。当前产品是单一 B「烟灰缸现场」风格：12 题、6 个计分维度、8 个常规结局、3 个隐藏结局和 4 种语言。

产品与计分基线来自已批准的 [INTEGRATED_PLAN.md](./planning/yanineko-test/INTEGRATED_PLAN.md) v1.1；后续批准的 [B 风格重制计划](./docs/superpowers/plans/2026-08-05-ashtray-ui-redesign.md)、[Debug 与美术刷新计划](./docs/superpowers/plans/2026-08-06-debug-art-refresh.md) 和 [六维/海报/移动端计划](./docs/superpowers/plans/2026-08-06-profile-poster-mobile-refresh.md) 覆盖了早期“双主题”等已经废弃的视觉设想。以当前代码、测试和 [HANDOVER.md](./HANDOVER.md) 为现状权威。

当前版本只获准用于本地、非商业、非官方同人原型。自动化通过不代表允许公开发布；IP/衍生作品许可和四语言人工审校仍是硬闸门。

## 开始工作前

1. 读 [HANDOVER.md](./HANDOVER.md)，确认当前分支、最近完成项、真正待办和验证记录。
2. 读 [README.md](./README.md) 与 [app/README.md](./app/README.md)，了解运行方式、资产契约和验收命令。
3. 涉及产品、题目或计分时读 `planning/yanineko-test/INTEGRATED_PLAN.md`；早期 `YANINEKO_TEST_PLAN.md` 只保留历史背景。
4. 涉及角色、内容安全或素材时读 [reference/SOURCES.md](./reference/SOURCES.md)、[reference/COPYRIGHT.md](./reference/COPYRIGHT.md) 和 [生成资产记录](./docs/generated-assets/ashtray-ui-assets.md)。
5. 先运行 `git status --short --branch`。工作树可能包含用户或上一位协作者尚未提交的改动，必须保留并在其上继续。

## 目录与权威文件

- `app/`：可运行应用。所有 npm 命令从这里执行。
- `app/src/core/`：无 UI 依赖的题库、计分、隐藏结局、匹配、比较和平衡逻辑。
- `app/src/pages/`：首页、答题页和结果页。
- `app/src/debug/`：由 URL 驱动的结局预览；不得写入真实答题或结果状态。
- `app/src/i18n/messages/`：`zh-CN`、`zh-TW`、`ja-JP`、`en` 四语言消息。
- `app/src/artwork.ts`：首页和 11 个结局插画的唯一运行时映射。
- `app/src/uiAssets.ts`：墙面、首页/结果装饰和两张分享框的唯一运行时映射。
- `app/src/share/`：分享文字、Canvas 分享卡、素材加载与失败回退。
- `app/public/generated/`：唯一允许进入运行时和构建产物的媒体目录。
- `app/scripts/audit-dist.mjs`：构建产物发布边界审计。
- `docs/generated-assets/`：生成提示、源文件元数据、归一化方式和发布状态。
- `docs/superpowers/`：已批准设计与实施计划的历史记录；不要把未勾选的旧计划机械地当成当前待办。
- `reference/`：只读研究输入、来源和版权记录。第三方原图、Logo、CSS、主视觉和参考站资产不得进入 `app/public` 或 `app/dist`。
- `.superpowers/`：设计/素材过程文件，不是运行时资源，也不得进入发布包。

## 当前不可破坏的产品契约

- 保持 12 题、D/F/E/C/B/O 六维、8 个常规结局和 3 个隐藏结局；四语言对同一答案序列必须返回同一结果 ID。
- 保持本地草稿/结果恢复、邀请对比、Web Share/复制/下载回退、原生 radio/fieldset/legend、键盘完成、可见焦点、44px 触控目标和 `prefers-reduced-motion`。
- UI 只有 B「烟灰缸现场」单主题。不要恢复主题 store、主题持久化、Q12 解锁或双主题切换。
- 答题页不再加载装饰图；`decor-quiz-anime-v2.png` 是退役资产，发布审计必须拒绝它。
- 结果页的六维列表显示真实数值，雷达图只作同一数据的可视化；Debug 预览使用规范画像，不能全为零，也不能污染保存结果。
- Debug 只在 `?debug=1` 时出现。直链格式为 `/:locale/result?debug=1&ending={resultId}`；合成结局禁止生成邀请链接。
- 简体中文角色名当前为“尼古喵喵”“嗑药猫”“酒精猫”；繁体对应“嗑藥貓”“酒精貓”。修改名称时同步角色名、替代文本、页面测试和四语言完整性测试。
- Yani 当前主视觉表现成年角色吸烟及满溢烟灰缸；Yaku 当前主视觉表现成年角色滥用无标识止痛药后的失控后果。不得加入品牌、药名、剂量、服用步骤、美化表达或未成年人。

## 素材与版权边界

- 官方角色图只可作为忽略目录 `reference/**/assets/` 中的身份研究输入，不得复制到运行时或构建产物。
- 新的角色/场景位图使用内置 ImageGen，从零生成；需要保留精确提示、输入说明、源 PNG 路径/字节/SHA-256、最终文件字节/SHA-256 和独立视觉检查结果。
- 角色身份参考只能用于脸型、发型、耳朵、体型和服装锚点；不得复制官方姿势、构图、线稿或主视觉布局。
- 具象烟蒂、烟灰、烟灰缸、杯底渍和焦痕必须来自预生成位图，不得用 CSS、SVG 或 Canvas 拼装。数据雷达图可以使用 SVG。
- 妹子是未成年角色，必须保持非性化，且不得参与烟草、酒精或药物滥用行为。
- 三条声明必须保持直接可见并进入分享卡：18+ 内容提示；吸烟、过量饮酒和滥用药物有害健康；非官方同人/非医学诊断说明。
- 所有生成角色图仍是衍生/同人素材，状态为 `Internal-only pending rights clearance`。没有授权或明确二创路线时不得公开部署。

## 实现工作流

1. 在 `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1` 内工作；不要假定主工作区与此分支相同。
2. 行为或 bugfix 先写失败测试并观察预期失败，再做最小实现并观察通过。
3. 题目、计分或结果画像变更必须重新运行日常、CI 等价和发布级平衡检查；完整命令见 [app/scripts/balance.md](./app/scripts/balance.md)。
4. 本地化变更必须保持消息 ID 集合与占位符一致，不把某一语言硬编码进计分逻辑。
5. 资产变更先在 ignored staging 路径检查原图，再更新发布文件、哈希契约、生成记录、来源清单和版权边界。
6. 任何运行时媒体路径只从 `ARTWORKS` 或 `UI_ASSETS` 获取，不在组件里拼接文件名。
7. 保持纯静态架构。未经明确批准，不新增后端、账号、云同步、排行榜、埋点、广告或用户画像。
8. 完成一个可交接批次后同步更新 `HANDOVER.md` 和相关 README，不让旧计划状态覆盖代码事实。

## 开发与验证命令

首次安装和开发：

```powershell
cd app
npm ci
npm run dev
```

生产预览：

```powershell
cd app
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

提交前必须使用全新进程运行：

```powershell
cd app
npm test
npm run lint
npm run build
npm run audit:dist
cd ..
git diff --check
git status --short --branch
```

`npm test` 默认有一个发布级 `4^12` 穷举测试被有意跳过；需要公开发布候选时按 `app/scripts/balance.md` 设置 `BALANCE_RELEASE=1` 运行，不得把该跳过误报成未知失败。

浏览器至少检查 360×800、768×1024 和 1280×720：首页、未选/已选答题、常规/隐藏/对比结果、Debug 结局、键盘焦点、减少动画，以及 3:4/9:16 下载图。确保无横向滚动、长文本不溢出、图片不遮正文、控制台无错误。

## 内容语气

目标是“脏乱、嘴硬、荒诞，但不恶意”的成人向轻喜剧。吐槽落在虚构角色处境和生活失控上，不羞辱真实群体，不把烟草、酒精或药物滥用写成值得模仿的生活方式；结果页最后给用户一点能笑着接住自己的余地。

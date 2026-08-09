# Yanineko 测试项目协作说明

## 当前阶段

本仓库根目录是可运行的 React/Vite 静态应用，不再是“只有策划案”的空仓库。当前产品是单一 B「烟灰缸现场」风格：12 题、6 个计分维度、8 个常规结局、3 个隐藏结局和 4 种语言；有效语言路由共享一个带原创猫爪徽章、当前语言首页链接和 GitHub 仓库入口的顶部 banner。

产品与计分基线来自已批准的 [INTEGRATED_PLAN.md](./planning/yanineko-test/INTEGRATED_PLAN.md) v1.1。早期策划保留在 `planning/yanineko-test/archive/`，不得覆盖当前代码、测试和活跃基线；以当前代码、测试、根 [README.md](./README.md) 与本文件为工程现状权威。

当前版本只获准用于本地、非商业、非官方同人原型。自动化通过不代表允许公开发布；IP/衍生作品许可和四语言人工审校仍是硬闸门。

## 开始工作前

1. 读 [README.md](./README.md)，了解根级运行方式、资产契约和验收命令。
2. 涉及产品、题目或计分时读 `planning/yanineko-test/INTEGRATED_PLAN.md`；`planning/yanineko-test/archive/` 只保留历史背景。
3. 涉及角色、内容安全或素材时读 [SOURCES.md](./planning/release/SOURCES.md)、[COPYRIGHT.md](./planning/release/COPYRIGHT.md)、[ASSET_MANIFEST.md](./planning/release/ASSET_MANIFEST.md) 和 [生成资产记录](./planning/release/generated-assets/ashtray-ui-assets.md)。
4. 先运行 `git status --short --branch`。工作树可能包含用户或上一位协作者尚未提交的改动，必须保留并在其上继续。

## 目录与权威文件

- 仓库根目录：可运行应用；所有 npm 命令从这里执行。
- `src/core/`：无 UI 依赖的题库、计分、隐藏结局、匹配、比较和平衡逻辑。
- `src/pages/`：首页、答题页和结果页。
- `src/debug/`：由 URL 驱动的结局预览；不得写入真实答题或结果状态。
- `src/i18n/messages/`：`zh-CN`、`zh-TW`、`ja-JP`、`en` 四语言消息。
- `src/artwork.ts`：首页和 11 个结局插画的唯一运行时映射。
- `src/uiAssets.ts`：墙面、站点徽章、首页/结果装饰和两张分享框的唯一运行时映射。
- `src/share/`：分享文字、Canvas 分享卡、素材加载与失败回退。
- `public/generated/`：唯一允许进入运行时和构建产物的媒体目录。
- `scripts/audit-dist.mjs`：构建产物发布边界审计。
- `planning/yanineko-test/`：当前业务基线、活跃结构计划和被替代策划归档。
- `planning/release/`：版权、来源、资产哈希、生成提示、源文件元数据、归一化方式和发布状态。
- `.archive/research/`、`.archive/history/`、`.archive/process/`：被 Git 忽略的本机研究、历史与过程材料，只用于内部追溯，永不作为运行时或发布输入；`git clean -X` 会删除它们。

## 当前不可破坏的产品契约

- 保持 12 题、D/F/E/C/B/O 六维、8 个常规结局和 3 个隐藏结局；四语言对同一答案序列必须返回同一结果 ID。
- 保持本地草稿/结果恢复、邀请对比、邀请链接复制、结果图下载、原生 radio/fieldset/legend、键盘完成、可见焦点、44px 触控目标和 `prefers-reduced-motion`。
- UI 只有 B「烟灰缸现场」单主题。不要恢复主题 store、主题持久化、Q12 解锁或双主题切换。
- 全站顶部 banner 的标题复用当前语言 `app.title`，站点链接回到当前语言首页并保留查询参数；GitHub 入口固定指向 `https://github.com/Mozalic/yanineko-test`，徽章只从 `UI_ASSETS.siteBadge` 获取。
- 答题页不再加载装饰图；`decor-quiz-anime-v2.png` 是退役资产，发布审计必须拒绝它。
- 结果页的六维列表显示真实数值，Recharts SVG 雷达图只作同一数据的本地化可视化；Debug 预览使用规范画像，不能全为零，也不能污染保存结果。
- Debug 只在 `?debug=1` 时出现。直链格式为 `/:locale/result?debug=1&ending={resultId}`；合成结局禁止生成邀请链接。
- 简体中文角色名当前为“尼古喵喵”“嗑药猫”“酒精猫”；繁体对应“嗑藥貓”“酒精貓”。修改名称时同步角色名、替代文本、页面测试和四语言完整性测试。
- Yani 当前主视觉表现成年角色吸烟及满溢烟灰缸；Yaku 当前主视觉表现成年角色滥用无标识止痛药后的失控后果。不得加入品牌、药名、剂量、服用步骤、美化表达或未成年人。

## 素材与版权边界

- 官方角色图只可作为忽略目录 `.archive/research/reference/**/assets/` 中的身份研究输入，不得复制到运行时、Git 或构建产物。
- 新的角色/场景位图使用内置 ImageGen，从零生成；需要在 `planning/release/` 保留精确提示、输入说明、源 PNG 路径/字节/SHA-256、最终文件字节/SHA-256 和独立视觉检查结果。
- 角色身份参考只能用于脸型、发型、耳朵、体型和服装锚点；不得复制官方姿势、构图、线稿或主视觉布局。
- 具象烟蒂、烟灰、烟灰缸、杯底渍和焦痕必须来自预生成位图，不得用 CSS、SVG 或 Canvas 拼装。数据雷达图可以使用 SVG。
- 妹子是未成年角色，必须保持非性化，且不得参与烟草、酒精或药物滥用行为。
- 结果图只提供一张 1080×1920 竖版：主视觉保持最大占比，并与下方档案卡共同使用测试页风格的粗边框、内边距和硬阴影；档案卡保留角色名、结果标题、本地化描述、融合式回流二维码和三条声明。二维码目标由 `VITE_RESULT_CARD_RETURN_URL` 配置，空值回退到当前语言首页。
- 三条声明必须保持直接可见并进入结果图：18+ 内容提示；吸烟、过量饮酒和滥用药物有害健康；非官方同人/非医学诊断说明。
- 所有生成角色图仍是衍生/同人素材，状态为 `Internal-only pending rights clearance`。没有授权或明确二创路线时不得公开部署。

## 实现工作流

1. 从当前仓库根目录工作；开始前运行 `git status --short --branch`，确认当前分支和工作树状态，不要依赖固定的本机 worktree 路径。
2. 行为或 bugfix 先写失败测试并观察预期失败，再做最小实现并观察通过。
3. 题目、计分或结果画像变更必须重新运行日常、CI 等价和发布级平衡检查；完整命令见 [scripts/balance.md](./scripts/balance.md)。
4. 本地化变更必须保持消息 ID 集合与占位符一致，不把某一语言硬编码进计分逻辑。
5. 资产变更先在忽略的 `.archive/research/` 检查原图，再更新发布文件、哈希契约、生成记录、来源清单和版权边界。
6. 任何运行时媒体路径只从 `ARTWORKS` 或 `UI_ASSETS` 获取，不在组件里拼接文件名。
7. 保持纯静态架构。未经明确批准，不新增后端、账号、云同步、排行榜、埋点、广告或用户画像。
8. 完成一个可交接批次后同步更新根 `README.md`、本文件和相关 `planning/release/` 记录，不让旧计划状态覆盖代码事实。

## 开发与验证命令

首次安装和开发：

```powershell
npm ci
npm run dev
```

生产预览：

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

提交前必须使用全新进程从仓库根目录运行：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git status --short --branch
```

`npm test` 默认有一个发布级 `4^12` 穷举测试被有意跳过；需要公开发布候选时按 `scripts/balance.md` 设置 `BALANCE_RELEASE=1` 运行，不得把该跳过误报成未知失败。

浏览器至少检查 360×800、768×1024 和 1280×720：首页、未选/已选答题、常规/隐藏/对比结果、Debug 结局、键盘焦点、减少动画，以及唯一的 9:16 下载图和二维码回流地址。确保无横向滚动、长文本不溢出、图片不遮正文、控制台无错误。

## 内容语气

2026-08-09 起按用户要求改为成人向恶搞喜剧：文案走互联网群聊语感，高梗浓度（网络 meme、地狱笑话、黑色幽默、低俗直球笑料），吸烟、饮酒、药物滥用是本 IP 的笑料本体，直接写不遮掩。结果文案落点是笑点，禁止劝解、指导用户行为，禁止升华或温情收尾，禁止「不是…而是」式书面腔。

不可动摇的硬红线：吐槽只落在虚构角色身上，不涉真实人物、真实事件、民族/地域/性别/残障群体或政治；不出现真实品牌、药名、剂量、获取方式或使用教程；妹子是未成年角色，不碰烟酒药、不性化、不开黄腔；哈妹猫的擦边停在整活层面，无露骨性描写；三条声明（18+ 提示、健康警示、非官方同人说明）与免责文案逐字保留并被测试钉死。

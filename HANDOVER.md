# Yanineko 本地原型交接

- 更新日期：2026-08-07（Asia/Hong_Kong）
- 活动工作树：`D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1`
- 活动分支：`feat/yanineko-quiz-phase1`
- 本轮收尾前基线：`dd2e880138a442091a4d3dac9fe61da7a8d2dbe2`（`Restore repeater character identities`）
- 本轮实现提交：`f9f0265`（`Update Yani and Yaku character visuals`）

这份文档记录相对上述基线的当前实现状态和本轮收尾内容。收尾提交完成后，该分支相对本地 `main` 为 0 behind / 80 ahead；仓库没有配置 remote 或 upstream。接手时仍应先运行 `git status --short --branch` 与 `git log --oneline -12`，不要假定工作树一定干净或 HEAD 永远等于这里记录的提交。

## 一句话状态

一期本地静态原型已经可运行：产品逻辑、四语言、B「烟灰缸现场」UI、Debug 全结局预览、六维雷达、分享卡和发布边界测试均已实现。当前真正阻止公开发布的不是代码缺口，而是角色/IP 衍生作品许可、四语言真人终审和完整发布级人工验收。

## 已完成的产品能力

- 首页、12 题答题流和结果页；桌面双栏、移动单列。
- D/F/E/C/B/O 六维计分，8 个常规角色结局和 3 个隐藏结局。
- 相同答案在 `zh-CN`、`zh-TW`、`ja-JP`、`en` 返回同一结果 ID。
- 本地草稿和结果恢复；重新测试；邀请链接与两位住民兼容度比较。
- 隐藏结局优先级、并列规则、结果可达性和固定种子平衡检查。
- URL Debug 结局预览：`?debug=1&ending={resultId}`，覆盖全部 11 个结局。
- Debug 合成结果使用规范六维画像，不写 answers、draft、outcome、invitation 或 localStorage；预览时禁用邀请生成。
- 结果页显示角色海报、角色名、正文、第二候选、精确六维数值、meters 和同一数据的六轴雷达图。
- 单一 B「烟灰缸现场」视觉；旧双主题、主题 store、主题 localStorage 和 Q12 解锁已退役。
- 答题页不再加载 `decor-quiz-anime-v2.png`；手机端“已勾选”保持不换行并与选项同行。
- 生成的破旧海报纸作为正文纸面；首页/结果装饰、墙面和两张分享框由 `UI_ASSETS` 统一管理。
- 角色图由 `ARTWORKS` 按结果 ID 类型安全映射；页面不拼接图片路径。
- 分享卡输出 1080×1440 与 1080×1920，独立加载框架/角色图，支持无框、无角色或全无图片时的可读回退。
- 原生 radio/fieldset/legend、键盘完成、可见焦点、44px 触控目标和 `prefers-reduced-motion` 均有测试或 CSS 契约覆盖。
- `audit:dist` 拒绝 `reference/`、官网域名、官方/研究原文件名、旧 UI 文件和登记过的研究素材哈希。

## 本轮最新变更（相对 `dd2e880`）

### 名称与四语言内容

- 简体中文：`药猫` → `嗑药猫`，`酒猫` → `酒精猫`。
- 繁体中文：`藥貓` → `嗑藥貓`，`酒貓` → `酒精貓`。
- Aru 的中/繁图片替代文本同步使用“酒精猫/酒精貓”。
- 四语言 18+ 和健康提示新增“药物滥用/medication misuse”，保持直接可见并进入分享卡。
- Yani/Yaku 四语言图片替代文本改为与新场景一致。

### Yani 与 Yaku 主视觉

- `app/public/generated/artwork/yani.webp`
  - 场景：成年 Yani 在肮脏公寓里吸烟，口鼻烟雾、点燃香烟和满溢烟灰缸清楚可见，整体疲惫和后果导向。
  - 最终：1080×1440，603,774 bytes，SHA-256 `95142362dcdbfde39bf5c1b222152591423c84062de53d37c3439643054bc7de`。
- `app/public/generated/artwork/yaku.webp`
  - 场景：成年 Yaku 蜷坐在肮脏公寓，手持无标识止痛药板，周围有空药板、空瓶和水，表达失控后果。
  - 最终：1080×1440，551,128 bytes，SHA-256 `959db111b547e4d529215d59867ceb12d727811e5691a8278d084ac99d59ed49`。
- 两张图均由内置 ImageGen 从零生成，只输入各自官方全身/面部图作身份参考；没有输入旧发布图或任何生成候选。
- 两张图通过独立身份、手部/肢体、安全和成对风格检查；没有品牌、药名、剂量、说明、未成年人或美化性消费展示。
- 精确提示、源 PNG 元数据、源/最终哈希和归一化方式见 `docs/generated-assets/ashtray-ui-assets.md`、`reference/ASSET_MANIFEST.md` 与 `reference/SOURCES.md`。

### 分享卡回归修复

- 英文免责声明变长后暴露了 footer 使用字符级换行、可能把 `recommended` 从词中间拆开的回归。
- `app/src/share/card.ts` 已让免责声明复用 `contentWrappedLines()`：有空格语言按单词换行，无空格的中/日文继续按字符换行。
- `app/src/share/card.test.ts` 的完整文案、词边界和四语言安全区测试覆盖此行为。

### 测试与发布契约

- `app/src/release-assets.test.ts` 记录 Yani/Yaku 的精确尺寸、格式、sRGB、无 alpha、最低字节和 SHA-256。
- 名称、替代文本、18+/健康提示和页面声明的回归测试已同步。
- `reference/COPYRIGHT.md` 已把药物滥用、剂量/使用步骤禁区和后果导向表达写入内容边界。

## 最近验证证据

在本轮代码与素材变更完成后，从 `app/` 运行：

- `npm test`：28 个测试文件通过；309 项通过，1 项按设计跳过，共 310 项。
- `npm run lint`：通过。
- `npm run build`：通过；Vite 生产构建成功。
- `npm run audit:dist`：通过；扫描 21 个 `dist` 文件，19 个必需文件存在，没有研究目录、域名、文件名或已知研究哈希。
- `CI=1 npm test -- src/core/balance.test.ts`：10 项通过，1 项按设计跳过；完成 500,000 条固定种子 CI 等价平衡检查。
- `git diff --check`：通过；只有 Git 的 CRLF 提示，没有空白错误。
- `app/public` 与 `app/dist` 中 Yani/Yaku 的 SHA-256 分别一致为 `951423…bc7de` 和 `959db1…9ed49`。

默认测试里唯一跳过项是需要显式 `BALANCE_RELEASE=1` 的完整 `4^12`（16,777,216 路径）发布平衡门禁，不是未知失败。公开发布候选必须按 `app/scripts/balance.md` 运行它。

浏览器已在以下视口验收两张最新结果页：

- 1280×720：Yani 与 Yaku 角色名、标题、替代文本和 1080×1440 原图加载正确，无横向滚动。
- 360×800：两页移动单列正常，图片和交互控件均位于视口宽度内，无横向滚动。
- 控制台日志为空；临时手机 viewport 覆盖已恢复。浏览器标签最后指向 Yaku Debug 页面，但交接盘点时 4173 端口已经不再监听，继续验收前需要重新启动预览服务。

本次没有重新跑 768×1024、完整键盘/焦点/减少动画矩阵或真实下载两种分享图，继续发布验收时需要补齐。

## 本地预览

严格端口生产预览：

```powershell
cd D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1\app
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

入口：

- 首页：`http://127.0.0.1:4173/zh-CN/`
- 答题：`http://127.0.0.1:4173/zh-CN/quiz`
- Yani：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yani`
- Yaku：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yaku`
- 复读住民：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=repeater`

若 4173 已被占用，不要悄悄切换端口用于验收；先确认监听进程确实属于本工作树的旧预览，再终止它，或明确记录新端口。

## 关键文件地图

| 领域 | 权威文件 |
| --- | --- |
| 路由 | `app/src/App.tsx` |
| 题目与计分 | `app/src/core/questions.ts`、`scoring.ts`、`score.ts`、`hidden.ts`、`match.ts` |
| 结果画像 | `app/src/core/results.ts` |
| 本地状态 | `app/src/store/quizStore.ts`、`app/src/utils/storage.ts` |
| 页面 | `app/src/pages/HomePage.tsx`、`QuizPage.tsx`、`ResultPage.tsx` |
| Debug | `app/src/debug/resultPreview.ts`、`ResultDebugPanel.tsx` |
| 六维雷达 | `app/src/components/ProfileRadar.tsx` |
| 本地化 | `app/src/i18n/index.ts`、`app/src/i18n/messages/*.json` |
| 角色图映射 | `app/src/artwork.ts` |
| UI 素材映射 | `app/src/uiAssets.ts` |
| 分享 | `app/src/share/card.ts`、`app/src/share/text.ts` |
| 样式 | `app/src/index.css`、`app/src/theme/themes.css` |
| 发布资产测试 | `app/src/release-assets.test.ts` |
| 构建审计 | `app/scripts/audit-dist.mjs` |
| 生成溯源 | `docs/generated-assets/ashtray-ui-assets.md`、`reference/ASSET_MANIFEST.md` |
| 内容/IP 边界 | `reference/COPYRIGHT.md`、`reference/SOURCES.md` |

## 真正待完成事项

### 公开发布硬闸门

1. 确认角色名称、身份特征和生成衍生图的许可或权利方二创规则；否则切换到原创“廉价兽人公寓”角色与名称。
2. 由真人完成 `zh-CN`、`zh-TW`、`ja-JP`、`en` 全量文案审校，尤其是成人提示、健康提示、角色称呼和俚语。
3. 运行 `BALANCE_RELEASE=1` 的完整 `4^12` 平衡门禁并保存报告。
4. 完成 360×800、768×1024、1280×720 的首页、未选/已选答题、常规/隐藏/对比结果全矩阵；补齐键盘、焦点、减少动画和 3:4/9:16 下载图人工检查。
5. 选择并批准静态托管目标、域名、缓存与 SPA fallback 配置。当前没有公开部署授权。

### 可选工程整理

- `app/src/theme/themes.css` 的文件名是历史遗留；其中已是单主题 token/CSS。除非有独立重命名需求，不要为了“看起来更干净”做无行为收益的重构。
- `docs/superpowers/plans/` 中的 checkbox 是历史实施步骤，不等于当前产品仍缺这些功能。后续状态以代码、测试和本文件为准。
- `.superpowers/` 中保留设计/素材过程文件。它位于 `app/public` 之外，Vite 不会自动复制到 `dist`；不要把这些过程文件移动进运行时目录，也无需为当前功能删除。

## 下一位协作者的建议顺序

1. 运行 `git status --short --branch`，读本文件和 `AGENT.md`，确认没有覆盖未提交改动。
2. 若任务是继续本地 UI/内容迭代，先用 Debug URL 复现目标结局，再写失败测试。
3. 若任务是准备发布，不要继续扩功能；先处理许可、真人审校、完整平衡和人工验收四个硬闸门。
4. 代码变更后依次运行 `npm test`、`npm run lint`、`npm run build`、`npm run audit:dist` 和 `git diff --check`。
5. 素材变更时同时更新发布文件、精确哈希测试、生成提示/源记录、`ASSET_MANIFEST.md`、`SOURCES.md` 和本交接。

## 禁止事项

- 不得把 `reference/` 官方原图、Logo、主视觉、参考站 CSS 或研究资产复制进运行时或发布包。
- 不得恢复双主题、主题 localStorage、Q12 解锁或答题页退役装饰图。
- 不得让 Debug 结果写入真实答题状态或生成可传播的邀请比较。
- 不得加入烟草品牌、药名、剂量、用药教程、规避监管信息，或让未成年人参与烟酒/药物滥用行为。
- 未经明确授权，不得新增后端、账号、埋点、广告、排行榜、用户画像或公开部署。

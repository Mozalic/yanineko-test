# 今天也在摆烂：废宅公寓生存测试

这是一个四语言纯静态同人娱乐测试：12 题、6 个计分维度、8 个常规结局与 3 个隐藏结局。界面只保留主题 B「烟灰缸现场」——旧纸、墙面污迹、皱纸、透明场景装饰和盖章交互组成同一套廉价公寓现场，不提供主题切换。

## 定位与边界

- 支持 `zh-CN`、`zh-TW`、`ja-JP`、`en`；语言只改变文案，不改变题目 ID、计分或结果。
- 本项目是非官方同人娱乐原型，不是官方测试、心理/医学诊断或成瘾判断；也不声称已取得第三方授权或公开部署许可。
- 内容面向 18+，包含烟草、酒精和粗俗笑料。吸烟与过量饮酒有害健康；题目不询问真实用量，不提供购买、使用或规避监管的信息。
- `reference/` 只保存研究输入。其中第三方原图、Logo、主视觉、CSS 和其他审阅素材绝不进入运行时目录或发布包。

## 原创生成素材

运行时视觉资源全部位于 `public/generated/`。本轮素材使用 Codex 内置 ImageGen 原创生成；“生成”只说明制作方式，不等于取得任何第三方角色、名称或公开发布授权。应用不从 `reference/` 读取或复制素材。

`src/artwork.ts` 维护首页和 11 个结果的唯一映射：

| 类别 | 结果 ID → 文件 |
| --- | --- |
| 首页 | `home` → `home-ensemble.webp` |
| 8 个常规结局 | `yani`、`yaku`、`hame`、`kansai`、`aru`、`imoko`、`tatsuro`、`landlord` → 同名 `.webp` |
| 3 个隐藏结局 | `noSmokingDay` → `noSmokingDay.webp`；`rentPaid` → `rentPaid.webp`；`repeater` → `repeater.webp` |

所有映射路径都必须位于 `/generated/artwork/`。`public/generated/ui/` 只发布以下 7 个文件：

- `decor-home-anime-v2.png`
- `decor-quiz-anime-v2.png`
- `decor-result-anime-v2.png`
- `paper-crumple.webp`
- `share-frame-standard-anime-v2.webp`
- `share-frame-story-anime-v2.webp`
- `wall-olive-apartment-v2.webp`

`src/uiAssets.ts` 导出的 `UI_ASSETS` 是墙面、三张场景装饰和两张分享框的唯一路径权威；皱纸纹理是 CSS 使用的固定共享文件。不要在页面、组件或分享卡模块另建资产路径常量。

## 开发、测试与构建

以下命令从 `app` 目录运行；首次使用先按锁文件安装依赖：

```powershell
npm ci
npm run dev
```

提交前使用全新进程依次运行：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
```

- `npm test` 包含计分、本地化、交互、分享卡和 `src/release-assets.test.ts` 发布资产审计；QuizPage 回归还用真实 `Tab` / `Space` / `Enter` 完成 12 道原生 radio 题并进入结果页。资产审计读取真实 PNG/WebP 文件头和关键尺寸，验证运行时媒体只来自 `public/generated/`，并拒绝研究目录、官网域名、官方原文件名和已登记原图哈希。
- 日常平衡测试固定抽样 20,000 条路径；`$env:CI = '1'` 切换为 500,000 条；`$env:BALANCE_RELEASE = '1'` 启用完整 `4^12` 穷举。完整命令与环境变量恢复步骤见 [scripts/balance.md](./scripts/balance.md)。
- `npm run build` 生成 `dist/`；`npm run audit:dist` 必须紧接构建运行，并在独立 Node 进程中扫描整个发布包。它在缺少 `dist/` 时直接失败，也会拒绝 `reference` 目录、`yanineko-anime.com`、研究/官方原文件名及已登记原图 SHA-256。
- 静态服务器需将未知应用路径回写到 `index.html`，供四语言路由使用。

## 分享卡与失败回退

- 标准版为 1080×1440（3:4），故事版为 1080×1920（9:16）。两种尺寸都使用对应的生成框架、结果插图、结果文字和三条免责声明。
- 场景装饰加载失败时只隐藏该装饰，不占布局、不影响页面文案和操作。分享框与角色图独立加载：任一项失败仍保留另一项；成功项缓存，失败项可在下一次下载重试。
- 分享框失败时 Canvas 先绘制脏橄榄底色、可读旧纸内层和深色边框，再绘制仍可用的角色图，保证 fallback 纸张不会盖住角色；角色图也失败时仍输出完整本地化文字、维度、URL 和三条免责声明。
- 分享优先调用 Web Share；不可用或失败时回退到复制文本。编码或下载失败时按钮恢复，复制、邀请和重新测试等其他操作保持可用，且不会误报成功。

## Task 8 最终验收命令

以下命令必须从 `app` 目录按 Task 8 原样运行。先执行合并的 targeted suites：

```powershell
npm test -- src/debug/resultPreview.test.ts src/debug/ResultDebugPanel.test.tsx src/pages/ResultPage.test.tsx src/uiAssets.test.ts src/components/DecorativeSceneImage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/share/card.test.ts src/theme/themes.test.ts src/i18n/i18n.test.ts src/i18n/completeness.test.ts src/release-assets.test.ts scripts/audit-dist.test.mjs
```

再执行全部自动化门禁：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
$implementationBase = git log -1 --format=%H -- ':(top)docs/superpowers/plans/2026-08-06-debug-art-refresh.md'
git diff --check "$implementationBase..HEAD"
```

浏览器验收前启动严格端口的生产预览：

```powershell
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

验收结束后检查分支范围：

```powershell
git status --short --branch
git log --oneline --decorate -12
```

## 发布前人工门禁

自动化通过不代表允许公开发布。仍需留档确认知识产权/二创路线、四语言真人审校，并在真实浏览器完成 360×800、768×1024、1280×720 的首页、答题、常规/隐藏/对比结果、键盘、焦点、radio 语义、减少动画和两种分享图下载检查。

### Ending debug preview

Append `?debug=1` to the result route to expose the local ending chooser. Direct links use
`/:locale/result?debug=1&ending={resultId}` with one of `yani`, `yaku`, `hame`, `kansai`,
`aru`, `imoko`, `tatsuro`, `landlord`, `noSmokingDay`, `rentPaid`, or `repeater`. Debug
selection lives only in the URL, never overwrites saved answers or results, and disables
invite-link generation while a synthetic ending is displayed.

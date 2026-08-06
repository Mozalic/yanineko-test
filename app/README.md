# 今天也在摆烂：废宅公寓生存测试

这是一个四语言纯静态同人娱乐测试：12 题、6 个计分维度、8 个常规结局与 3 个隐藏结局。界面只保留主题 B「烟灰缸现场」——旧纸、墙面污迹、皱纸、透明场景装饰和盖章交互组成同一套廉价公寓现场，不提供主题切换。

仓库级入口见 [../README.md](../README.md)，当前交接进度与真正待办见 [../HANDOVER.md](../HANDOVER.md)，协作约束见 [../AGENT.md](../AGENT.md)。

## 定位与边界

- 支持 `zh-CN`、`zh-TW`、`ja-JP`、`en`；语言只改变文案，不改变题目 ID、计分或结果。
- 本项目是非官方同人娱乐原型，不是官方测试、心理/医学诊断或成瘾判断；也不声称已取得第三方授权或公开部署许可。
- 内容面向 18+，包含烟草、酒精、药物滥用和粗俗笑料。吸烟、过量饮酒和滥用药物有害健康；题目不询问真实使用情况，不提供购买、剂量、使用步骤或规避监管的信息。
- `reference/` 只保存研究输入。其中第三方原图、Logo、主视觉、CSS 和其他审阅素材绝不进入运行时目录或发布包。

## 原创生成素材

运行时视觉资源全部位于 `public/generated/`。本轮素材使用 Codex 内置 ImageGen 原创生成；“生成”只说明制作方式，不等于取得任何第三方角色、名称或公开发布授权。应用不从 `reference/` 读取或复制素材。

`src/artwork.ts` 维护首页和 11 个结果的唯一映射：

| 类别 | 结果 ID → 文件 |
| --- | --- |
| 首页 | `home` → `home-ensemble.webp` |
| 8 个常规结局 | `yani`、`yaku`、`hame`、`kansai`、`aru`、`imoko`、`tatsuro`、`landlord` → 同名 `.webp` |
| 3 个隐藏结局 | `noSmokingDay` → `noSmokingDay.webp`；`rentPaid` → `rentPaid.webp`；`repeater` → `repeater.webp` |

当前 `yani.webp` 是成年 Yani 在脏乱公寓里吸烟、旁有满溢烟灰缸的后果导向场景；`yaku.webp` 是成年 Yaku 手持无标识止痛药板、周围散落空药板的失控后果场景。两张图都从零生成，只用各自官方全身/面部图作身份参考；没有输入旧发布图。精确提示、源/最终哈希与安全检查见 [../docs/generated-assets/ashtray-ui-assets.md](../docs/generated-assets/ashtray-ui-assets.md)。

所有映射路径都必须位于 `/generated/artwork/`。`public/generated/ui/` 只发布以下 6 个文件：

- `decor-home-anime-v2.png`
- `decor-result-anime-v2.png`
- `paper-crumple.webp`
- `share-frame-standard-anime-v2.webp`
- `share-frame-story-anime-v2.webp`
- `wall-olive-apartment-v2.webp`

`src/uiAssets.ts` 导出的 `UI_ASSETS` 是墙面、首页/结果页场景装饰和两张分享框的唯一路径权威；皱纸纹理是 CSS 使用的固定共享文件。不要在页面、组件或分享卡模块另建资产路径常量。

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

2026-08-07 最近一次完整自动化结果为 28 个测试文件通过、309 项通过、1 项按设计跳过；跳过项是只有显式设置 `BALANCE_RELEASE=1` 才运行的 `4^12` 发布级穷举门禁。

## 分享卡与失败回退

- 标准版为 1080×1440（3:4），故事版为 1080×1920（9:16）。两种尺寸都使用对应的生成框架、结果插图、结果文字和三条免责声明。
- 场景装饰加载失败时只隐藏该装饰，不占布局、不影响页面文案和操作。分享框与角色图独立加载：任一项失败仍保留另一项；成功项缓存，失败项可在下一次下载重试。
- 分享框失败时 Canvas 先绘制脏橄榄底色、可读旧纸内层和深色边框，再绘制仍可用的角色图，保证 fallback 纸张不会盖住角色；角色图也失败时仍输出完整本地化文字、维度、URL 和三条免责声明。
- 英文等以空格分词的内容按单词边界换行；中文与日文等无空格文本保持字符级换行，避免英文免责声明从词中间断开。
- 分享优先调用 Web Share；不可用或失败时回退到复制文本。编码或下载失败时按钮恢复，复制、邀请和重新测试等其他操作保持可用，且不会误报成功。

## 当前验收命令

具体改动可先用 `npm test -- <相关测试文件>` 做定向回归；收尾时不要依赖易陈旧的手写测试列表，直接执行全部自动化门禁：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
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

### 结局 Debug 预览

在结果路由追加 `?debug=1` 会显示本地结局选择器。直链格式是
`/:locale/result?debug=1&ending={resultId}`；`resultId` 可为 `yani`、`yaku`、`hame`、
`kansai`、`aru`、`imoko`、`tatsuro`、`landlord`、`noSmokingDay`、`rentPaid` 或
`repeater`。Debug 选择只存在于 URL，不覆盖已保存的答案或结果；显示合成结局时禁用邀请链接生成。

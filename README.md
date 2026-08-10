# 今天也在摆烂：废宅公寓生存测试

> 状态：仅供本地、非商业、非官方同人原型使用。当前构建尚未取得角色/IP 公开发布许可，也未完成四语言真人终审，不得作为公开发布版本。

这是一个四语言纯静态娱乐测试：回答 12 道公寓生存题，在 D/F/E/C/B/O 六个维度上匹配 8 个常规角色结局或 3 个隐藏结局。应用采用单一 B「烟灰缸现场」视觉，提供带原创猫爪徽章、当前语言首页链接和 [GitHub 仓库入口](https://github.com/Mozalic/yanineko-test) 的全站顶部 banner，并支持本地草稿与结果恢复、邀请对比、Debug 结局预览、基于 Recharts 的本地化六维雷达图、单一 1080×1920 结果图、邀请链接复制与结果图下载，以及原生 radio、键盘流程、可见焦点、44px 触控目标和减少动画；`zh-CN`、`zh-TW`、`ja-JP`、`en` 只改变文案，不改变计分或结果。

当前 2026-08-10 文案候选逐键组合 PR #3 包姐版的 12 道题干/选项与 PR #2 Fable 版的 11 个结局标题、正文和短文案；`dim.*`、`compare.*`、品牌/分享模板、角色名、替代文本、三条声明、选项索引、分数、`responsible` 标记和结果 ID 均保持 `main`。该组合仍是 Draft：包姐题目中药物购买/使用、烟酒美化及部分选项与固定计分语义的冲突必须在合并前审阅，不得据此宣称满足公开发布门禁。

## 快速开始

要求 Node.js `^20.19.0 || >=22.12.0` 与 npm；依赖版本以根目录 `package-lock.json` 为准。所有命令都从仓库根目录运行：

```powershell
npm ci
npm run dev
```

生产预览：

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

结果图底部二维码的目标网页由构建时环境变量 `VITE_RESULT_CARD_RETURN_URL` 配置；复制根目录 `.env.example` 为 `.env` 后填写完整 URL。未配置或只填空白时，二维码回退到当前语言首页，例如 `http://localhost:5173/zh-CN/`。

结果页按需加载 [Recharts 3.10.1](https://recharts.github.io/en-US/api/RadarChart/)（MIT）并输出响应式 SVG。业务分仍保持 `-2..2`，只在绘图层平移到 `0..4`；图旁的本地化数值列表继续提供精确值与无障碍等价呈现。

## 生产验证

提交前使用全新进程依次运行：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
```

`npm test` 覆盖计分、本地化、交互、分享卡和发布素材边界；`npm run audit:dist` 必须紧接构建运行，并会拒绝研究素材、官网域名、官方文件名和登记过的研究素材哈希。最后再运行 `git diff --check` 与 `git status --short --branch`。

## Debug 与发布级平衡门禁

生产预览启动后可访问：

- 首页：`http://127.0.0.1:4173/zh-CN/`
- 答题：`http://127.0.0.1:4173/zh-CN/quiz`
- 尼古喵喵预览：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yani`
- 嗑药猫预览：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yaku`

结局直链格式为 `/:locale/result?debug=1&ending={resultId}`；`resultId` 可为 `yani`、`yaku`、`hame`、`kansai`、`aru`、`imoko`、`tatsuro`、`landlord`、`noSmokingDay`、`rentPaid` 或 `repeater`。只有同时存在 `debug=1` 才启用合成预览，且合成结局禁止生成邀请链接。

默认测试包含 20,000 条固定种子平衡抽样，并有意跳过耗时的 `4^12` 发布级穷举；这不是未知失败。只有准备发布候选时才按 [scripts/balance.md](./scripts/balance.md) 显式设置 `BALANCE_RELEASE=1` 运行完整穷举；同一文档也记录 500,000 条 CI 等价检查。

## 仓库地图

| 路径 | 用途 |
| --- | --- |
| [`src/`](./src/) | React、TypeScript、题库/计分核心、页面、本地化、Debug 与分享逻辑 |
| [`public/generated/`](./public/generated/) | 唯一运行时与发布媒体目录 |
| [`scripts/`](./scripts/) | 平衡检查、构建产物审计和工程辅助脚本 |
| [`planning/`](./planning/) | 当前产品基线、历史策划归档与发布/IP/素材溯源记录 |
| `.archive/` | 本机忽略的研究输入、历史记录和过程材料；永不作为运行时或发布输入 |

`src/artwork.ts` 是首页和 11 个结局插画的唯一运行时映射，`src/uiAssets.ts` 是墙面、站点徽章、首页/结果装饰和分享框素材的唯一路径权威。页面、组件和结果图不得另行拼接媒体文件名。结果图固定为 1080×1920：主视觉保持最大占比，并与下方档案卡共同使用测试页风格的粗边框、内边距和硬阴影；档案卡保留角色名、结果标题、本地化描述、融合式回流二维码和三条声明。分享框或角色图加载失败时这些档案信息仍须可读。

## 发布与 IP 边界

- [COPYRIGHT.md](./planning/release/COPYRIGHT.md)：版权、品牌、健康内容与公开发布闸门。
- [SOURCES.md](./planning/release/SOURCES.md)：外部来源与当前生成素材来源清单。
- [ASSET_MANIFEST.md](./planning/release/ASSET_MANIFEST.md)：研究输入及发布素材的字节与 SHA-256 契约。
- [生成资产记录](./planning/release/generated-assets/ashtray-ui-assets.md)：精确提示、源/最终元数据、归一化方式和独立视觉检查。

官方图片、Logo、主视觉、参考站 CSS 和其他第三方研究文件只可保留在本机 `.archive/research/`，不得进入 `public/`、`dist/` 或 Git。当前生成角色图虽从零生成，仍使用受保护角色身份并属于同人/衍生素材，状态为 `Internal-only pending rights clearance`。18+、烟酒药物健康风险和非官方同人/非医学诊断三条声明必须直接可见并进入结果图；不得加入品牌、药名、剂量、服用步骤、美化表达或未成年人参与烟酒药物滥用。

未经单独批准，不新增后端、账号、云同步、排行榜、广告、埋点或用户画像；当前授权只覆盖本地静态原型。

## 本地归档警告

`.archive/` 是被 Git 忽略的本地唯一副本，不会随克隆、提交或分支传播。不要把它当作发布输入，也不要在没有独立备份和逐文件哈希核对时运行 `git clean -X`：该命令会删除 `.archive/`，同时也会删除其他被忽略的本地文件。

# 今天也在摆烂：废宅公寓生存测试

一个本地运行的四语言非官方同人娱乐测试：回答 12 道公寓生存题，在 D/F/E/C/B/O 六个维度上匹配 8 个常规角色结局或 3 个隐藏结局。

当前 UI 采用单一 B「烟灰缸现场」方向：脏橄榄公寓墙、破旧海报纸、粗粝动漫/丝网印刷角色图和烟灰缸现场装饰。项目已经有可运行应用，不再只是策划资料。

> 状态：一期本地原型可运行并持续迭代；尚未取得角色/IP 公开发布许可，也未完成四语言真人终审，因此不得把当前构建当作可公开发布版本。

## 当前能力

- `zh-CN`、`zh-TW`、`ja-JP`、`en` 四语言路由和同分同结果。
- 12 题、6 维、8 个常规结局、3 个隐藏结局，以及可解释的第二候选。
- 本地草稿/结果恢复、邀请对比、重新测试和查询参数保留。
- 结局 Debug 选择器，可直接预览全部 11 个结局而不污染真实结果。
- 结果页六维数值、雷达图、角色海报和破旧住民档案。
- 1080×1440 与 1080×1920 Canvas 分享卡，支持素材加载失败时的文字/纸张回退。
- 原生 radio、键盘全流程、可见焦点、44px 触控目标、减少动画和移动端布局。
- 运行时素材边界、研究素材哈希拒绝、本地化完整性、计分平衡和构建产物审计。

最新内容决定包括：简体中文使用“嗑药猫”“酒精猫”，繁体使用“嗑藥貓”“酒精貓”；Yani 主视觉突出成年角色吸烟及满溢烟灰缸，Yaku 主视觉突出无标识止痛药滥用后的失控后果。相关页面和分享卡保留 18+、健康与非官方同人声明。

## 快速开始

要求：Node.js `^20.19.0 || >=22.12.0` 与 npm（来自当前 Vite 8.1.5 engine）；依赖版本以 `app/package-lock.json` 为准。

```powershell
cd app
npm ci
npm run dev
```

生产构建与固定端口预览：

```powershell
cd app
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

当前交接时预览服务未启动；运行上方严格端口命令后访问：

- 首页：`http://127.0.0.1:4173/zh-CN/`
- 答题：`http://127.0.0.1:4173/zh-CN/quiz`
- 尼古喵喵预览：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yani`
- 嗑药猫预览：`http://127.0.0.1:4173/zh-CN/result?debug=1&ending=yaku`

`ending` 还可使用 `hame`、`kansai`、`aru`、`imoko`、`tatsuro`、`landlord`、`noSmokingDay`、`rentPaid` 或 `repeater`。只有同时存在 `debug=1` 时才启用合成预览。

## 验证

从 `app/` 依次运行：

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
```

再回到仓库根目录运行：

```powershell
git diff --check
git status --short --branch
```

默认测试包含 20,000 条固定种子平衡抽样；其中发布级 `4^12` 穷举测试有意跳过。500,000 条 CI 等价检查和完整穷举命令见 [app/scripts/balance.md](./app/scripts/balance.md)。

## 仓库地图

| 路径 | 用途 |
| --- | --- |
| [`app/`](./app/) | React 18、TypeScript、Vite、Zustand 应用与测试 |
| [`app/public/generated/`](./app/public/generated/) | 唯一运行时/发布媒体目录 |
| [`planning/yanineko-test/`](./planning/yanineko-test/) | 产品与计分策划；v1.1 整合案为业务基线 |
| [`docs/superpowers/`](./docs/superpowers/) | 后续已批准设计与实施计划的历史记录 |
| [`docs/generated-assets/`](./docs/generated-assets/) | 生成提示、源/最终元数据和素材状态 |
| [`reference/`](./reference/) | 只读研究、来源、版权和忽略的官方身份参考 |
| [`.superpowers/`](./.superpowers/) | 过程素材与设计工作文件，不进入发布包 |

## 继续工作

- [HANDOVER.md](./HANDOVER.md)：当前分支、最新变更、验证证据、真正待办和下一步顺序。
- [AGENT.md](./AGENT.md)：所有协作者必须遵守的实现、素材、测试与发布边界。
- [app/README.md](./app/README.md)：更详细的资产映射、分享卡回退和工程验收说明。
- [INTEGRATED_PLAN.md](./planning/yanineko-test/INTEGRATED_PLAN.md)：已批准的一期产品/计分基线。
- [COPYRIGHT.md](./reference/COPYRIGHT.md)：IP、健康内容与公开发布闸门。

## 发布边界

`reference/` 中的官方图片、Logo、主视觉、参考站 CSS 和其他第三方研究文件不能进入 `app/public` 或 `app/dist`。当前生成角色图虽然不是官网原图的复制件，仍属于使用受保护角色身份的同人/衍生素材，必须在明确授权或权利方二创规范下处理。

未经单独批准，不新增后端、账号、云同步、排行榜、广告、埋点或用户画像；当前授权只覆盖本地静态原型。

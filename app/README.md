# 今天也在摆烂：废宅公寓生存测试

四语言（`zh-CN`、`zh-TW`、`ja-JP`、`en`）纯静态娱乐测试：12 题、6 个计分维度、8 个常规结局与 3 个隐藏结局，并提供双主题切换。

## 开发与验证

以下命令均在 PowerShell 中从 `app` 目录运行：

```powershell
npm install
npm run dev
```

```powershell
npm test
npm run lint
npm run build
```

- `npm test` 包含固定种子的 20,000 路径日常平衡 smoke。
- 将 PowerShell 环境变量 `$env:CI` 设为 `'1'` 时，平衡测试切换为 500,000 路径检查。
- 将 `$env:BALANCE_RELEASE` 设为 `'1'` 时，启用完整 `4^12`（16,777,216）路径穷举。
- 三档检查的可复制 PowerShell 命令、环境变量恢复和发布报告步骤以 [scripts/balance.md](./scripts/balance.md) 为准。

`npm run build` 的静态产物位于 `dist/`。部署服务器必须配置 SPA fallback，把未知应用路径重写到 `index.html`。

## 项目铁律

- `src/core/score.ts` 的计分必须保持纯函数且不接收 locale；同一答案与时间必须得到同一结果。
- 所有用户文案只存放在 `src/i18n/messages/*.json`，四语言键集必须一致。
- 修改题目分数或结果画像时，必须提升 `QUIZ_VERSION`，并重新通过 20k、500k 与完整 `4^12` 三档平衡门禁。
- `reference/` 中的第三方资料不得复制进 `app/`，也不得进入 `dist/` 构建产物。

## 公开发布门禁

自动化测试和构建通过不代表项目已获准公开发布。以下事项仍须由人工完成并留档：

- 角色名称、形象、知识产权与素材使用授权；
- 四语言真人本地化审校；
- 在真实浏览器中完成 360、768、1280 三档视觉检查，以及点击流程和 PNG 下载 smoke。

授权总闸门详见 [整合执行计划](../planning/yanineko-test/INTEGRATED_PLAN.md)。

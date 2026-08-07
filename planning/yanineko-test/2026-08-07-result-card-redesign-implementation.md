# 下载结果图重设计 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将下载结果图收敛为一张以主视觉为绝对主体的 1080×1920 图片，下方档案卡保留角色名、结果标题、结果描述、可配置回流二维码和三条免责声明，并让结果页只显示一个下载按钮。

**Architecture:** 继续使用浏览器端 Canvas 和现有 3:4 结局插画。唯一 9:16 画布以测试页的粗边框、内边距和硬阴影分别框住主视觉与档案卡；档案卡绘制双标题、描述、融合式 QR 与声明。QR 由同步矩阵编码器离线生成，Vite 构建变量 `VITE_RESULT_CARD_RETURN_URL` 提供二维码目标，未配置时回退到当前语言首页。具体后续布局由 `2026-08-07-result-card-framed-titles-implementation.md` 取代本计划的早期满幅坐标。

**Tech Stack:** React 18、TypeScript、Vite、Vitest、Canvas API、`qrcode@1.5.4`。

## Global Constraints

- 保留当前 `main` 上所有既有未提交改动，尤其是 Recharts 雷达图和已删除的文案分享按钮。
- 结果图只保留一种 1080×1920 输出；不恢复 3:4 按钮或 Web Share 文案按钮。
- 分享卡档案区只允许 `ARTWORKS[resultId].characterKey`、`result.<id>.title/body`、二维码和 `app.disclaimer.age/health/fan`。
- 结局主视觉必须以原始 3:4 比例完整显示，不裁切、不拉伸，并保持画布中的最大面积。
- QR 必须离线绘制并编码 `VITE_RESULT_CARD_RETURN_URL`；空配置回退当前 locale 首页。
- 三条声明继续直接可见；不改题目、计分、结果画像或发布资产。
- 当前工作树包含用户改动，因此本批次不创建提交；只报告本次文件级 diff。

---

### Task 1: 用失败测试锁定单一结果卡契约

**Files:**
- Modify: `src/share/card.test.ts`
- Modify: `src/pages/ResultPage.test.tsx`

**Interfaces:**
- Consumes: 现有 `drawShareCard`、`loadCardAssets` 和结果页下载行为。
- Produces: 单一 `CARD_SIZE = { w: 1080, h: 1920 }`、单按钮及配置 URL 的可观察行为契约。

- [ ] **Step 1: 改写卡片布局测试**

断言主视觉以带内边距的 3:4 区域完整绘制；文字只包含本地化角色名、结果标题、`body` 和三条声明，不含短句、六维、对比文本或原始 URL；QR 区域同时存在浅色 quiet zone、深色模块和融入背景的票据式边框。

- [ ] **Step 2: 改写结果页动作测试**

断言主操作组只有一个本地化按钮，点击只创建一张 `1080×1920` 画布并下载 `yanineko-<resultId>.png`；`vi.stubEnv('VITE_RESULT_CARD_RETURN_URL', 'https://return.example/quiz')` 后卡片渲染收到该 URL。

- [ ] **Step 3: 运行 RED**

Run: `npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx`

Expected: FAIL，因为现有代码仍暴露两种尺寸、缩小主视觉、绘制标题/维度/URL，且没有 QR。

### Task 2: 最小实现卡片布局、二维码与单一按钮

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/share/card.ts`
- Modify: `src/pages/ResultPage.tsx`
- Modify: `src/i18n/messages/zh-CN.json`
- Modify: `src/i18n/messages/zh-TW.json`
- Modify: `src/i18n/messages/ja-JP.json`
- Modify: `src/i18n/messages/en.json`
- Modify: `src/i18n/completeness.test.ts`

**Interfaces:**
- Produces: `CARD_SIZE`；`loadCardAssets(resultId)`；`CardOpts = { locale, outcome, url }`；唯一 `download()` 结果操作。
- Consumes: `QRCode.create(url, { errorCorrectionLevel: 'M' })` 的模块矩阵、现有 `ARTWORKS` 和 story 分享框。

- [ ] **Step 1: 安装锁定 QR 依赖**

Run: `npm install qrcode@1.5.4 && npm install --save-dev @types/qrcode@1.5.6`

- [ ] **Step 2: 实现唯一画布与底部布局**

将 story 帧作为背景，结局图按原始 3:4 比例绘制到带内边距、粗边框和硬阴影的主视觉卡；下方档案卡绘制角色名、`result.<id>.title/body`，右侧绘制带四模块 quiet zone 的票据式 QR，底部换行绘制三条声明。

- [ ] **Step 3: 收敛结果页按钮**

删除 size 参数与第二下载按钮；从 `import.meta.env.VITE_RESULT_CARD_RETURN_URL` 读取回流 URL，空值回退 `new URL(`/${locale}/`, window.location.origin)`；保持下载锁、素材失败回退、邀请链接和重新测试行为。

- [ ] **Step 4: 更新四语言按钮文案**

主操作 aria 文案与按钮均改为单数语义：简中“下载结果图”、繁中“下載結果圖”、日文“結果画像を保存”、英文“Download result card”。

- [ ] **Step 5: 运行 GREEN**

Run: `npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx src/i18n/completeness.test.ts`

Expected: PASS。

### Task 3: 配置示例与权威文档同步

**Files:**
- Create: `.env.example`
- Modify: `README.md`
- Modify: `AGENT.md`
- Modify: `planning/yanineko-test/INTEGRATED_PLAN.md`

**Interfaces:**
- Produces: 构建配置 `VITE_RESULT_CARD_RETURN_URL=https://example.com/quiz` 的操作说明。

- [ ] **Step 1: 添加配置示例**

`.env.example` 记录 `VITE_RESULT_CARD_RETURN_URL=https://example.com/quiz`，并说明它只决定下载图中的 QR 回流目标。

- [ ] **Step 2: 同步产品与验证说明**

把旧“两种尺寸”和旧卡片内容说明替换为单一 9:16 卡片、最大占比主视觉、测试页式双卡框架、档案卡双标题/描述/QR/声明和配置回退；浏览器验收只要求这一种下载图。

- [ ] **Step 3: 检查文档差异**

Run: `git diff --check`

Expected: exit 0。

### Task 4: 全量验证与视觉验收

**Files:**
- Verify only; do not edit unrelated files.

**Interfaces:**
- Consumes: 全部实现与当前用户改动。
- Produces: 可交接验证证据。

- [ ] **Step 1: 执行完整工程门禁**

Run: `npm test`

Run: `npm run lint`

Run: `npm run build`

Run: `npm run audit:dist`

- [ ] **Step 2: 浏览器检查**

在 360×800 与桌面视口打开常规、隐藏和 Debug 结果，确认只有一个下载按钮；下载至少一张中文常规结果和一张英文隐藏结果，检查主视觉完整、双卡边框/内边距/阴影与测试页一致、双标题可读、档案区无溢出、QR 可扫码、三条声明可读。

- [ ] **Step 3: 最终工作树检查**

Run: `git diff --check`

Run: `git status --short --branch`

Expected: 仅显示用户原有改动与本计划列出的新增/修改文件，无意外文件。

# Task 4 实施报告：烟灰缸现场 UI

日期：2026-08-05

基线：`7252fb14bd0b6b839837b0372ffbb938b05c159c`

提交：`feat: rebuild quiz UI as ashtray apartment dossier`

## 范围

- 重制首页、答题页与结果页；未修改题库、计分、草稿/结果恢复、路由、邀请比较或分享卡内部实现。
- 消费 `ARTWORKS.home` 与 `ARTWORKS[outcome.resultId]`，角色图使用四语言 alt；装饰图均为 `alt=""`、`aria-hidden="true"`。
- 页面只使用烟草黄、薄荷灰绿、烟灰黑、旧纸、锈红五种颜色字面量；具象污渍与杂物来自生成素材。
- 四语言新增 `home.stats`、`home.actions`、`quiz.progressRegion`、`quiz.selected`、`result.primaryActions`；年龄声明按 Task 4 直接契约统一为 16+。

## TDD 记录

### 首页

- RED：`npm test -- src/pages/HomePage.test.tsx`
  - 2 个测试按预期失败：缺少本地群像图、12/6/11 数据与可访问的 CTA 分组/层级。
- GREEN：实现 `home-scene`、`ARTWORKS.home`、数据条、四语言导航、主/继续 CTA 和三张独立声明票据。
  - `HomePage.test.tsx` 2/2 通过。

### 答题页

- RED：`npm test -- src/pages/QuizPage.test.tsx -t "renders a rent notice"`
  - 1 个测试按预期失败：缺少具名进度侧栏。
- GREEN：实现 `quiz-layout`、房租进度票据、中央题纸、A–D、原生 fieldset/radio、文字“✓ 已勾选”和 `/generated/ui/decor-quiz.png`。
  - Home + Quiz：15/15 通过；既有前后题、提交、草稿恢复与 query 保留测试保持通过。

### 结果页

- RED：`npm test -- src/pages/ResultPage.test.tsx -t "builds a localized resident dossier"`
  - 1 个测试按预期失败：缺少由结果 ID 驱动的角色图。
- GREEN：实现角色海报 + 住民档案、角色名/alt、正文、第二候选、六维通俗名与 meter、主次操作层级和 `/generated/ui/decor-result.png`。
  - `ResultPage.test.tsx` 21/21 通过；普通结果、隐藏结果、有效/无效 `inv`、兼容度、分享回退、双尺寸下载和重测均保持通过。

### CSS 与声明

- RED：`npm test -- src/theme/themes.test.ts`
  - 4 项按预期失败：五色板、完整 44px 控件、非颜色文字章、生成纹理/响应式布局尚未实现。
- GREEN：使用 `/generated/ui/wall-grime.webp` 与 `/generated/ui/paper-crumple.webp`；移动单列、56rem 起双栏；页面根部裁切横向溢出，所有 Grid 子项用 `minmax(0, ...)`/`min-width: 0`。
- RED：16+ 首页声明测试先因旧 18+ 文案失败，再同步四语言。
- 审阅修复 RED：焦点投射与选中文字对比两项 CSS 测试按预期失败。
- 审阅修复 GREEN：隐藏 radio 获焦时对整个 label 显示 3px 锈红 outline；选中文字改用烟灰黑，保留锈红边框。
  - Theme + Quiz：19/19 通过。

## 页面结构

- 首页：移动端群像 → 档案；桌面端左群像、右揉皱结果单。档案内为语言、标题、12/6/11、CTA；页底三张声明票据直接可见。
- 答题页：移动端进度票据在顶部；桌面端进度票据在侧栏并 sticky，中央为房租催缴题纸与四张撕纸式选项。
- 结果页：移动端角色海报 → 档案；桌面端双栏。档案顺序为标题/正文、解释/第二候选、六维、邀请对比、主要分享/下载、次要邀请、低权重重测。

## 可访问性

- 原生 `fieldset`、`legend`、`radio` 与 `progress`；进度区域有本地化名称。
- 所有交互目标最小高度 44px；按钮与主要链接同时保证最小宽度 44px。
- 选中态同时包含薄荷底、4px 粗边和本地化“✓ 已勾选”，不只依赖颜色。
- 全局 `:focus-visible` 与 radio 对应 label 的可见焦点框均有 3px outline 和 2px 间距。
- `prefers-reduced-motion` 禁用动画并只保留短透明度过渡。
- 图片自适应、Grid 子项允许收缩，页面根部防止横向设计溢出。

## 验证

- 定向：`npm test -- src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/pages/ResultPage.test.tsx src/i18n/completeness.test.ts src/i18n/i18n.test.ts src/theme/themes.test.ts`
  - 6 文件、68 测试全部通过。
- 复审修复定向：`npm test -- src/theme/themes.test.ts src/pages/QuizPage.test.tsx`
  - 2 文件、19 测试全部通过。
- 全量：`npm test`
  - 21 文件、185 通过、1 跳过、0 失败。
- 静态检查：`npm run lint`
  - 0 错误。
- 生产构建：`npm run build`
  - TypeScript 与 Vite 构建成功，49 个模块完成转换。
- 补充：`git diff --check`
  - 0 错误。

## 审阅与风险

- 只读代码审阅：0 Critical；已修复可见键盘焦点与选中文字 AA 对比两项 Important。
- 审阅建议恢复 18+，但 Task 4 直接视觉契约明确要求 16+，因此维持四语言 16+；后续若产品分级恢复 18+，应由内容决策统一调整。
- 本任务未执行浏览器截图比较；响应式与无横向风险由 DOM/CSS 契约和构建覆盖，最终视觉走查仍应在素材加载 Task 5 后按 360/768/1280 宽度完成。
- Task 5 才处理素材加载策略；本任务只消费现有本地生成路径。

## 浏览器审查回修

提交：`fix: polish result navigation and locale state`

### 问题与根因

- 360 × 800 完成答题进入结果页时继承约 117px 的页面滚动：BrowserRouter 切换 view 时没有浏览器滚动恢复边界，结果页因此从角色海报中段开始。
- “今天也在烟灰缸旁哲学”在 1280 与 360 都出现末尾“学”单字孤行：结果标题仅依靠容器宽度和字号自然断行，没有通用的行平衡策略。
- 首页当前语言没有 `aria-current="page"`：CSS 已有当前项样式，但 `Link` 未输出当前 locale 的语义状态。

### RED / GREEN

- 滚动恢复 RED：既有 Q12 提交集成测试导航到结果页后，`scrollTo` 调用次数为 0。
- 滚动恢复 GREEN：`RuntimeDocument` 在 `location.pathname` 改变时调用 `window.scrollTo({ top: 0, left: 0, behavior: 'auto' })`；提交、query、草稿与保存结果断言保持通过。
- 标题排版 RED：CSS 契约测试无法找到结果标题的行平衡与长词安全断行规则。
- 标题排版 GREEN：所有 `.result-dossier h1` 使用 `text-wrap: balance` 与 `overflow-wrap: anywhere`，未修改任何本地化字符串，也没有结果 ID 特例。
- 当前语言 RED：zh-CN 当前链接的 `aria-current` 为 null。
- 当前语言 GREEN：仅 `nextLocale === locale` 的链接输出 `aria-current="page"`，其他三个链接不输出该属性。
- 三项独立定向测试各 1/1 通过；页面/CSS 定向合并验证为 4 文件、44 测试通过。

### 浏览器证据状态

- 修复前独立浏览器审查记录：360 × 800 结果页 `scrollY ≈ 117`、角色海报 `top < 0`；1280 × 720 与 360 × 800 的目标标题均出现“学”单字孤行。
- 本实施线程按 Browser 技能连接 `http://127.0.0.1:4173/zh-CN/` 两次；运行时可用浏览器列表为空并返回 `No browser is available`。按技能约束未用独立 Playwright 或其他后端冒充浏览器复验。
- 自动化可验证记录：路由切换请求滚动坐标为 `top=0, left=0, behavior=auto`；首页 zh-CN 链接为唯一 `aria-current="page"` 项；结果标题使用通用行平衡并允许安全断词。
- 修复后的 1280 × 720 / 360 × 800 `scrollY`、标题逐行 DOMRect 与横向溢出数据：由原独立浏览器审查代理复审补验，本线程不伪造数值。

### 回修后验证

- 定向：`npm test -- src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/pages/ResultPage.test.tsx src/theme/themes.test.ts`
  - 4 文件、44 测试全部通过。
- 全量：`npm test`
  - 21 文件、187 通过、1 跳过、0 失败。
- 静态检查：`npm run lint`
  - 0 错误。
- 生产构建：`npm run build`
  - TypeScript 与 Vite 构建成功，49 个模块完成转换。

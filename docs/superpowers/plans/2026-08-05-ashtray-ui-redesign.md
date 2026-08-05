# B「烟灰缸现场」UI 重制实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有纯文本原型重制为单主题的“烟灰缸现场”UI，并使用内置 imagegen 生成完整的角色、场景、纹理与烟蒂装饰资产。

**Architecture:** 保留现有 React 路由、计分器、Zustand 答题状态与 i18n 数据流。新增类型安全的美术映射和异步图片加载层；页面按结果 ID 消费静态生成资产，分享卡接收预加载的图片对象后同步绘制。删除双主题状态与解锁逻辑。

**Tech Stack:** React 18、TypeScript、Vite、Zustand、Vitest、Testing Library、Canvas API、内置 imagegen。

## Global Constraints

- 工作目录固定为 `app/`；`reference/` 中第三方文件不得进入 `app/` 或构建产物。
- 运行时素材只放 `app/public/generated/`，来源、提示词和生成记录放非发布文档。
- 图片中不得包含文字、Logo、水印或烟草品牌；所有可本地化文字由 HTML/Canvas 绘制。
- 妹子是未成年角色，不得出现吸烟、饮酒或直接参与相关行为；其画面只表现清理与照顾。
- 保留 18+、健康、非官方同人声明；不改变题目、分数、结果判定、草稿恢复、邀请对比。
- 所有具象烟头、烟蒂、烟灰、杯底渍和焦痕必须来自 imagegen 生成的预组合图片；不得用 CSS、SVG 或 Canvas 组合这些形状。
- 四语言相同答案必须返回相同结果；新增角色名、图片替代文本和六维名称必须四语言齐全。
- 360px 宽无横向滚动；单选继续使用原生 radio/fieldset/legend；触控目标至少 44×44px；支持 `prefers-reduced-motion`。
- 新行为严格使用 TDD：先写失败测试并确认预期失败，再写生产代码。

---

### Task 1: 生成 UI 纹理与装饰资产

**Files:**
- Create: `app/public/generated/ui/*`
- Create: `docs/generated-assets/ashtray-ui-assets.md`

**Produces:** 墙面、皱纸、首页/答题/结果透明装饰板，以及 3:4/9:16 分享卡烟灰框架。

- [ ] 使用内置 imagegen 单独生成 `wall-grime.webp` 与 `paper-crumple.webp`。要求粗粝丝网印刷、旧纸、烟草黄/薄荷灰绿/烟灰黑/锈红，无文字、无 Logo、无具象角色。
- [ ] 分别生成 `decor-home-key.png`、`decor-quiz-key.png`、`decor-result-key.png`：熄灭烟蒂、烟灰、杯底渍、焦痕已经在图内构图完成，背景为完全平坦的 `#00ff00`，无阴影、渐变、反射或地面。
- [ ] 用 imagegen 技能自带 `remove_chroma_key.py` 输出带 alpha 的 `decor-home.png`、`decor-quiz.png`、`decor-result.png`；验证透明角、主体覆盖、绿色残边，并删除/不提交 key 源图。
- [ ] 生成 `share-frame-standard.webp`（1080×1440）和 `share-frame-story.webp`（1080×1920），四周包含烟灰缸现场装饰，中央和底部保留文字安全区。
- [ ] 用 `view_image` 检查每项素材；只做单一问题的定向迭代。
- [ ] 在 `docs/generated-assets/ashtray-ui-assets.md` 记录最终文件、内置 imagegen、最终提示词、生成日期、原创/同人属性和“不含 reference 原图”的发布状态。
- [ ] Commit: `feat: add generated ashtray UI texture assets`

---

### Task 2: 生成首页与 11 个结果插画

**Files:**
- Create: `app/public/generated/artwork/*`
- Modify: `docs/generated-assets/ashtray-ui-assets.md`
- Modify: `reference/ASSET_MANIFEST.md`（只在新增参考下载时更新）

**Produces:** `home-ensemble.webp`，以及按结果 ID 命名的 11 张竖版插画。

- [ ] 从动画官网角色区准备八位角色的全身与表情参考，只保存在 `reference/yanineko/assets/`；逐项记录官方 URL、访问日期、字节与 SHA-256。参考映射按官网顺序：ヤニねこ、ヤクねこ、ハメねこ、カンサイねこ、アルねこ、妹子、おちんぽ達郎、大家。
- [ ] 先用 `view_image` 检查所有本地参考。imagegen 调用中明确标注这些图片为 identity/style reference，不是编辑目标或发布素材。
- [ ] 生成 `home-ensemble.webp`：廉价公寓走廊群像，ヤニねこ在前景；原创姿势与构图，不复刻官网主视觉。
- [ ] 分别生成 `yani.webp`、`yaku.webp`、`hame.webp`、`kansai.webp`、`aru.webp`、`imoko.webp`、`tatsuro.webp`、`landlord.webp`。角色身份清楚，污渍集中在画框与纸张，不遮脸或关键服装。
- [ ] 分别生成 `noSmokingDay.webp`、`rentPaid.webp`、`repeater.webp`：全楼通风群像、房东盖已缴章群像、角色们机械指向四选一表单同一位置的群像。图片中不得生成可读文字。
- [ ] 每张图片使用一次独立的内置 imagegen 调用；检查身份、姿势、构图、无文字/Logo/水印/品牌。失败时只做单点迭代。
- [ ] 将最终提示词、参考角色、文件路径和发布状态追加到生成资产文档；最终运行时只保留 WebP/PNG 成品。
- [ ] Commit: `feat: add generated character and ending artwork`

---

### Task 3: 美术契约、四语言与单主题清理

**Files:**
- Create: `app/src/artwork.ts`
- Create: `app/src/artwork.test.ts`
- Modify: `app/src/i18n/messages/*.json`
- Modify/Delete: `app/src/store/themeStore.ts` and tests, `app/src/App.tsx`, `app/src/pages/QuizPage.tsx`

**Interfaces:**
- Produces: `ArtworkId = Outcome['resultId'] | 'home'`
- Produces: `ARTWORKS: Record<ArtworkId, { src: string; altKey: string; characterKey: string }>`
- Removes: `ThemeId`, `useThemeStore`, `CardOpts.theme`, `theme.toggle`, `theme.unlocked`

- [ ] 写失败测试：`ARTWORKS` 覆盖 `home`、8 常规、3 隐藏 ID；每个 path 指向 `/generated/artwork/` 的真实文件；每个 alt/name key 在四语言可解析。
- [ ] 运行定向测试，确认因 `artwork.ts`/消息键缺失而失败。
- [ ] 实现类型安全映射；新增 `character.*.name`、`art.*.alt`、`dim.D/F/E/C/B/O` 与首页数据标签四语言键。
- [ ] 写失败测试：Q12 选择 D 完成后不再写 `yanineko.theme.v1`，应用不再读取或设置 `data-theme`。
- [ ] 运行测试确认因旧主题逻辑存在而失败；随后删除主题 store、解锁分支、主题切换消息与相关 imports，旧 localStorage 值直接忽略。
- [ ] 运行 artwork、i18n、QuizPage、App 相关测试并确认通过。
- [ ] Commit: `refactor: replace dual themes with artwork contract`

---

### Task 4: 重制首页、答题页与结果页

**Files:**
- Modify: `app/src/pages/HomePage.tsx`
- Modify: `app/src/pages/QuizPage.tsx`
- Modify: `app/src/pages/ResultPage.tsx`
- Modify: `app/src/index.css` and `app/src/theme/themes.css`
- Test: page test files including a new `HomePage.test.tsx`

**Consumes:** `ARTWORKS` and new i18n keys from Task 3.

- [ ] 先写失败测试：首页包含群像图、12题/6维/11结局数据、语言导航、主/继续 CTA 和可见声明；图片使用本地生成路径与本地化 alt。
- [ ] 实现首页桌面双栏与移动单列；背景、纸张和装饰使用 Task 1 图片，CSS 只负责布局、边框、阴影与轻微位移。
- [ ] 写失败测试：答题页有 A–D 可见标记、进度侧栏/顶部语义、原生 radio，以及选择后文字勾选状态；业务导航不变。
- [ ] 实现房租催缴单答题布局、响应式进度和生成装饰板。
- [ ] 写失败测试：结果页按 `outcome.resultId` 显示对应插画、角色名、alt、六维通俗名、第二候选、分级分享操作；隐藏结局与邀请对比仍正确。
- [ ] 实现角色海报＋住民档案双栏、六维条、主次按钮层级和移动端顺序；装饰图片 `alt=""`/`aria-hidden`，角色图有本地化 alt。
- [ ] 验证 44px 触控目标、focus-visible、颜色之外的选中状态和 `prefers-reduced-motion`。
- [ ] 运行 HomePage、QuizPage、ResultPage 与 i18n 测试。
- [ ] Commit: `feat: rebuild quiz UI as ashtray apartment dossier`

---

### Task 5: 分享卡图片加载与视觉重制

**Files:**
- Modify: `app/src/share/card.ts`
- Modify: `app/src/share/card.test.ts`
- Modify: `app/src/pages/ResultPage.tsx` and tests

**Interfaces:**
- `CardOpts` 不含 `theme`
- `CardAssets = { frame?: CanvasImageSource; artwork?: CanvasImageSource }`
- `drawShareCard(ctx: Card2D, opts: CardOpts, assets: CardAssets): void`
- `loadCardAssets(resultId: Outcome['resultId'], size: keyof typeof CARD_SIZES): Promise<CardAssets>`，内部缓存成功加载的图片

- [ ] 写失败测试：成功素材路径会绘制正确尺寸的 frame 与结果 artwork；图片缺失时仍绘制完整文字卡；`CardOpts` 不需要主题。
- [ ] 运行定向测试并确认因新签名/加载器缺失失败。
- [ ] 扩展 `Card2D` 的 `drawImage` 最小接口，实现 frame→artwork→文字/六维/免责声明的稳定绘制顺序；保持 1080×1440、1080×1920。
- [ ] 实现图片缓存与加载失败回退。禁止在 Canvas 内绘制烟蒂、烟灰、杯渍或焦痕形状。
- [ ] 写失败测试：下载期间两个下载按钮禁用且不重复触发；成功或失败后恢复；失败不影响复制、邀请、重测。
- [ ] 实现异步下载状态与错误恢复；运行 share/card 与 ResultPage 测试。
- [ ] Commit: `feat: render generated artwork in share cards`

---

### Task 6: 完整验证与发布资产审计

**Files:**
- Modify: `app/README.md`
- Create/Modify: 必要的端到端或资产审计测试

- [ ] 增加资产审计测试：11 结果＋首页＋UI纹理/装饰/分享框架文件存在；构建入口不引用 `reference/`；运行时页面不引用官网原图 URL。
- [ ] 运行 `npm test`、`npm run lint`、`npm run build`，全部退出码为 0。
- [ ] 检查 `dist/` 不含 `reference/` 文件、`yanineko-anime.com` 或官方原图文件名。
- [ ] 在浏览器 360×800、768×1024、1280×720 验收：首页、未选/已选答题、常规结果、隐藏结果、带 `?inv=landlord` 的对比结果；确认无横滚、按钮不截断、图片不压正文。
- [ ] 键盘完成一遍测试；检查焦点、radio 朗读语义、减少动画；检查四语言最长标题与正文。
- [ ] 下载 3:4、9:16 分享图，确认人物、框架、文字和三条免责声明不碰撞。
- [ ] 更新 README 的单主题、美术来源、开发/构建/资产审计说明。
- [ ] Commit: `test: verify ashtray UI and generated release assets`

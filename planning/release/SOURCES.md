# 来源清单

除非条目另有注明，访问日期统一为 2026-08-04。

## 参考测试站

1. [鸟类转生测试](https://bird-endings.umiko.moe/)  
   用途：首页、答题页、结果页、进度恢复和分享流程的直接观察。在线页面显示 12 题、6 维、20 个常规结局与 3 个隐藏结局。
2. [页面基础样式](https://bird-endings.umiko.moe/_next/static/chunks/00g2ytnhn_136.css)  
   用途：字体栈、基础颜色与全局样式核对。动态构建文件名未来可能变化。
3. [页面组件样式](https://bird-endings.umiko.moe/_next/static/chunks/1rw8hugwx6-82.css)  
   用途：卡片、进度、结果页与响应式断点核对。动态构建文件名未来可能变化。
4. [当前业务脚本](https://bird-endings.umiko.moe/_next/static/chunks/08-o1hsmd50ii.js)  
   用途：只读核对题目计分、标准化、距离匹配、隐藏结局、本地存储与分享图逻辑。没有将该脚本保存进仓库。

搜索引擎缓存曾显示 18 + 2 结局，但直接访问的在线版本已经是 20 + 3；本项目以在线交互和当前客户端逻辑为准。

## 尼古喵喵官方与一手来源

1. [TV 动画《ヤニねこ》官方网站](https://yanineko-anime.com/)  
   级别：官方。用途：作品简介、角色、制作人员、播出信息、主视觉与角色图。
2. [Young Magazine《ヤニねこ》作品页](https://magazine.yanmaga.jp/c/yanineko)  
   级别：讲谈社官方。用途：原作、作者、连载状态与作品定位。
3. [YanMaga Web《ヤニねこ》目录](https://yanmaga.jp/comics/%E3%83%A4%E3%83%8B%E3%81%AD%E3%81%93)  
   级别：讲谈社官方。用途：连载起点、类型标签和公开话数目录。
4. [TOKYO MX《ヤニねこ》节目页](https://s.mxtv.jp/anime/yanineko/)  
   级别：官方播出机构。用途：播出与作品基本信息交叉核对。
5. [TV 动画《ヤニねこ》第 1 话第 5 张官方静帧](https://yanineko-anime.com/wp/wp-content/uploads/2026/07/yanineko_01-05.jpg)
   访问日期：2026-08-06。级别：官方。用途：仅作为原创 V2 公寓墙素材与配色参考；研究文件不进入发布包，也不作为构图或编辑目标。

## 发布生成素材溯源

- `site-badge-cat-paw-v1.png`：2026-08-08 由内置 ImageGen 从零生成无品牌猫爪/旧纸徽章，当前发布输入为 `exec-c7cae4ef-2a4b-4e4f-b45b-23d8d755b334.png`；未输入参考图、角色图或品牌图形，绿幕去背后归一化为 192 × 192 透明 PNG。
- `paper-crumple.webp`：2026-08-06 由内置 ImageGen 生成并经原始尺寸审阅，当前发布输入为 `exec-d4f70cd1-bfdc-47ba-bfce-f7045c74a904.png`。
- `yani.webp`：2026-08-07 由内置 ImageGen 从零生成吸烟后果场景，当前发布输入为 `exec-2a96a6cd-af59-4154-a121-593e1a711232.png`。调用仅输入官网 `chara-pic01.webp` / `chara-face01.webp` 作身份与服装参考；旧发布图、候选图和任何生成结果图均未作为输入。
- `yaku.webp`：2026-08-07 由内置 ImageGen 从零生成止痛药滥用后果场景，当前发布输入为 `exec-38cd5ccd-5608-4368-ae57-1e19c1285634.png`。调用仅输入官网 `chara-pic02.webp` / `chara-face02.webp` 作身份与服装参考；旧发布图、候选图和任何生成结果图均未作为输入。药板和药瓶无标识，画面不包含药名、剂量、说明或服用步骤。
- `repeater.webp`：2026-08-07 基于原始“八位住民机械地选择同一位置”概念，由内置 ImageGen 全新生成；当前发布输入为 `exec-ff074090-7a90-4c68-a349-9bca990eb53d.png`。为恢复八位原作人物的身份特征，最终调用仅传入四张临时身份板；身份板由官网八组 `chara-pic01..08` / `chara-face01..08` 原图非生成式排版而成。旧发布图、失败候选和任何生成结果图均未作为输入，因此不是编辑、重绘或续作流程。
- 五份生成素材均无外部候选 URL；站点徽章未使用任何输入图，官网身份原图和临时身份板只保留在忽略的 `.archive/research/reference/yanineko/assets/` 中，不进入 `public/` 或发布包。精确提示、输入映射、源/最终哈希与归一化记录见 `generated-assets/ashtray-ui-assets.md` 及 `ASSET_MANIFEST.md`。

## 次级来源

- [中文维基百科“尼古喵喵”](https://zh.wikipedia.org/wiki/%E5%B0%BC%E5%8F%A4%E5%96%B5%E5%96%B5)  
  只用于中文名称和检索线索，不用它覆盖官方角色信息。
- Bilibili 搜索结果和用户上传视频仅用于了解中文社区叫法，不作为设定或可下载素材来源。


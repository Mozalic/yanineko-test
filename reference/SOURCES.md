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

- 2026-08-06：内置 ImageGen 分别生成并经原始尺寸人工审阅的两份原创候选，随后作为当前发布素材的唯一输入：`paper-crumple.webp` 使用 `exec-d4f70cd1-bfdc-47ba-bfce-f7045c74a904.png`；`repeater.webp` 使用 `exec-a6ae2908-9e93-4d54-b7b3-c9187e3df292.png`。两者均无外部 URL、未使用官方图作为编辑目标，也未复制 `reference/` 文件；精确提示、源/最终哈希与归一化记录见 `docs/generated-assets/ashtray-ui-assets.md` 及 `reference/ASSET_MANIFEST.md`。

## 次级来源

- [中文维基百科“尼古喵喵”](https://zh.wikipedia.org/wiki/%E5%B0%BC%E5%8F%A4%E5%96%B5%E5%96%B5)  
  只用于中文名称和检索线索，不用它覆盖官方角色信息。
- Bilibili 搜索结果和用户上传视频仅用于了解中文社区叫法，不作为设定或可下载素材来源。


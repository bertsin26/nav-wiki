# Manifold Tech NAV WIKI

中英双语 Wiki，记录我们复现过、适配过的算法。VitePress 1.6.4，独立站点，不依赖任何外链 CDN。

线上地址：<https://nav-wiki.pages.dev/en/>

[![Ask DeepWiki](https://devin.ai/assets/askdeepwiki.png)](https://deepwiki.com/bertsin26/nav-wiki)

## 本地预览

```bash
npm install          # 慢的话：npm install --registry=https://registry.npmmirror.com
npm run docs:dev     # http://localhost:5173/nav-wiki/zh/ 与 /nav-wiki/en/
npm run docs:build   # 死链检查默认开启
npm run docs:preview
npm run check        # 中英结构一致性 + 脱敏扫描
```

## 目录

```
docs/
├── .vitepress/      # 配置、主题、共享导航数据
├── public/          # favicon、自绘 SVG 图
├── index.md         # 根路径语言入口：按浏览器语言跳 /zh/ 或 /en/
├── zh/              # 中文：首页、指南、条目
└── en/              # 英文：与 zh/ 完全同构
scripts/             # check-i18n.mjs、check-secrets.mjs、optimize-images.py
```

## 改 base path

`docs/.vitepress/config.ts` 里 `base` 默认取环境变量 `BASE_PATH`，缺省是 `/nav-wiki/`：

```bash
BASE_PATH=/wiki/ npm run docs:build
```

## 部署

推送到 `main` 后，`.github/workflows/deploy.yml` 会跑检查、构建并发布到 GitHub Pages，`actions/configure-pages` 会自动覆盖 `BASE_PATH`，不需要手改。旧 Netlify 配置已移除，Netlify 后台的 Git 连接需要手动断开。

## 加一个条目

1. 在 `docs/.vitepress/shared.ts` 的 `entries` 里加一条（slug + 中英标题和摘要）。
2. 新建 `docs/zh/entries/<slug>.md` 与 `docs/en/entries/<slug>.md`，按九节模板写。
3. 跑 `npm run check`。

模板和写作规范见 `docs/zh/guide/style.md`。

## 内容边界

- 只写已经公开的内容：上游公开仓库 + 已推送/合并到公开仓库的改动。
- 平台代号可以写（Go2、SW01、dobot_lumo 等）；IP、口令、场地名、数据集名、客户名、内网代码托管地址、内部项目代号一律不写。
- 效果只写相对值，绝对数字留给上游文档。
- `npm run check` 会扫描这些规则，命中即失败。

## 图片与视频

- 条目示意图：`docs/public/images/` 下的自绘 SVG。
- Real2Sim 效果图：`docs/public/images/real2sim-go2-multiview.webp`，来自 MT-Real2Sim 演示视频截帧（项目自有素材）；同名 `-480w.webp` / `-960w.webp` 由 `python3 scripts/optimize-images.py` 生成。
- 评测报告配图：`docs/public/images/lingbot-navi/` 下的 22 张 WebP（最大宽 1600，质量 85），来自内部飞书文档《Lingbot-nav 部分评测含实机》，随该报告一起入库；同名 `-480w.webp` / `-960w.webp` 是响应式变体，由 `python3 scripts/optimize-images.py` 生成并更新 `docs/.vitepress/theme/image-manifest.json`，`<Figure>` 会自动输出 `srcset`、宽高和懒加载，首屏图可加 `priority`。
- 评测报告视频：`docs/public/videos/lightnav-0/` 下的 2 段录像（1280 宽，MP4 + WebM 双格式，带封面图），来自内部飞书文档《LightNav-0 复现记录（Go2 语言导航 + 目标跟踪）》。
- 视频用 `<WikiVideo src="/videos/..." caption="..." />` 插入，支持 `.mp4` 和 `.webm`；`src` 放 MP4，另传 `webm` 时优先播 WebM、不支持再回退 MP4；`poster` 可选封面图。组件默认 `preload="none"`，不点播放不下载视频。
- 以后引入其他外部图片或视频，先在这里登记出处与许可证。

---
title: 条目模板与写作规范
---

# 条目模板与写作规范

新增条目时照这个模板写，中英文各一份，结构必须一致。

## frontmatter

两语言的 key 完全相同，只有值本地化。

| key | 说明 |
| --- | --- |
| `entry` | 条目 slug，与文件名一致 |
| `title` | 标题，与页面 H1 一致 |
| `summary` | 一句话摘要，用在首页卡片 |
| `upstream_repo` | 上游仓库 URL |
| `upstream_branch` | 参考分支 |
| `upstream_commit` | 参考 commit 短哈希 |
| `upstream_commit_date` | 该 commit 的日期 |
| `license` | 上游许可证 |
| `status` | `verified` / `partial` / `in-progress` |
| `last_synced` | 条目与上游对齐的日期 |
| `tags` | 标签数组 |

## 九节的顺序

| # | 中文 | English |
| --- | --- | --- |
| 1 | 这是什么 / 解决什么问题 | What it is / what problem it solves |
| 2 | 上游来源 | Upstream source |
| 3 | 算法与流程分解 | How it works, step by step |
| 4 | 复现环境 | Environment to reproduce |
| 5 | 怎么跑起来 | How to run |
| 6 | 我们改了什么（适配点） | What we changed (our adaptations) |
| 7 | 效果（只写相对值） | Results (relative only) |
| 8 | 已知限制 | Known limitations |
| 9 | 相关条目 | Related entries |

页面正文里用 `<EntryMeta />` 渲染元信息卡，用 `<div class="steps">` 包住有序列表渲染编号步骤，用 `<Figure>` 渲染带图注的图片。

## 写法要求

- 每节第一句给结论，别把结论埋在段落末尾。
- 命令放代码块，能直接复制。
- 适配点用表格，三列：改了什么 / 为什么 / 在哪。
- 效果只写相对值，例如"单次规划从跑不进控制周期，降到稳定跑在控制周期内"。
- 语言直白，能用日常词就不用论文词；缩写第一次出现时给全称。

## 不写什么

- 内网 IP、口令、账号、跳板机地址
- 场地名、数据集名、场景坐标
- 客户名、客户手册、内网代码托管地址
- 内部项目代号
- 没有公开的代码改动
- 绝对性能数字

## 加一个条目

1. 在 `docs/.vitepress/shared.ts` 的 `entries` 里加一条（slug 与中英标题）。
2. 新建 `docs/zh/entries/<slug>.md` 和 `docs/en/entries/<slug>.md`，按九节写。
3. 跑 `npm run check`，它会校验中英文件是否成对、frontmatter key 是否一致、条目是否正好九节、是否有敏感信息。

---
title: Entry template and writing rules
---

# Entry template and writing rules

When you add an entry, follow this template. Write one Chinese file and one English file with identical structure.

## Frontmatter

Both languages use exactly the same keys; only the values are localised.

| key | Meaning |
| --- | --- |
| `entry` | Entry slug, same as the file name |
| `title` | Title, identical to the page H1 |
| `summary` | One-line summary, used on the home page cards |
| `upstream_repo` | Upstream repository URL |
| `upstream_branch` | Reference branch |
| `upstream_commit` | Short hash of the reference commit |
| `upstream_commit_date` | Date of that commit |
| `license` | Upstream licence |
| `status` | `verified` / `partial` / `in-progress` |
| `last_synced` | Date this entry was aligned with upstream |
| `tags` | Array of tags |

## Order of the nine sections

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

In the page body, use `<EntryMeta />` for the metadata card, wrap ordered lists in `<div class="steps">` for numbered steps, and use `<Figure>` for captioned images.

## Writing rules

- Give the conclusion in the first sentence of each section; do not bury it at the end.
- Put commands in code blocks so they can be copied.
- Use a three-column table for adaptations: what changed / why / where.
- Results stay relative, for example "a single planning computation went from missing the control period to fitting inside it comfortably".
- Write plainly. If an everyday word works, do not reach for a paper word; spell out an abbreviation the first time.

## What never goes in

- Internal IPs, passwords, accounts, jump hosts
- Site names, dataset names, scene coordinates
- Customer names, customer manuals, internal code hosting URLs
- Internal project codenames
- Code changes that are not public
- Absolute performance numbers

## Adding an entry

1. Add an item to `entries` in `docs/.vitepress/shared.ts` (slug plus Chinese and English titles).
2. Create `docs/zh/entries/<slug>.md` and `docs/en/entries/<slug>.md` with the nine sections.
3. Run `npm run check`. It verifies that the two files exist as a pair, that the frontmatter keys match, that the entry has exactly nine sections, and that nothing sensitive slipped in.

---
title: How to read this wiki
---

# How to read this wiki

**Manifold Tech NAV WIKI** brings together two categories of public engineering documentation: the dedicated **ONS2** section covering one-click deployment, visual tuning, Web Console usage, installer downloads, and technical architecture, alongside **algorithm reproduction entries and field evaluation reports** in embodied navigation and simulation.

## Quick start: where to begin

Jump straight to the section that matches your current task:

| What you need right now | Recommended starting point | What it covers |
| --- | --- | --- |
| **Deploy ONS2 on a new onboard computer** | [ONS2 Deployment & Setup Guide](../tutorials/ons2-deploy-guide.md) | Hardware prep, one-click installer, visual tuning, map upload, and OTA |
| **Operate the onboard browser console** | [ONS2 Web Console Guide](../tutorials/ons2-web-console.md) | Patrol waypoints, voice/text commands, Teleop, Light/Dark themes, and diagnostics |
| **Download the graphical installer binary** | [ONS2 One-Click Installer](../downloads/odin-installer.md) | Windows / macOS / Linux downloads, launch steps, and SHA256 checksums |
| **Inspect architecture, reproductions, and benchmarks** | [Odin-Nav-Stack2 (ONS2)](../entries/odin-nav-stack2.md) · [Evaluation Reports](../reports/lingbot-navi.md) | Pipeline breakdowns, reproduction environments, adaptations, and test results |

## Algorithm entry structure and status badges

Pages under **Algorithm entries** and the ONS2 technical entry follow a fixed nine-section layout so you can compare systems side by side:

1. **Problem statement** and **upstream source** (scope and public baseline commit)
2. **Pipeline breakdown**, **reproduction environment**, and **how to run**
3. **Engineering adaptations**, **relative results**, **known limitations**, and **related entries**

Each entry displays a status badge in its metadata card:

| Status | Meaning |
| --- | --- |
| Verified | End-to-end pipeline reproduced and validated |
| Partially verified | Main flow works; specific scenarios or metrics fall short |
| In progress | Active work; updated as verification progresses |

## Reading and maintenance conventions

- **Verbatim technical identifiers**: Commands, config keys, ROS 2 topic names, paths, and filenames are kept untouched so they can be copied directly.
- **Relative results in algorithm entries**: Algorithm entries describe relative improvements rather than internal absolute benchmarks; see upstream repos for published numbers.
- **Public-safe content only**: No private network addresses, internal site names, credentials, or unpublished modifications appear in docs or screenshots.
- **Strict zh / en parity**: The Chinese version lives under `/zh/` with identical structure; contributors adding new algorithm entries can follow [Entry template and writing rules](./style.md).

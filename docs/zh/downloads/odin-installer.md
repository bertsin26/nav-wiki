---
title: ONS2一键安装程序
description: Windows / macOS / Linux 五端单文件图形安装向导下载与界面预览。
---

# ONS2一键安装程序

> 在操作电脑（Windows / macOS / Linux）上运行，通过局域网 SSH 一键将 **ONS2 v0.3.0** 部署至各类 Linux 机载电脑（`arm64` / `amd64`）。

## 下载对应平台安装包

<InstallerDownloads />

## 实操视频与界面预览

<WikiVideo
  src="/videos/ons2/ons2-installer-walkthrough.mp4"
  webm="/videos/ons2/ons2-installer-walkthrough.webm"
  poster="/videos/ons2/ons2-installer-walkthrough-poster.webp"
  title="ONS2 一键安装程序实操录屏"
  caption="录屏为真实安装向导界面：扫描、连接体检、一键安装与硬件验收，节奏按真人操作放慢。"
  duration="1:15"
/>

<StepCarousel
  :steps="[
    {
      tag: '装前体检',
      title: '自动识别架构、内存、磁盘与 Odin1 USB 3.0 速率',
      summary: '蓝色架构卡片明确提示应选 arm64 还是 amd64 镜像包，缺 Docker 时自动补装。',
      image: '/images/ons2/installer-connect.webp',
      alt: '装前体检与架构识别'
    },
    {
      tag: '安装进度（请勿断电）',
      title: '实时流式进度、终端日志与防断电警示',
      summary: '6 阶段状态清晰可见；安装完成后自动开放 :18090 控制台与 :18099 OTA 运维台。',
      image: '/images/ons2/installer-progress.webp',
      alt: '安装进度与防断电提示'
    }
  ]"
/>

## 运行方法

- **Windows**：下载 `.exe` 后直接双击，浏览器自动打开安装向导（如遇 SmartScreen 点「更多信息 → 仍要运行」）。
- **macOS / Linux**：终端赋权并运行：

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

> 装完后的调参、上传地图与 OTA 升级步骤见 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide)。

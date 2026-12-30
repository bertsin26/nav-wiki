---
title: 安装导航程序
description: 零基础友好的 ONS2 快速安装上手页：下载安装向导、运行图形化安装、跟着视频完成部署并打开 Web 控制台。
---

# 安装导航程序

> 在操作电脑（Windows、macOS 与 Linux）上运行，通过局域网 SSH 一键将 **ONS2 v0.3.0** 部署至各类 Linux 机载电脑（`arm64` 或 `amd64`）。

<Figure
  src="/images/ons2/installer-topology-zh.svg?v=4"
  alt="ONS2 一键安装向导在线与离线部署拓扑"
  caption="操作电脑通过局域网 SSH 部署机载电脑；在线模式由目标机拉取镜像，离线模式由主机直接流式推送镜像包。"
  :n="1"
  :priority="true"
/>

## 第 1 步：下载安装向导与导航安装包

先打开 [安装包下载链接](/zh/downloads/odin-installer)：

1. 按你的操作电脑系统下载 **安装向导**（支持 Windows、macOS 与 Linux）。
2. 如果机器人的机载电脑可以联网，只下载安装向导即可。
3. 如果机载电脑不能访问互联网，请同时下载对应架构的 **导航安装包（离线）**。

## 第 2 步：运行安装向导

- **Windows**：下载 `.exe` 后直接双击，浏览器自动打开安装向导（如遇 SmartScreen 点「更多信息 → 仍要运行」）。
- **macOS 与 Linux**：终端赋权并运行：

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

## 第 3 步：跟着视频完成一键图形安装

<WikiVideo
  src="/videos/ons2/ons2-installer-walkthrough.mp4"
  poster="/videos/ons2/ons2-installer-walkthrough-poster.webp"
  title="一键图形安装演示"
  caption="扫描局域网设备、配置 SSH 与底盘参数、自动完成 6 步安装并校验硬件验收。"
  duration="1:15"
/>

如果需要接线图、装前核对、离线安装细节或排障说明，请查看 [安装导航程序详细版](/zh/tutorials/ons2-deploy-guide)。

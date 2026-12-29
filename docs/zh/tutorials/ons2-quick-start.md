---
title: 快速安装和使用
description: 零基础友好的 ONS2 快速安装上手页：下载安装向导、运行图形化安装、跟着视频完成部署并打开 Web 控制台。
---

# 快速安装和使用

> 这一页只保留最少步骤：不需要懂机器人、ROS 或 Linux，按顺序下载、双击运行、跟着视频操作即可。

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

如果需要接线图、装前核对、离线安装细节或排障说明，请查看 [安装教程详细版](/zh/tutorials/ons2-deploy-guide)。

## 第 4 步：安装完成后打开 Web 控制台（视频待补充）

<div class="quickstart-video-placeholder">
  <div class="quickstart-video-placeholder__badge">视频录制中</div>
  <div class="quickstart-video-placeholder__title">演示视频录制中：安装完成后如何打开 Web 控制台并开始使用</div>
  <p>安装向导验收通过后，在同一局域网电脑的浏览器中打开 <code>http://&lt;机载电脑IP&gt;:18090</code>，即可进入 Web 控制台。</p>
</div>

下一步请阅读 [导航使用教程](/zh/tutorials/ons2-web-console)，学习巡检打点、语音指令、遥控接管与急停操作。

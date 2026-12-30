---
title: 安装包下载链接
description: Windows、macOS 与 Linux 五端单文件图形安装向导下载与离线镜像包说明。
---

# 安装包下载链接

## 下载安装向导

<InstallerDownloads />

## 下载导航安装包（离线）

运行安装向导到 **「安装来源与底盘配置」** 时，默认在线安装要求 Linux 机载电脑可以访问互联网并自行拉取导航栈镜像。如果机载电脑不能访问外网，请先在 **操作电脑** 上下载与目标架构匹配的 `.tar.zst` 镜像包，再在向导中选择 **「离线安装包（机载电脑免外网）」**。

| 机载电脑架构 | 典型设备 | 离线镜像包 |
| --- | --- | --- |
| `arm64` | Jetson Orin、RK3588、RK3576 或 Raspberry Pi | `odin-stack-0.3.0-arm64.tar.zst` |
| `amd64` | x86 NUC 或 Industrial PC（工控机） | `odin-stack-0.3.0-amd64.tar.zst` |

::: tip 下载入口
请先打开 [留形科技版本管理与下载中心](https://version.manifoldtech.cn/download/ons2?lang=zh)，进入 ONS2 导航栈镜像包区域下载对应架构的 `.tar.zst`；离线镜像包的直链稍后也会同步更新到本页。
:::

<Figure
  src="/images/ons2/installer-offline-source.webp"
  alt="安装来源与底盘配置中的离线安装包选项"
  caption="选择离线安装包后，可直接拖入或选择已下载的导航栈镜像。"
  :n="1"
/>

1. 在 **「安装来源与底盘配置」** 中切换到 **「离线安装包（机载电脑免外网）」**；
2. 拖入或选择已下载的 `.tar.zst` 文件；
3. 点击开始安装，向导会通过局域网 SSH 将镜像流式推送至机载电脑并完成部署。

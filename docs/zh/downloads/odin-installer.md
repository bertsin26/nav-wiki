---
title: ONS2一键安装程序
description: Windows / macOS / Linux 五端单文件图形安装向导下载与离线镜像包说明。
---

# ONS2一键安装程序

> 在操作电脑（Windows / macOS / Linux）上运行，通过局域网 SSH 一键将 **ONS2 v0.3.0** 部署至各类 Linux 机载电脑（`arm64` / `amd64`）。

<Figure
  src="/images/ons2/installer-topology-zh.svg?v=4"
  alt="ONS2 一键安装向导在线与离线部署拓扑"
  caption="操作电脑通过局域网 SSH 部署机载电脑；在线模式由目标机拉取镜像，离线模式由主机直接流式推送镜像包。"
  :n="1"
  :priority="true"
/>

## 下载一键安装向导

<InstallerDownloads />

## 下载离线导航栈镜像包（机载电脑无外网时使用）

运行安装向导到 **「安装来源与底盘配置」** 时，默认在线安装要求 Linux 机载电脑可以访问互联网并自行拉取导航栈镜像。如果机载电脑不能访问外网，请先在 **操作电脑** 上下载与目标架构匹配的 `.tar.zst` 镜像包，再在向导中选择 **「离线安装包（机载电脑免外网）」**。

| 机载电脑架构 | 典型设备 | 离线镜像包 |
| --- | --- | --- |
| `arm64` | Jetson Orin / RK3588 / RK3576 / Raspberry Pi | `odin-stack-0.3.0-arm64.tar.zst` |
| `amd64` | x86 NUC / Industrial PC（工控机） | `odin-stack-0.3.0-amd64.tar.zst` |

::: tip 下载入口
请先打开 [留形科技版本管理与下载中心](https://version.manifoldtech.cn/download/ons2?lang=zh)，进入 ONS2 导航栈镜像包区域下载对应架构的 `.tar.zst`；离线镜像包的直链稍后也会同步更新到本页。
:::

<Figure
  src="/images/ons2/installer-offline-source.webp"
  alt="安装来源与底盘配置中的离线安装包选项"
  caption="选择离线安装包后，可直接拖入或选择已下载的导航栈镜像。"
  :n="2"
/>

1. 在 **「安装来源与底盘配置」** 中切换到 **「离线安装包（机载电脑免外网）」**；
2. 拖入或选择已下载的 `.tar.zst` 文件（也可以直接填写本机离线包完整路径，免拷贝、传输更快）；
3. 点击开始安装，向导会通过局域网 SSH 将镜像流式推送至机载电脑并完成部署。

## 运行方法

- **Windows**：下载 `.exe` 后直接双击，浏览器自动打开安装向导（如遇 SmartScreen 点「更多信息 → 仍要运行」）。
- **macOS / Linux**：终端赋权并运行：

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

> 完整的 1:15 实操视频、安装后调参、上传地图与 OTA 升级步骤见 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide)。

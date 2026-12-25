---
title: ONS2一键安装程序
---

# ONS2一键安装程序

面向 Odin-Nav-Stack2（ONS2）3D 导航栈的跨平台单文件图形化部署工具：主机零依赖运行，自动发现并连接机载电脑，完成环境体检、Docker 部署、离线镜像推入与硬件验收。

## 下载五端单文件安装器

按你当前主机（用于连接机载电脑的笔记本或台式机）的操作系统与架构下载对应单文件：

<InstallerDownloads />

| 平台 | 架构 | 文件名 | 大小 | 下载 |
| --- | --- | --- | --- | --- |
| Windows | x86_64 (`amd64`) | `odin-installer-windows-amd64.exe` | 6.8 MB | [直接下载](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-windows-amd64.exe) |
| macOS（Apple Silicon） | `arm64` | `odin-installer-darwin-arm64` | 6.5 MB | [直接下载](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-darwin-arm64) |
| macOS（Intel） | x86_64 (`amd64`) | `odin-installer-darwin-amd64` | 6.8 MB | [直接下载](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-darwin-amd64) |
| Linux | x86_64 (`amd64`) | `odin-installer-linux-amd64` | 6.6 MB | [直接下载](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-linux-amd64) |
| Linux | `arm64` | `odin-installer-linux-arm64` | 6.4 MB | [直接下载](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-linux-arm64) |

## 启动方式

**Windows（x64）**

下载后直接双击 `odin-installer-windows-amd64.exe`（或在终端运行），程序会自动在本地空闲端口拉起向导并在系统默认浏览器中打开。

**macOS（Apple Silicon / Intel）**

首次运行需赋予可执行权限；若触发 Gatekeeper 提示，先移除隔离属性再启动：

```bash
chmod +x ./odin-installer-darwin-arm64
xattr -d com.apple.quarantine ./odin-installer-darwin-arm64 2>/dev/null || true
./odin-installer-darwin-arm64
```

Intel 芯片 Mac 将文件名替换为 `odin-installer-darwin-amd64`。

**Linux（x64 / arm64）**

```bash
chmod +x ./odin-installer-linux-amd64
./odin-installer-linux-amd64
```

ARM64 Linux 主机将文件名替换为 `odin-installer-linux-arm64`。如需指定端口或不自动拉起浏览器，可附加 `--port 18088 --no-open`。

## 安装流程与功能

<div class="steps">

1. **连接机载电脑**：将主机与机载电脑接入同一局域网或网线直连，在向导中一键扫描局域网 SSH 设备或手动填入机载电脑 IP 与账号。
2. **装前体检与修复建议**：自动检测机载电脑架构（支持 RK3588 / RK3576 `arm64` 与 Intel NUC `amd64`）、内存、磁盘、内核、网络、USB 规则与端口占用，发现问题直接给出可执行修复提示。
3. **一键 Docker 部署与镜像导入**：自动通过多镜像源安装基础依赖与 Docker（机载电脑无外网时自动复用主机侧跳板代理），支持导入离线 `.tar.zst` 镜像包或按签名 OTA 清单拉取升级。
4. **装后硬件验收与打开控制台**：自动等待 Web 控制台（`:18090`）与 Brain 服务（`:18091`）就绪并完成 Odin1 USB 与后台自启验收，完成后直接点击页面底部按钮打开车载 Web 控制台。

</div>

::: warning 安装期间请勿断电
向导执行依赖安装、镜像写入与容器拉起期间，**请勿给机载电脑断电或重启，勿断开网络或关闭浏览器页面**，等待第 4 步硬件与链路验收全部通过后再操作。
:::

<Figure
  :n="1"
  src="/images/ons2/installer-connect.webp"
  alt="ONS2 一键安装程序装前体检界面"
  caption="装前环境体检界面：自动识别目标设备架构并给出对应镜像包指引，逐项列出硬件、USB 3.0 与端口检查结果。"
/>

<Figure
  :n="2"
  src="/images/ons2/installer-progress.webp"
  alt="ONS2 一键安装程序安装进度与请勿断电提示"
  caption="一键安装过程界面：顶部常驻「请勿断电」醒目提示，实时展示流式镜像推送进度、6 步执行状态与安装日志。"
/>

## 校验下载完整性

下载 [SHA256SUMS.txt](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/SHA256SUMS.txt) 后，可在本地核对校验和：

```bash
# Linux
sha256sum -c SHA256SUMS.txt --ignore-missing

# macOS
shasum -a 256 -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows (PowerShell)
Get-FileHash .\odin-installer-windows-amd64.exe -Algorithm SHA256
```

| 文件名 | SHA256 |
| --- | --- |
| `odin-installer-windows-amd64.exe` | `cd5757e12f5908456a9c57f5775db6bda5da57af1c25c30e4dd8eb0c7a33bb03` |
| `odin-installer-darwin-arm64` | `61a5d96655e6bdd1b223e7550440536d8dd2cd5f6598de009a1c8644f9f1f9d3` |
| `odin-installer-darwin-amd64` | `184164cb3beecd70859d2d034c83547941d4803a643237271a0bcc9305d21920` |
| `odin-installer-linux-amd64` | `186ace89e4c32cd7608e66f0af1c418f5c5cce5728077750133019415dd08a75` |
| `odin-installer-linux-arm64` | `90c062ca9f142a497795b1a18808a64f8e099ca22bafbd8f97590a9f98954cfc` |

## 相关页面

- [ONS2 从 0 部署使用教程](../tutorials/ons2-deploy-guide.md)
- [ONS2 Web 端控制台使用教程](../tutorials/ons2-web-console.md)
- [Odin-Nav-Stack2（ONS2）算法条目](../entries/odin-nav-stack2.md)
- [GitHub Release：odin-installer-v1.0.0](https://github.com/bertsin26/nav-wiki/releases/tag/odin-installer-v1.0.0)

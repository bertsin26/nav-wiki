---
title: 开发板系统烧录教程
description: 面向 ONS2 机载电脑的系统烧录指南，覆盖 NVIDIA Jetson Orin、瑞芯微 RK3588、x86 工控机与树莓派四类板型的镜像选择、进入烧录模式、写入与首次启动检查。
---

# 开发板系统烧录教程

> 目标是把机载电脑刷成 ONS2 可用的 **Ubuntu 24.04**，再进入 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide)。

## 烧录前准备

ONS2 对机载电脑的最低要求是 `Ubuntu 24.04`、内存 2 GB 以上、可用存储 15 GB 以上，架构为 `arm64`（aarch64）或 `amd64`（x86_64）。烧录前先按下表确定目标系统与烧录方式。

| 板型 | 目标系统 | 烧录方式 | 主机侧工具 |
| --- | --- | --- | --- |
| NVIDIA Jetson Orin | JetPack 7.2（Jetson Linux r39.2，Ubuntu 24.04 根文件系统） | 恢复模式 + 主机刷机 | Jetson ISO / SDK Manager / `flash.sh` |
| 瑞芯微 RK3588 | 板卡厂商配套的 Ubuntu 镜像 | Loader 或 Maskrom 模式 | RKDevTool（Windows）/ `upgrade_tool`（Linux） |
| x86 工控机与迷你主机 | Ubuntu 24.04 LTS 官方镜像 | U 盘启动盘安装 | Rufus / balenaEtcher / `dd` |
| 树莓派与其它 ARM 板 | Ubuntu 24.04 arm64 镜像 | 写启动介质 | Raspberry Pi Imager |

通用准备事项：

- 烧录会清空目标介质上的全部数据，先备份需要保留的文件。
- 使用板卡厂商或官方渠道发布的镜像，下载后核对校验值（SHA-256）。
- 准备稳定电源。写入与校验期间不要断电，也不要拔掉数据线。
- 准备显示器与键盘，或 USB 转 TTL 串口线，用于首次启动与排查。

::: warning 镜像与板型必须匹配
不同板型的镜像不能互换。瑞芯微与其它 ARM 板型的镜像、Loader 文件与板型和内存配置绑定，混用可能导致设备无法启动。
:::

## NVIDIA Jetson Orin 系列

### 选择 JetPack 版本

Jetson 的系统版本由 JetPack 决定，两代产品的根文件系统不同：

| JetPack | Jetson Linux | 内核 | 根文件系统 | 是否满足 ONS2 |
| --- | --- | --- | --- | --- |
| 7.2.x | r39.2.x | 6.8 | Ubuntu 24.04 | 满足 |
| 6.2 | r36.4.x | 5.15 | Ubuntu 22.04 | 不满足 |

版本清单以 [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads) 为准。

### 三种安装方式

| 方式 | 主机要求 | 适用场景 |
| --- | --- | --- |
| Jetson ISO | Windows、macOS 或 Linux，用于制作安装 U 盘 | JetPack 7.2 及以上的首次安装，不需要 Ubuntu 主机 |
| SDK Manager | Ubuntu 20.04 或 22.04 的 x86_64 主机 | 需要图形化引导、恢复设备或安装 JetPack 组件 |
| 刷机脚本 | Ubuntu x86_64 主机 | 自动化与批量刷机 |

### 进入 Force Recovery 模式

主机刷机前必须让设备进入 Force Recovery 模式：

1. 设备断电。
2. 按住 Force Recovery 按键；Jetson Orin Nano 开发套件可用跳线或回形针短接 `J14` 排针的 **pin 9 与 pin 10**。部分载板的做法是按住 **RECOVERY** 键再按 **RESET** 键。
3. 接通电源，主机识别到设备后松开按键。
4. 在 Ubuntu 主机执行 `lsusb`，确认出现 NVIDIA 设备后再开始刷机。

<Figure src="/images/ons2/wiring/flash-orin-nx-zh.svg" alt="Jetson Orin NX 载板连电脑刷机接线示意" caption="Jetson Orin NX 载板刷机接线：左侧 Type-C 直连 Ubuntu 主机、右侧接 XT30 电源。" />

> **刷机接线与按键顺序**：① 断电先接好左侧 **Type-C 刷机数据线** → ② 按住左侧中间 **REC 恢复键** 不放，同时接通右侧 **XT30 电源** → ③ 保持约 3 秒后松手，在主机执行 `lsusb` 看到 NVIDIA 设备即可开始刷机。

### 使用 SDK Manager

在 Ubuntu 22.04 主机上安装并启动：

```bash
wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-keyring_1.1-1_all.deb
sudo dpkg -i cuda-keyring_1.1-1_all.deb
sudo apt-get update
sudo apt-get -y install sdkmanager
sdkmanager
```

刷机流程：

1. 用 NVIDIA 开发者账号登录 SDK Manager。
2. 用数据线连接设备的 USB-C 口与主机，设备以 Force Recovery 模式上电，选择对应设备型号。
3. 取消 **Host Machine**，只保留 Jetson 目标设备。
4. 只勾选 **Jetson Linux**（只刷 BSP 时），接受许可协议，输入主机 `sudo` 密码。
5. 等待下载与镜像生成。
6. **OEM Configuration** 选 **Runtime**，存储选 **NVMe** 或 **SD Card**，点击 **Flash**。
7. 刷机完成后取下 `J14` 跳线，重新上电，完成首次系统配置（`oem-config`）。

### 使用刷机脚本

```bash
sudo tools/l4t_flash_prerequisites.sh
sudo ./flash.sh <board> mmcblk0p1
```

`<board>` 的取值以 Jetson Linux 开发者指南的 **Jetson Modules and Configurations** 表为准，例如 `jetson-agx-orin-devkit`。也可以使用自动识别载板的脚本：

```bash
sudo ./nvsdkmanager_flash.sh --storage nvme0n1p1
```

`--storage` 可取 `nvme0n1p1`、`sda1`、`mmcblk0p1` 等，取决于目标存储。

::: warning JetPack 7.2 的固件前提
Jetson Orin Nano 开发套件安装 JetPack 7.2 及以上版本前，设备需要先具备 JetPack 6.x 世代的 UEFI/QSPI 固件。出厂固件较旧的套件需要先完成 JetPack 6.x 更新路径，再刷 7.2 镜像。
:::

JetPack 6.2 及以上默认电源模式为 25W。需要满性能时，在桌面顶栏点击电源模式，选择 **MAXN SUPER**。

## 瑞芯微 RK3588 / RK3576 系列

瑞芯微板卡的镜像由板卡厂商提供，是否提供 Ubuntu 24.04 版本需要按板型确认。没有 24.04 镜像的板型不要部署 ONS2。

### 安装驱动与工具

1. 从板卡厂商的资源页下载 RKDevTool、驱动助手（DriverAssistant）与系统镜像，分别解压。
2. 首次使用时运行驱动助手中的 `DriverInstall.exe`，点击 **驱动安装**，完成后打开 `RKDevTool.exe`。

### 进入烧录模式

1. 断开开发板电源。
2. 用 USB 数据线把 **OTG** 口直连电脑，不要经过 Hub。
3. 按住 **Recovery** 或 **Maskrom** 键再上电。
4. 工具底部出现设备提示后松开按键。

<StepCarousel
  :steps="[
    {
      tag: 'RK3588',
      title: 'RK3588 开发板连电脑烧录接线',
      summary: '右侧 USB 2.0 OTG Type-C 直连电脑，同时接 DC 12V 电源；断电按住右侧第 3 颗 RECOVERY 键上电进 LOADER（救砖按板面 MASKROM 键）。',
      image: '/images/ons2/wiring/flash-rk3588-zh.svg',
      alt: 'RK3588 开发板连电脑烧录接线示意'
    },
    {
      tag: 'RK3576',
      title: 'RK3576 开发板连电脑烧录接线',
      summary: '顶部 USB 3.0 OTG Type-C 直连电脑，同时接 DC 12V 电源；断电按住右侧第 3 颗 RECOVERY 键上电进 LOADER（救砖用 MASKROM 键在主板背面）。',
      image: '/images/ons2/wiring/flash-rk3576-zh.svg',
      alt: 'RK3576 开发板连电脑烧录接线示意'
    }
  ]"
/>

> **烧录步骤说明**：① 断电按住 **RECOVERY 键** 不放（系统损坏救砖时改按 **MASKROM 键**）→ ② 插好 **Type-C 烧录数据线**（勿用纯充电线，不要经过 Hub）并接通 **DC 12V 电源** → ③ 烧录工具底部提示识别到 **LOADER / MASKROM 设备** 后松手，即可刷入镜像。

底部提示的含义：

| 底部提示 | 可执行的操作 |
| --- | --- |
| 发现一个 LOADER 设备 | 可直接烧录分区镜像或升级固件 |
| 发现一个 MASKROM 设备 | 可直接升级固件；单独写分区、擦除或切换存储前需先下载 Boot |
| 发现多个设备 | 在右下角设备列表中选中目标板 |
| 没有发现设备 | 检查驱动、接线与上电顺序 |

### 整包烧录

首次安装系统使用板卡配套的 `update.img`：

1. 打开 **升级固件** 页，点击 **固件**，选择解压后的 `update.img`。
2. 等待工具读取固件信息，核对文件路径、芯片信息与板型。
3. 确认设备处于 MASKROM 或 LOADER 模式。
4. 点击 **升级**，等待日志显示 **下载固件成功**。期间保持供电与 USB 连接。

### 下载 Boot

在 MASKROM 模式下，单独写分区、擦除或切换存储之前，需要先把升级代码加载到内存：

1. 打开 **下载镜像** 页，取消所有行的勾选。
2. 双击第一行的 **名字**，在下拉列表中选择 `LoaderToDDR`。
3. 点击该行右侧的 **…**，选择配套的 Loader 文件，例如 `MiniLoaderAll.bin`。
4. 只勾选 `LoaderToDDR` 这一行，点击 **执行**。日志提示下载 Boot 成功后，取消勾选再继续后续操作。

Boot 只加载到内存，不写入存储，设备断电后需要重新加载。

### Linux 主机

Linux 主机可使用厂商提供的 `upgrade_tool` 命令行工具。命令行模式不能选择 Maskrom 设备，参数与整包烧写方式以板卡厂商文档为准。

## x86 工控机与迷你主机

### 制作启动盘

从 Ubuntu 官网下载 24.04 LTS 镜像，准备 8 GB 及以上的 U 盘。制作过程会覆盖 U 盘上的全部数据。

| 主机系统 | 工具 | 关键步骤 |
| --- | --- | --- |
| Windows | Rufus | 分区方案选 GPT，目标系统选 UEFI (non CSM)；提示 ISOHybrid 镜像时确认 **Write in ISO Image mode** |
| macOS | balenaEtcher | Flash from file → Select target → Flash! |
| Linux | Disks / Startup Disk Creator | Disks 中选择 U 盘 → Drive Options → Restore Disk Image… |
| Linux 命令行 | `dd` | 先确认设备名再写入 |

命令行写入示例：

```bash
lsblk --scsi
sudo umount /dev/sdX*
sudo dd if=<镜像路径> of=/dev/sdX bs=4M conv=fsync status=progress
```

`of` 必须指向 U 盘设备本身，而不是分区；设备名写错会破坏主机系统。

::: warning 避免使用 Ventoy 1.1.11
Ubuntu 官方文档指出 Ventoy 1.1.11 存在导致 Ubuntu 安装失败的问题，需要改用其它版本或其它制作工具。
:::

### 安装系统

1. 插入启动 U 盘并重启设备。
2. 开机时按启动菜单按键（通常为 `F12`），选择从 U 盘启动。
3. 按安装向导完成安装，建议选择最小安装并安装第三方驱动。

<Figure src="/images/ons2/wiring/flash-nuc-zh.svg" alt="NUC 迷你主机 U 盘安装 Ubuntu 24.04 接线示意" caption="NUC 迷你主机 U 盘安装接线：后置接 DC 电源、HDMI 显示器、网线与启动 U 盘，前置接口接键盘鼠标。" />

> **安装步骤说明**：① 插好 **Ubuntu 24.04 启动 U 盘**、**HDMI 显示器**、键鼠与 **DC 电源**（建议同时接好网线）→ ② 开机按 **F12** 选择从 U 盘引导完成安装 → ③ 安装完成后拔出 U 盘重启，进入系统开启 SSH 即可。

## 树莓派与其它 ARM 板

### 系统选择

ONS2 需要 Ubuntu 24.04。Raspberry Pi OS 基于 Debian，不满足该前提。应写入 Ubuntu 24.04 的 arm64 镜像，可在 Imager 的操作系统列表中选择，或下载镜像后用 **使用自定义** 写入。

### 使用 Raspberry Pi Imager

Imager 依次引导 **设备**、**操作系统**、**存储**、**自定义**、**写入** 五个选项卡：

1. **设备**：选择树莓派型号，Imager 会据此过滤操作系统列表。
2. **操作系统**：选择 Ubuntu 24.04；写入本机已下载的镜像时，选择列表底部的 **使用自定义**，支持 `.img`、`.wic`、`.zip`、`.gz`、`.xz`、`.zst`。
3. **存储**：选择目标存储设备。保持 **排除系统驱动器** 勾选，避免误擦主机磁盘。
4. **自定义**：预设主机名、本地化、用户名与密码、Wi-Fi，并在 **远程访问** 中开启 **启用 SSH**。无显示器部署必须在此完成网络与 SSH 配置。
5. **写入**：核对摘要后点击 **写入**，在警告对话框中选择 **我已了解，擦除并写入**。
6. 等待写入与校验完成。校验用于确认介质上的镜像与原始镜像一致，不建议跳过。

### 命令行批量写入

```bash
sudo rpi-imager --cli --sha256 <hash> <image> <device>
```

命令行模式在擦除存储设备前不会要求确认，执行前必须核对 `<device>`。

### 其它 ARM 板

原则与上述一致：使用厂商提供的 Ubuntu 24.04 arm64 镜像与配套烧录工具，按板型手册进入烧录模式。厂商未提供 24.04 镜像的板型不要部署 ONS2。

## 烧录后检查

1. 登录系统，确认发行版与架构：

   ```bash
   cat /etc/os-release
   uname -m
   ```

   发行版应为 24.04，架构应为 `aarch64` 或 `x86_64`。

2. Jetson 设备确认 Jetson Linux 版本：

   ```bash
   cat /etc/nv_tegra_release
   ```

3. 确认网络与远程访问可用，在操作电脑上通过 SSH 登录机载电脑，并记录其 IP。
4. 检查可用存储与内存是否满足 ONS2 要求：

   ```bash
   df -h
   free -h
   ```

5. 以上检查通过后，进入 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide) 完成装机。

## 常见问题

| 现象 | 排查方向 |
| --- | --- |
| 主机识别不到设备 | 更换数据线与 USB 接口；确认设备已进入恢复、Loader 或 Maskrom 模式；Windows 确认已安装驱动；Jetson 用 `lsusb` 确认 |
| 烧录中途断电或中断 | 重新进入烧录模式后重刷；确认电源与数据线连接稳定 |
| 刷完无法启动 | 核对镜像与板型、存储介质是否匹配；瑞芯微板卡检查启动拨码开关是否恢复正常启动设置；x86 检查 UEFI 启动顺序 |
| 系统不是 Ubuntu 24.04 | Jetson 误用了 JetPack 6.x；树莓派误用了 Raspberry Pi OS；按板型重新选择镜像后重刷 |
| 存储空间不足 | ONS2 至少需要 15 GB 可用空间，重新分区或更换更大容量的存储介质 |
| 写入或校验反复失败 | 更换读卡器、USB 接口或存储介质；容量虚标的存储卡会反复校验失败 |

## 参考资料

- [Jetson Orin Nano Developer Kit User Guide — BSP Setup](https://docs.nvidia.com/jetson/orin-nano-devkit/user-guide/latest/setup_bsp.html)
- [NVIDIA Jetson Linux Developer Guide — Flashing Support](https://docs.nvidia.com/jetson/archives/r39.2.1/DeveloperGuide/SD/FlashingSupport.html)
- [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads)
- [ArmSoM — RKDevTool 使用手册](https://docs.armsom.org/zh/getting-start/rkdevtool)
- [Ubuntu — Create a bootable USB stick](https://ubuntu.com/desktop/docs/en/latest/how-to/create-a-bootable-usb-stick/)
- [Raspberry Pi Documentation — Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html)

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
| 瑞芯微 RK3588 / RK3576 | 对应板型的 Ubuntu 24.04 镜像（`update-*.img` 或 Armbian `.img`） | USB OTG 烧录 eMMC / 读卡器写 TF 卡 | `RKDevTool`（Windows）/ `upgrade_tool`（Linux）/ `balenaEtcher` |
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

<Figure src="/images/ons2/wiring/flash-orin-nx-zh.svg?v=2" alt="Jetson Orin NX 载板连电脑刷机接线示意" caption="Jetson Orin NX 载板刷机接线：左侧 Type-C 直连 Ubuntu 主机、右侧接 XT30 电源。" />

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

瑞芯微开发板由各板卡厂商提供配套镜像，且不同主机系统（Windows / Linux）与不同镜像格式的烧录工具不一样。动手前按下面 4 步逐一核对，可避免 90% 的踩坑。

### 第一步：核对板型、镜像格式与 TF 卡位置

1. **确认芯片与系统版本**：`RK3588` 只能刷 `rk3588` 镜像，`RK3576` 只能刷 `rk3576` 镜像，**严禁跨板型混刷**；并确认系统为 **Ubuntu 24.04**（文件名通常含 `ubuntu2404` 或 `noble`）。
2. **区分两类常见镜像格式**（看文件名前缀就能分清）：

| 镜像类型 | 常见文件名特征 | 写入目标与工具 |
| --- | --- | --- |
| **瑞芯微整包固件** | `update-<芯片>-<板型>-ubuntu2404-*.img` | 通过 USB 烧录到板载 **eMMC**（Windows 用 `RKDevTool` 升级固件；Linux 用 `upgrade_tool uf`） |
| **原始磁盘镜像（如 Armbian）** | `Armbian-*-noble-*.img`（含 GPT 分区表） | 可用**读卡器**写 **TF 启动卡**（`balenaEtcher` / `dd`），或通过 USB 按地址 `0x0` 写入 eMMC（须配套同板型 `MiniLoaderAll*.bin`） |

::: warning TF 卡千万别插错位置
- **用 USB 线往板载 eMMC 烧录系统时**：请**先拔掉开发板上的 TF 卡**，避免烧录完重启时抢占引导。
- **制作 TF 启动卡时**：请把 TF 卡插入**电脑的 USB 读卡器**（不要插在开发板上），电脑才能识别到磁盘设备。
:::

### 第二步：按你的电脑系统下载工具（Windows / Linux）

板卡厂商资料页提供的 `RKDevTool_Win_X64` 仅限 Windows 使用；**Linux（Ubuntu）主机不能运行 `.exe`，但也无需安装驱动**，直接用瑞芯微官方 Linux 工具 `upgrade_tool` 即可：

- **Linux（Ubuntu）主机**：在终端下载并解压瑞芯微 `upgrade_tool`（免装驱动）：

  ```bash
  wget https://dl.radxa.com/rock/tools/linux/upgrade_tool_v2.30_for_linux.zip
  unzip upgrade_tool_v2.30_for_linux.zip
  cd upgrade_tool_v2.30_for_linux
  chmod +x upgrade_tool
  ```

- **Windows 主机**：从板卡厂商资料页下载 `DriverAssitant`（驱动助手）与 `RKDevTool`，分别解压；首次使用先运行 `DriverInstall.exe` 点击 **驱动安装**，完成后再打开 `RKDevTool.exe`。

### 第三步：进入烧录模式（按键与设备检查）

先用 USB 数据线把开发板的 **OTG Type-C 口**直连电脑（不要经过 USB Hub，不要用纯充电线），再按以下任一方式进入烧录模式：

- **断电状态进入（推荐）**：拔掉 DC 12V 电源 → 左手按住 **RECOVERY 键**不放（系统损坏救砖时改按 **MASKROM 键**）→ 插上 DC 12V 电源 → 保持约 3 秒待主机识别后松手。
- **已通电状态进入**：接好 USB 烧录线与电源 → 左手一直按住 **RECOVERY 键**（或 **MASKROM 键**）不放 → 右手短按一下 **RESET 键** → 保持 2~3 秒待主机识别后松手。

::: tip 进入烧录模式后「风扇停转 / 黑屏」是正常现象
进入 LOADER / MASKROM 模式后，主板只运行底层引导程序、不会启动系统 PWM 风扇控制与画面输出，因此**散热风扇停止转动、显示器黑屏完全正常**，并不是板子断电或损坏。直接用下方 `lsusb` 确认即可。
:::

<StepCarousel
  :steps="[
    {
      tag: 'RK3588',
      title: 'RK3588 开发板连电脑烧录接线',
      summary: '右侧 USB 2.0 OTG Type-C 直连电脑，同时接 DC 12V 电源；按住右侧第 3 颗 RECOVERY 键上电（或通电短按 RESET）进 LOADER，救砖按板面 MASKROM 键。',
      image: '/images/ons2/wiring/flash-rk3588-zh.svg?v=2',
      alt: 'RK3588 开发板连电脑烧录接线示意'
    },
    {
      tag: 'RK3576',
      title: 'RK3576 开发板连电脑烧录接线',
      summary: '顶部 USB 3.0 OTG Type-C 直连电脑，同时接 DC 12V 电源；按住右侧第 3 颗 RECOVERY 键上电（或通电短按 RESET）进 LOADER，救砖用 MASKROM 键在主板背面。',
      image: '/images/ons2/wiring/flash-rk3576-zh.svg?v=2',
      alt: 'RK3576 开发板连电脑烧录接线示意'
    }
  ]"
/>

> **烧录步骤说明**：① 拔掉主板 TF 卡（烧 eMMC 时），按住 **RECOVERY 键**不放（救砖改按 **MASKROM 键**）→ ② 接好 **OTG Type-C 数据线**并接通 **DC 12V 电源**（已通电时短按 **RESET 键**）→ ③ 确认主机识别到 **LOADER / MASKROM 设备**后松手，再开始烧录。

**如何确认真的进入烧录模式？**

- **Linux 主机**：执行 `lsusb` 并配合 `sudo ./upgrade_tool ld` 检查：

  | `lsusb` 设备 ID | 含义 | 处理方式 |
  | --- | --- | --- |
  | `2207:0006` | 板子处于**正常开机 / ADB 模式**（尚未进烧录模式） | 重新按住 `RECOVERY` + 短按 `RESET`（或断电重按） |
  | `2207:350b`（RK3588）/ `2207:350e`（RK3576） | **已进入 LOADER / MASKROM 烧录模式** | 执行 `sudo ./upgrade_tool ld`，看到 `Mode=Loader` 或 `Mode=Maskrom` 即可刷机 |
  | 没有任何 `2207:*` 设备 | 数据线为纯充电线、插错了口或未接通 DC 12V | 更换支持数据的 USB 线、直连主板 OTG 口并检查 12V 供电 |

- **Windows 主机**：看 `RKDevTool` 底部状态栏：
  - **发现一个 LOADER 设备**：可直接升级整包固件或烧录分区；
  - **发现一个 MASKROM 设备**：可直接升级整包固件；单独写分区或擦除 Flash 前需先下载 Boot（`LoaderToDDR`）；
  - **没有发现设备**：检查 `DriverInstall.exe` 驱动、USB 线与按键顺序。

### 第四步：执行烧录（按主机系统与镜像类型选择）

#### 方案 A · Linux 主机用 `upgrade_tool` 刷入板载 eMMC

- **烧录 `update-*.img` 整包固件（最常用）**：

  ```bash
  # 可选：1 秒核对文件头是否为瑞芯微整包固件（应输出 RKFW）
  head -c 4 /path/to/update-*.img; echo

  # 1. 查看设备（Ubuntu 桌面用户在 plugdev 组通常免 sudo；若提示权限不足加 sudo）
  ./upgrade_tool ld
  # 正常输出示例：DevNo=1  Vid=0x2207,Pid=0x350b,...  Mode=Loader

  # 2. 整包烧录到板载 eMMC（约 4 GB 镜像耗时 2~3 分钟，期间切勿断电或拔线）
  ./upgrade_tool uf /path/to/update-*.img
  ```

  进度跑到 `Download Image... (100%)` 并输出 **`Download Firmware Success`** 与 **`Upgrade firmware ok.`** 即表示烧录完成。**此时切勿立刻断电**，等待 1~2 分钟让开发板自动重启并完成首次系统初始化（`lsusb` 会从 `2207:350b` 恢复为正常开机 `2207:0006`，风扇/指示灯恢复工作）。

- **烧录 Armbian 等原始磁盘 `.img` 到 eMMC**（需从同镜像目录获取配套 `MiniLoaderAll*.bin`）：

  ```bash
  sudo ./upgrade_tool db /path/to/MiniLoaderAll.bin   # 先将 Loader 加载到内存
  sudo ./upgrade_tool wl 0 /path/to/Armbian-*.img     # 从 0 地址写入 eMMC
  sudo ./upgrade_tool rd                              # 重启开发板
  ```

#### 方案 B · Windows 主机用 `RKDevTool` 刷入板载 eMMC

- **烧录 `update-*.img` 整包固件**：切到 **升级固件** 页 → 点 **固件** 选择解压后的 `update-*.img` → 核对芯片与路径无误后点 **升级** → 等待日志显示 **下载固件成功**。
- **烧录 Armbian 等原始磁盘 `.img`**：切到 **下载镜像** 页 → 右键分区表选 **导入配置（Load Config）** 导入同目录 `.cfg` → 为 `Loader` 选配套 `MiniLoaderAll*.bin`、为 `Image` 选 `Armbian-*.img` → **务必勾选「按地址写入（Write by Address）」** → 点 **执行**。
- **MASKROM 下单独写分区 / 擦除前先加载 Boot**：在 **下载镜像** 页取消全部勾选 → 首行双击名字选 `LoaderToDDR` 并指定配套 `MiniLoaderAll*.bin` → 仅勾选该行点 **执行**（Boot 仅加载到内存，断电后需重装）。

#### 方案 C · 制作 TF 启动卡（仅限 Armbian 等原始 `.img`）

1. 将 TF 卡（≥ 16 GB）插入**电脑 USB 读卡器**，使用 **balenaEtcher**（Windows / macOS / Linux 通用）或 Linux `dd` 将解压后的 `.img` 写入 TF 卡。
2. **重要（避免旧系统冲突）**：如果开发板板载 eMMC 里原本预装了 Android / 旧版 Linux，插上 Armbian TF 卡可能会因旧版 U-Boot 不兼容而无法启动。需先让开发板进烧录模式清空 eMMC：
   - **Windows**：`RKDevTool → 高级功能 → 擦除 Flash（EraseAll）`；
   - **Linux**：`sudo ./upgrade_tool ef /path/to/MiniLoaderAll.bin`。
3. 断电将写好的 TF 卡插入开发板卡槽，接通 DC 12V 电源即可启动（首次启动扩展分区约需 3~5 分钟，请勿中途断电）。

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

<Figure src="/images/ons2/wiring/flash-nuc-zh.svg?v=2" alt="NUC 迷你主机 U 盘安装 Ubuntu 24.04 接线示意" caption="NUC 迷你主机 U 盘安装接线：后置接 DC 电源、HDMI 显示器、网线与启动 U 盘，前置接口接键盘鼠标。" />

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

## 烧录后检查与联网查 IP

系统首次开机完成后，按下面步骤完成联网、查出板子的精确 IP 并确认环境达标，即可直接交给 [ONS2 一键安装程序](/zh/downloads/odin-installer)。

### 1. 联网并查询新板子的精确 IP（无显示器也能操作）

局域网设备较多时，一键安装向导可能同时扫出多台主机。推荐按以下方式精准拿到新板子 IP：

- **方法 A · 瑞芯微板卡通过 USB 线免显示器直查（最准、推荐）**：
  烧录完成后 USB 线先别拔（`lsusb` 显示 `2207:0006`），在主机直接用 `adb`（Linux：`sudo apt install adb`）即可进板子联网与查 IP，完全不需要外接显示器：

  ```bash
  # 确认 USB 已连上这块新板子
  adb devices

  # ① 若已插网线到同一路由器：直接查有线网卡（如 end0 / end1 / eth0）分到的 IP
  adb shell "ip -br a"

  # ② 若需要连接 Wi-Fi：扫描并接入无线网后再查 IP
  adb shell "nmcli dev wifi list"
  adb shell "nmcli dev wifi connect '<WiFi名称>' password '<WiFi密码>' ifname wlan0"
  adb shell "ip -br a"

  # ③ 若网线直接连在操作电脑的空闲网口（无路由器 DHCP）：可给板子配同网段静态 IP
  # 注意：若同时用 wlan0 上网，须加 ipv4.never-default yes 避免抢占默认路由
  adb shell "nmcli con add type ethernet ifname end1 con-name direct ipv4.method manual ipv4.addresses <同网段静态IP>/24 ipv4.never-default yes"
  adb shell "nmcli con up direct"
  ```

- **方法 B · 接 HDMI 显示器或串口直接查看**：
  登录后打开终端，执行与上面相同的联网与查 IP 命令：

  ```bash
  # 插网线后查看 IP（找到 UP 状态的 eth0 / end0 / end1 / wlan0 对应的 IPv4 地址）
  ip -br a

  # 如需命令行连 Wi-Fi
  nmcli dev wifi list
  nmcli dev wifi connect "<WiFi名称>" password "<WiFi密码>"
  ip -br a
  ```

- **查看登录用户名、默认密码与 SSH 端口**：
  - **查用户名**：在板子终端或主机通过 `adb` 执行：

    ```bash
    # 查看板子上有哪些可登录用户（含家目录用户与 root）
    adb shell "grep -E ':/home/|:/root:' /etc/passwd"
    # 确认目标用户在 sudo 组
    adb shell "id <用户名>"
    ```

  - **查/重设默认密码**：Linux 无法直接明文读出密码，出厂默认密码需查看对应板卡使用手册（多数开发板默认密码与用户名相同，例如用户与密码同名，或见首次开机向导自定义值）。如果查不到默认密码，瑞芯微板卡可直接通过 USB `adb` 一键重设密码：

    ```bash
    adb shell "passwd <用户名>"
    ```

  - **确认 SSH 端口 `22` 已开启**：执行 `ss -tlnp | grep :22`（或 `adb shell "ss -tlnp | grep :22"`），看到监听 `:22` 后，在操作电脑运行 `ssh <用户名>@<开发板IP>` 验证可登录，再把 IP、用户名与密码填入 [ONS2 一键安装程序](/zh/downloads/odin-installer)。

### 2. 核对系统版本、架构与剩余空间

登录系统后（或通过 `adb shell`）执行以下检查：

1. 确认发行版与架构（发行版须为 **Ubuntu 24.04**，架构为 `aarch64` 或 `x86_64`）：

   ```bash
   cat /etc/os-release
   uname -m
   ```

2. Jetson 设备确认 Jetson Linux 版本：

   ```bash
   cat /etc/nv_tegra_release
   ```

3. 检查可用内存（≥ 2 GB）与根分区剩余存储（≥ 15 GB）：

   ```bash
   df -h /
   free -h
   ```

4. 确认内核具备 Docker 所需的 `overlay` 文件系统、`cgroup` 与 cgroup v2 BPF 支持（避免装机体检被拦）：

   ```bash
   grep -E 'overlay|cgroup' /proc/filesystems || modprobe -n overlay
   zcat /proc/config.gz 2>/dev/null | grep -E 'CONFIG_(OVERLAY_FS|BPF_SYSCALL|CGROUP_BPF)='
   ```

   若 `overlay` 缺失，或 `CONFIG_BPF_SYSCALL` / `CONFIG_CGROUP_BPF` 未显示 `=y`，请更换支持 Docker+BPF 的固件，或重刷匹配的 `boot.img`（详见下方常见问题）。若厂商没有现成镜像，按 [GitHub · AI 辅助内核重编指南（Prompt 模板与 5 条防翻车红线）](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.zh-CN.md) 让 AI 助手完成重编与验证。

5. 以上检查通过后，即可前往 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide) 完成装机。

## 常见问题

| 现象 | 排查方向 |
| --- | --- |
| 主机识别不到设备 | 更换数据线与 USB 接口；确认设备已进入恢复、Loader 或 Maskrom 模式；Windows 确认已安装驱动；Linux 用 `lsusb` 确认（瑞芯微若显示 `2207:0006` 说明还在普通开机模式，需重按 `RECOVERY` + `RESET`） |
| 进入烧录模式后风扇停转 / 屏幕无显示 | 正常现象：LOADER / MASKROM 底层模式不驱动风扇与显示，直接执行 `lsusb` 看到 `2207:350b`（RK3588）或 `2207:350e`（RK3576）即可继续烧录 |
| Linux 主机打不开 `RKDevTool.exe` | `RKDevTool` 是 Windows 工具；Linux 主机无需装驱动，直接下载使用瑞芯微 `upgrade_tool` 命令行工具即可 |
| Armbian TF 卡插开发板不开机 | 板载 eMMC 中预装的旧版 U-Boot 与 Armbian 冲突；请先进入烧录模式执行擦除 Flash（`EraseAll` / `upgrade_tool ef`）后再插 TF 卡启动 |
| 装机报错「内核缺少 overlay / cgroup BPF 支持」 | 先在板子执行 `sudo modprobe overlay`，再用 `zcat /proc/config.gz \| grep -e OVERLAY_FS -e BPF_SYSCALL -e CGROUP_BPF` 核对。若 `CONFIG_OVERLAY_FS`、`CONFIG_BPF_SYSCALL` 或 `CONFIG_CGROUP_BPF` 不是 `=y`，说明该厂商内核裁剪了 Docker / `BPF_CGROUP_DEVICE` 支持。**ARM/瑞芯微板卡切勿执行 `apt install linux-generic`**，需改刷带 Docker+BPF 支持的 Ubuntu 24.04 固件，或用板卡 SDK 开启 `CONFIG_OVERLAY_FS=y`、`CONFIG_VETH=y`、`CONFIG_MEMCG=y`、`CONFIG_CGROUP_PIDS=y`、`CONFIG_IP_NF_FILTER=y`、`CONFIG_BPF_SYSCALL=y`、`CONFIG_CGROUP_BPF=y` 重编 `boot.img` 后单刷引导分区（`./upgrade_tool di -b boot.img && ./upgrade_tool rd`）。无现成镜像时按 [AI 辅助内核重编指南](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.zh-CN.md) 操作 |
| 烧录中途断电或中断 | 重新进入烧录模式后重刷；确认电源与数据线连接稳定 |
| 刷完无法启动 | 核对镜像与板型、存储介质是否匹配；瑞芯微板卡检查启动拨码开关是否恢复正常启动设置；x86 检查 UEFI 启动顺序 |
| 系统不是 Ubuntu 24.04 | Jetson 误用了 JetPack 6.x；树莓派误用了 Raspberry Pi OS；按板型重新选择镜像后重刷 |
| 存储空间不足 | ONS2 至少需要 15 GB 可用空间，重新分区或更换更大容量的存储介质 |
| 写入或校验反复失败 | 更换读卡器、USB 接口或存储介质；容量虚标的存储卡会反复校验失败 |

## 参考资料

- [Jetson Orin Nano Developer Kit User Guide — BSP Setup](https://docs.nvidia.com/jetson/orin-nano-devkit/user-guide/latest/setup_bsp.html)
- [NVIDIA Jetson Linux Developer Guide — Flashing Support](https://docs.nvidia.com/jetson/archives/r39.2.1/DeveloperGuide/SD/FlashingSupport.html)
- [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads)
- [Rockchip Open Source — Linux `upgrade_tool` 官方说明](https://opensource.rock-chips.com/wiki_Upgradetool)
- [Rockchip Linux 工具镜像目录（`upgrade_tool` 下载）](https://dl.radxa.com/rock/tools/linux/)
- [ArmSoM — RKDevTool 使用手册](https://docs.armsom.org/zh/getting-start/rkdevtool)
- [Ubuntu — Create a bootable USB stick](https://ubuntu.com/desktop/docs/en/latest/how-to/create-a-bootable-usb-stick/)
- [Raspberry Pi Documentation — Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html)

---
title: 安装教程详细版
description: 4 步完成 ONS2 v0.3.0 一键装机、可视化调参、上传地图启动 3D 导航与 OTA 升级。
---

# 安装教程详细版

> 零 ROS 2 源码编译，按 **装机 → 调参 → 建图导航 → OTA** 四步完成整车交付（`v0.3.0`）。

> 机载电脑尚未安装系统时，先按 [开发板系统烧录教程](/zh/tutorials/board-system-flashing) 刷成 Ubuntu 24.04，再回到本页继续。

## 全流程总览

<DeployFlow />

## 第 1 步：装前核对

| 检查项 | 最低要求 | 注意事项 |
| --- | --- | --- |
| 机载电脑 | **Odin1**：`Ubuntu 24.04` · 内存至少 **2 GB** · 存储空间至少 **15 GB**<br>**Odin1 Lite**：`Ubuntu 24.04` · 内存需 **4 GB 以上** · 存储空间至少 **15 GB** | Odin1 Lite 在机载电脑运行重定位，内存占用受重定位地图大小影响，地图越大所需内存越高；支持各类 `arm64`（aarch64）与 `amd64`（x86_64）Linux 机载电脑 |
| 传感器连线与供电 | Odin1：蓝色 `USB 3.0`（`5000 Mbps`） · Odin1 Lite：千兆网口 | 传感器供电均为 `DC 12V 2A`；O1L 杜邦时间同步线默认悬空不接 |
| 底盘控制 | 官方已提供适配：宇树系列（Go2、AS2、AS2W）、璇玑系列（SW01）、松灵系列（Scout Mini）、越疆 Lubot Mini；另支持通用 `/cmd_vel` 自定义底盘 | 其它底盘请按 [新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation) 安装 SDK 并接入 `/cmd_vel` |
| 网络与端口 | 操作电脑与机载电脑同局域网，开放 SSH `22` | 控制台 `:18090` · OTA `:18099` |

::: warning Odin1 Lite 的回环与重定位依赖上位机架构
**Odin1 Lite（O1L）** 的回环与重定位算法在上位机（机载电脑）运行，因此依赖机载电脑架构，目前支持 **Odin NX**、**Orin AGX**、**Jetson Thor**、**瑞芯微 RK3588** 与**部分 x86 架构芯片**。O1 Lite 的重定位算法库下载脚本将更新到云端版本管理系统固定链接：[下载 O1 Lite 算法库脚本](https://version.manifoldtech.cn/download/odinalgodownloadscript?lang=zh)。
:::

### Odin1 Lite 固件升级与快速检测

将 O1L 插入机载电脑后，可以在浏览器中打开 Dashboard 网页 `http://<设备IP>:8080`（默认 `192.168.1.251`）核对并升级固件，快速检查点云与里程计输出是否正常。
### 硬件接线示意（Odin1 或 Odin1 Lite）

按所持传感器选择下方对应分组，再按机载电脑切换标签查看接线（Odin1 与 Odin1 Lite 供电均为 **DC 12V 2A**）：

#### 接 Odin1（USB 3.0 数据 + DC 12V 2A 供电）

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 开发板接 Odin1',
      summary: '顶部 3 个 USB 3.0 接口任选其一，用 USB 3.0 数据线直连 Odin1；航插供电端接 DC 12V 2A 电源线。',
      image: '/images/ons2/wiring/odin1-rk3576-zh.svg',
      alt: 'RK3576 开发板接 Odin1 接线示意'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 开发板接 Odin1',
      summary: '必须插在右侧双层 USB-A 的下层 USB 3.0 接口（勿插上层 USB 2.0）；航插供电端接 DC 12V 2A 电源线。',
      image: '/images/ons2/wiring/odin1-rk3588-zh.svg',
      alt: 'RK3588 开发板接 Odin1 接线示意'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX 载板接 Odin1',
      summary: '左侧 Type-C 经支持 5Gbps 的 USB 3.0 拓展坞连接 Odin1，右侧 XT30 为载板供电；Odin1 航插端接 DC 12V 2A 电源线。',
      image: '/images/ons2/wiring/odin1-orin-nx-zh.svg',
      alt: 'Jetson Orin NX 载板接 Odin1 接线示意'
    },
    {
      tag: 'NUC',
      title: 'NUC 迷你主机接 Odin1',
      summary: '后置 USB 3.0 接口直连 Odin1（前置另有 3×USB + Type-C）；Odin1 航插端接 DC 12V 2A 电源线。',
      image: '/images/ons2/wiring/odin1-nuc-zh.svg',
      alt: 'NUC 迷你主机接 Odin1 接线示意'
    }
  ]"
/>

#### 接 Odin1 Lite（网口数据 + DC 12V 2A 供电）

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 开发板接 Odin1 Lite',
      summary: '一分三航插线的网线接入顶部千兆网口（ETH1），电源分支接 DC 12V 2A 电源线，2-Pin 时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-rk3576-zh.svg?v=2',
      alt: 'RK3576 开发板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 开发板接 Odin1 Lite',
      summary: '一分三航插线的网线接入顶部千兆网口（ETH2），电源分支接 DC 12V 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-rk3588-zh.svg?v=2',
      alt: 'RK3588 开发板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX 载板接 Odin1 Lite',
      summary: '通过载板右下方网口线直连一分三航插线的网线，电源分支接 DC 12V 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-orin-nx-zh.svg?v=2',
      alt: 'Jetson Orin NX 载板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'NUC',
      title: 'NUC 迷你主机接 Odin1 Lite',
      summary: '一分三航插线的网线直连后置 LAN 网口，电源分支接 DC 12V 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-nuc-zh.svg?v=2',
      alt: 'NUC 迷你主机接 Odin1 Lite 接线示意'
    }
  ]"
/>

::: tip Odin1 Lite 网口网络配置要点
- **经路由器或交换机接入（有 DHCP）**：将机载电脑与 Odin1 Lite 接入同一局域网后，驱动中 `device_ip` 留空即可自动广播发现设备。
- **网线直连机载电脑网口（无路由器）**：在机载电脑上为该直连网口配置与传感器同一子网的静态 IP（或在该网口启动本地 DHCP 服务如 `udhcpd` 为传感器分配 IP），执行 `ping <传感器IP>` 确认连通后再启动驱动。
- **多机防串台**：同一局域网有多台 ROS 2 机器人时，建议把 Odin1 Lite 放在独立直连网口并为每台车设置不同的 `ROS_DOMAIN_ID`。
:::

## 第 2 步：一键图形安装

前往 [安装包下载链接](/zh/downloads/odin-installer)（或直接访问 [留形科技下载中心](https://version.manifoldtech.cn/download/od?lang=zh)）下载对应操作系统的单文件工具，按下方方法运行后浏览器会自动打开安装向导：

### 打开与运行安装程序

- **Windows**：下载 `.exe` 后直接双击，浏览器会自动打开安装向导（如遇 Windows SmartScreen 提示，点击 **更多信息 → 仍要运行**）。
- **macOS 与 Linux**：在下载目录打开终端，赋予可执行权限后运行（启动后会自动弹出浏览器向导）：

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

<WikiVideo
  src="/videos/ons2/ons2-installer-walkthrough.mp4"
  poster="/videos/ons2/ons2-installer-walkthrough-poster.webp"
  title="第 2 步演示：一键图形安装"
  caption="扫描局域网设备、配置 SSH 与底座参数、自动完成 6 步安装并校验硬件验收。"
  duration="1:15"
/>

<StepCarousel
  :steps="[
    {
      tag: '装前体检',
      title: '连接机载电脑并确认 ARM64 或 x64 架构',
      summary: '扫描局域网填入 SSH 凭据，确认蓝色架构指引卡片与绿色体检项。',
      image: '/images/ons2/installer-connect.webp',
      alt: '装前体检界面'
    },
    {
      tag: '安装来源与底盘配置（支持离线镜像包）',
      title: '在线拉取或离线流式推送导航栈镜像',
      summary: '机载电脑无法访问外网时，可选择离线安装包并直接拖入已下载的 .tar.zst 镜像。',
      image: '/images/ons2/installer-offline-source.webp',
      alt: '安装来源与底盘配置中的离线安装包选项'
    },
    {
      tag: '安装进度（请勿断电）',
      title: '6 步全自动部署与防断电警示',
      summary: '写入系统与容器镜像期间严禁断电或拔网线；完成后自动验收 :18090 与 :18099。',
      image: '/images/ons2/installer-progress.webp',
      alt: '安装进度与请勿断电提示界面'
    }
  ]"
/>

::: tip 机载电脑无法联网？
请先在操作电脑上从 [安装包下载链接](/zh/downloads/odin-installer) 页面下载匹配架构的 `.tar.zst` 离线镜像包，再在向导中选择离线安装。
:::

::: warning 安装期间请勿断电
步骤 3 顶部会常驻黄色「请勿断电」提示，请保持供电与网络畅通直至验收通过。
:::

## 第 3 步：可视化调参

打开 `http://<机载电脑IP>:18090/robot-tuner`（或主控制台 **更多 → 机器人调参**）。所有机型直接自定义，**Odin1 安装位姿为唯一事实源**。

<WikiVideo
  src="/videos/ons2/ons2-robot-tuner-walkthrough.mp4"
  poster="/videos/ons2/ons2-robot-tuner-walkthrough-poster.webp"
  title="第 3 步演示：可视化调参"
  caption="切换底盘与横移约束，拖动车身尺寸与 Odin1 位姿滑块，实时生成配置并保存重启导航。"
  duration="1:28"
/>

<HotspotImage
  src="/images/ons2/robot-tuner-zh.webp"
  alt="ONS2 可视化机器人调参工作台"
  caption="俯视与侧视画布与右侧参数面板实时联动。"
  :hotspots="[
    { id: 1, x: 37, y: 27, title: '俯视图 + 拖拽 Odin1', body: '蓝框车身、红虚线避障安全区、青虚线自清除区，可直接拖动橙色传感器。' },
    { id: 2, x: 37, y: 71, title: '侧视图 + 低头倾角', body: '核对距地高与低头角（低头为正），避免自清除盒误触地面。' },
    { id: 3, x: 84, y: 18, title: '底盘与横移开关', body: '选 SW01 或 /cmd_vel；差速底盘关横移后自动锁定 max_vy = 0。' },
    { id: 4, x: 84, y: 58, title: '尺寸与安装偏移', body: '填入卷尺实测车长、车宽、车高及 Odin1 相对车中心坐标。' },
    { id: 5, x: 91, y: 95, title: '保存并重启生效', body: '持久化写入 robot_profile.yaml，OTA 升级不丢失。' }
  ]"
/>

::: tip 预适配底盘与自定义底盘
官方已提供适配：**宇树 Go2、AS2 与 AS2W、璇玑 SW01、松灵 Scout Mini、越疆 Lubot Mini**。使用其它第三方或自研底盘时，请直接查看 👉 **[新底盘适配指南（含 Python 或 C++ 桥接模板、流程图与首次使用检查）](/zh/tutorials/ons2-chassis-adaptation)**。
:::

## 第 4 步：启动 3D 导航与上传地图

回到 `http://<机载电脑IP>:18090` 巡检页——**刚安装下载完成时，系统默认处于「3D 无图模式」**，无需先建图即可直接验证导航与避障；等后续采集并导出地图（`.pcd` + `.bin`）后，再回到此页面上传并切换为「有图 3D 巡检」模式：

| 模式 | 适用场景 | 操作 |
| --- | --- | --- |
| **3D 无图模式（初次安装默认）** | 刚装机首次验车或临时无图环境 | 保持默认 **3D 无图模式** → 直接点 **启动导航** |
| **有图 3D 巡检（有地图后切换）** | 固定场地定点或循环巡检 | 上传 `.pcd` + `.bin` → 切换至对应场地 → 点 **启动导航** |

### 第一张 3D 地图（`.pcd` + `.bin`）怎么来？

- **两类采集设备**：支持使用 **Q9000 扫描仪**（大场地推荐）或 **Odin1 或 Odin1 Lite** 采集建图数据（单独用 Odin 设备的网页端便捷建图模式正在开发中）。
- **两款后处理软件**：两类设备采集的工程均可交给 **[MindCloudX AI（XAI）云平台](https://mindcloudx.ai/)**（**更推荐**，免本地独显、每天登录送 300 积分，直接下载 `.pcd` + `.bin`）或 **MindCloud Studio**（本地离线备选）处理导出。
- **完整步骤与起跑要点**：点击有图导航时尽量停在原轨迹 **1 米内、朝向偏差 ±10° 以内** 且特征丰富的区域；完整采集与导出教程见专栏 👉 **[地图采集和导出教程](/zh/tutorials/ons2-map-guide)**（含 [GitHub 完整图文版](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.zh-CN.md)）。

<Figure src="/images/ons2/console-inspection-zh.webp" alt="ONS2 控制台 3D 巡检界面" caption="完整操作见导航使用教程。" />

> 下一步：换用非预适配底盘先看 [新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation)；已适配底盘直接进入 [导航使用教程](/zh/tutorials/ons2-web-console)，需要固定场地有图巡检再看 [地图采集和导出教程](/zh/tutorials/ons2-map-guide)。

## 第 5 步：后续更新与一键回滚

访问 `http://<机载电脑IP>:18099` 运维台即可完成在线签名 OTA、离线包升级与一键回滚，`/opt/odin/data` 下的地图与配置自动保留：

<WikiVideo
  src="/videos/ons2/ons2-ota-update-walkthrough.mp4"
  poster="/videos/ons2/ons2-ota-update-walkthrough-poster.webp"
  title="第 5 步演示：在线 OTA 升级"
  caption="在运维台执行运行时诊断、检查并验签更新包、查看升级任务日志并切换至 0.3.1。"
  duration="0:53"
/>

<Figure src="/images/ons2/ota-console.webp" alt="ONS2 车载 OTA 运维台 (:18099)" caption="支持一键运行时诊断、Ed25519 验签升级、离线 .tar.zst 上传与异常自动回滚。" />

## 常见问题速查

<SmartTable
  category-key="cat"
  placeholder="搜索故障现象（如 USB、断电、差速或回滚）…"
  :columns="[
    { key: 'cat', label: '分类' },
    { key: 'symptom', label: '现象' },
    { key: 'fix', label: '处理方式' }
  ]"
  :rows="[
    { cat: '安装', symptom: '扫网未发现设备', fix: '确认同局域网且 SSH 22 开放，或直接手填机载电脑 IP。' },
    { cat: '安装', symptom: '提示架构不匹配', fix: '按体检页蓝色指引选择：arm64 (aarch64) 设备用 arm64 镜像包，amd64 (x86_64) 设备用 amd64 镜像包。' },
    { cat: '安装', symptom: '内核 Docker 支持失败（缺少 overlay 文件系统或 cgroup）', fix: '先执行 sudo modprobe overlay；若提示找不到模块且 zcat /proc/config.gz | grep OVERLAY_FS 为 is not set，说明厂商出厂内核裁剪了 Docker。ARM 或瑞芯微板卡切勿执行 apt install linux-generic（仅 x86 适用），须更换带 Docker+BPF 支持的 Ubuntu 24.04 镜像，或用板卡 SDK 开启 CONFIG_OVERLAY_FS=y、CONFIG_VETH=y、CONFIG_MEMCG=y、CONFIG_CGROUP_PIDS=y、CONFIG_IP_NF_FILTER=y、CONFIG_BPF_SYSCALL=y、CONFIG_CGROUP_BPF=y 重编 boot.img 后单刷引导分区（./upgrade_tool di -b boot.img && ./upgrade_tool rd）。若厂商没有 Docker+BPF 镜像，打开 https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.zh-CN.md 按 AI 辅助内核重编指南执行。' },
    { cat: '安装', symptom: '启动 odin-stack 报 bpf_prog_query(BPF_CGROUP_DEVICE) failed', fix: 'Ubuntu 24.04 默认使用 cgroup v2，runc 启动容器需要内核开启 CONFIG_BPF_SYSCALL=y 与 CONFIG_CGROUP_BPF=y。执行 zcat /proc/config.gz | grep -E \'BPF_SYSCALL|CGROUP_BPF\' 核对；若未开启，请改刷支持完整 Docker+BPF 的固件，或按板卡 SDK 开启后单刷 boot.img；厂商无现成镜像时，打开 https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.zh-CN.md 按指南让 AI 助手重编并验证。' },
    { cat: '安装', symptom: '第 2 步（共 6 步）报基础环境安装失败（rc=100，gnupg 版本冲突）', fix: '部分板卡原厂系统默认用 apt-mark hold 锁定了 gnupg、curl 或 iptables 等基础包。在板子执行 sudo apt-mark unhold gnupg gnupg-utils gpg gpg-agent gpgsm gpgv dirmngr keyboxd curl ca-certificates iptables zstd（保留 GPU/NPU 原厂包锁定）后重新运行安装向导。' },
    { cat: '安装', symptom: '安装中途意外断电', fix: '通电后重新运行安装程序即可，流程幂等会自动清理残余容器。' },
    { cat: '硬件', symptom: 'Odin1 提示 USB 2.0 或掉线', fix: '直插主板蓝色 USB 3.0 接口并去掉 Hub，验收应显示 5000 Mbps。' },
    { cat: '调参', symptom: '差速底盘横向抖动', fix: '在 /robot-tuner 将横移设为「差速禁止」，自动锁定 max_vy = 0。' },
    { cat: '调参', symptom: '平地出现虚假障碍', fix: '侧视图核对低头倾角符号（低头为正）与自清除离地间隙。' },
    { cat: 'OTA', symptom: '升级或回滚被拒', fix: '先在 :18090 停止巡检任务，待导航空闲后重试。' },
    { cat: '硬件', symptom: 'Odin1 Lite 插网线后搜不到设备', fix: '确认 DC 12V 2A 已通电、网口灯亮，机载直连网口已设同网段静态 IP（或开启本地 DHCP），先 ping 通传感器 IP。' },
    { cat: '导航', symptom: '有图模式一直重定位失败', fix: '将车移回原建图轨迹 1 米、朝向 ±10° 内且特征丰富的区域并缓慢微调朝向；核对 .pcd 与 .bin 来自同一场地。' },
    { cat: '底盘', symptom: '有规划路径但自定义底盘不动', fix: '在 /robot-tuner 确认底盘已选 /cmd_vel，检查底盘节点已订阅 geometry_msgs/Twist（前 X 左 Y 上 Z）且已解除急停。' },
    { cat: '控制台', symptom: ':18090 无法打开', fix: '打开 :18099 运行「运行时诊断」，或在机载电脑执行 docker ps。' }
  ]"
/>

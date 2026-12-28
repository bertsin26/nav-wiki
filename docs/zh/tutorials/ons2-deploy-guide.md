---
title: ONS2 从 0 部署使用教程
description: 4 步完成 ONS2 v0.3.0 一键装机、可视化调参、上传地图启动 3D 导航与 OTA 升级。
---

# ONS2 从 0 部署使用教程

> 零 ROS 2 源码编译，按 **装机 → 调参 → 建图导航 → OTA** 四步完成整车交付（`v0.3.0`）。

> 机载电脑尚未安装系统时，先按 [开发板系统烧录教程](/zh/tutorials/board-system-flashing) 刷成 Ubuntu 24.04，再回到本页继续。

## 全流程总览

<Figure src="/images/ons2/deploy-workflow-zh.svg" alt="ONS2 四步交付与运维闭环流程图" caption="ONS2 四步交付闭环：装机、调参、3D 导航、:18099 在线 OTA 与回滚。" :priority="true" />

## 第 1 步：装前核对

| 检查项 | 最低要求 | 注意事项 |
| --- | --- | --- |
| 机载电脑 | `Ubuntu 24.04` · 内存至少2GB · 存储空间至少15GB | 支持各类 `arm64`（aarch64）与 `amd64`（x86_64）Linux 机载电脑 |
| 传感器连线与供电 | Odin1：蓝色 `USB 3.0`（`5000 Mbps`） · Odin1 Lite：千兆网口 | 传感器供电均为 `DC 12V / 2A`；O1L 杜邦时间同步线默认悬空不接 |
| 底盘控制 | SW01（UDP `3601->3600`）或通用 `/cmd_vel` | 装机或调参页可随时切换 |
| 网络与端口 | 操作电脑与机载电脑同局域网，开放 SSH `22` | 控制台 `:18090` · OTA `:18099` |

### 硬件接线示意（Odin1 / Odin1 Lite）

按所持传感器选择下方对应分组，再按机载电脑切换标签查看接线（Odin1 与 Odin1 Lite 供电均为 **DC 12V / 2A**）：

#### 接 Odin1（USB 3.0 数据 + DC 12V / 2A 供电）

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 开发板接 Odin1',
      summary: '顶部 3 个 USB 3.0 接口任选其一，用 USB 3.0 数据线直连 Odin1；航插供电端接 DC 12V / 2A 电源线。',
      image: '/images/ons2/wiring/odin1-rk3576-zh.svg',
      alt: 'RK3576 开发板接 Odin1 接线示意'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 开发板接 Odin1',
      summary: '必须插在右侧双层 USB-A 的下层 USB 3.0 接口（勿插上层 USB 2.0）；航插供电端接 DC 12V / 2A 电源线。',
      image: '/images/ons2/wiring/odin1-rk3588-zh.svg',
      alt: 'RK3588 开发板接 Odin1 接线示意'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX 载板接 Odin1',
      summary: '左侧 Type-C 经支持 5Gbps 的 USB 3.0 拓展坞连接 Odin1，右侧 XT30 为载板供电；Odin1 航插端接 DC 12V / 2A 电源线。',
      image: '/images/ons2/wiring/odin1-orin-nx-zh.svg',
      alt: 'Jetson Orin NX 载板接 Odin1 接线示意'
    },
    {
      tag: 'NUC',
      title: 'NUC 迷你主机接 Odin1',
      summary: '后置 USB 3.0 接口直连 Odin1（前置另有 3×USB + Type-C）；Odin1 航插端接 DC 12V / 2A 电源线。',
      image: '/images/ons2/wiring/odin1-nuc-zh.svg',
      alt: 'NUC 迷你主机接 Odin1 接线示意'
    }
  ]"
/>

#### 接 Odin1 Lite（网口数据 + DC 12V / 2A 供电）

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 开发板接 Odin1 Lite',
      summary: '一分三航插线的网线接入顶部千兆网口（ETH1），电源分支接 DC 12V / 2A 电源线，2-Pin 时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-rk3576-zh.svg',
      alt: 'RK3576 开发板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 开发板接 Odin1 Lite',
      summary: '一分三航插线的网线接入顶部千兆网口（ETH2），电源分支接 DC 12V / 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-rk3588-zh.svg',
      alt: 'RK3588 开发板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX 载板接 Odin1 Lite',
      summary: '通过载板右下方网口线直连一分三航插线的网线，电源分支接 DC 12V / 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-orin-nx-zh.svg',
      alt: 'Jetson Orin NX 载板接 Odin1 Lite 接线示意'
    },
    {
      tag: 'NUC',
      title: 'NUC 迷你主机接 Odin1 Lite',
      summary: '一分三航插线的网线直连后置 LAN 网口，电源分支接 DC 12V / 2A 电源线，时间同步杜邦线默认悬空不接。',
      image: '/images/ons2/wiring/odin1lite-nuc-zh.svg',
      alt: 'NUC 迷你主机接 Odin1 Lite 接线示意'
    }
  ]"
/>

## 第 2 步：一键图形安装

前往 [ONS2 一键安装程序](/zh/downloads/odin-installer) 下载对应系统的单文件工具，双击后浏览器自动引导：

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
      title: '连接机载电脑并确认 ARM64 / x64 架构',
      summary: '扫描局域网填入 SSH 凭据，确认蓝色架构指引卡片与绿色体检项后选择底盘与镜像包。',
      image: '/images/ons2/installer-connect.webp',
      alt: '装前体检界面'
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
  caption="俯视/侧视画布与右侧参数面板实时联动。"
  :hotspots="[
    { id: 1, x: 37, y: 27, title: '俯视图 + 拖拽 Odin1', body: '蓝框车身、红虚线避障安全区、青虚线自清除区，可直接拖动橙色传感器。' },
    { id: 2, x: 37, y: 71, title: '侧视图 + 低头倾角', body: '核对距地高与低头角（低头为正），避免自清除盒误触地面。' },
    { id: 3, x: 84, y: 18, title: '底盘与横移开关', body: '选 SW01 或 /cmd_vel；差速底盘关横移后自动锁定 max_vy = 0。' },
    { id: 4, x: 84, y: 58, title: '尺寸与安装偏移', body: '填入卷尺实测车长/宽/高及 Odin1 相对车中心坐标。' },
    { id: 5, x: 91, y: 95, title: '保存并重启生效', body: '持久化写入 robot_profile.yaml，OTA 升级不丢失。' }
  ]"
/>

## 第 4 步：上传地图与启动 3D 导航

回到 `http://<机载电脑IP>:18090` 巡检页，按需二选一：

| 模式 | 适用场景 | 操作 |
| --- | --- | --- |
| **有图 3D 巡检（推荐）** | 固定场地定点巡检 | 上传 `.pcd` + `.bin` → 选场地 → 点 **启动导航** |
| **3D 无图直走** | 临时测试 / 未建图环境 | 下拉选 **3D 无图模式** → 点 **启动导航** |

<Figure src="/images/ons2/console-inspection-zh.webp" alt="ONS2 Web 控制台 3D 巡检界面" caption="完整操作见 Web 端控制台教程。" />

> 下一步：[ONS2 Web 端控制台使用教程](/zh/tutorials/ons2-web-console)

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
  placeholder="搜索故障现象（如 USB / 断电 / 差速 / 回滚）…"
  :columns="[
    { key: 'cat', label: '分类' },
    { key: 'symptom', label: '现象' },
    { key: 'fix', label: '处理方式' }
  ]"
  :rows="[
    { cat: '安装', symptom: '扫网未发现设备', fix: '确认同局域网且 SSH 22 开放，或直接手填机载电脑 IP。' },
    { cat: '安装', symptom: '提示架构不匹配', fix: '按体检页蓝色指引选择：arm64 (aarch64) 设备用 arm64 镜像包，amd64 (x86_64) 设备用 amd64 镜像包。' },
    { cat: '安装', symptom: '安装中途意外断电', fix: '通电后重新运行安装程序即可，流程幂等会自动清理残余容器。' },
    { cat: '硬件', symptom: 'Odin1 提示 USB 2.0 或掉线', fix: '直插主板蓝色 USB 3.0 接口并去掉 Hub，验收应显示 5000 Mbps。' },
    { cat: '调参', symptom: '差速底盘横向抖动', fix: '在 /robot-tuner 将横移设为「差速禁止」，自动锁定 max_vy = 0。' },
    { cat: '调参', symptom: '平地出现虚假障碍', fix: '侧视图核对低头倾角符号（低头为正）与自清除离地间隙。' },
    { cat: 'OTA', symptom: '升级或回滚被拒', fix: '先在 :18090 停止巡检任务，待导航空闲后重试。' },
    { cat: '控制台', symptom: ':18090 无法打开', fix: '打开 :18099 运行「运行时诊断」，或在机载电脑执行 docker ps。' }
  ]"
/>

---
title: 地图采集和导出教程
description: 讲解如何用 Q9000 或 Odin1 / Odin1 Lite 采集建图数据，并通过 MindCloudX AI（XAI）云平台（更推荐）或 MindCloud Studio 处理导出 .pcd 与 .bin 地图接入 ONS2。
---

# 地图采集和导出教程

> ONS2 刚安装完成时默认运行 **3D 无图模式**；当需要在固定场地进行定点/循环巡检时，准备同名 **`.pcd`（3D 点云地图）** 与 **`.bin`（Odin 重定位地图）** 上传至控制台即可切换为有图导航。

<Figure src="/images/ons2/map-pipeline-zh.svg" alt="ONS2 地图采集设备与后处理软件流程示意" caption="两类采集设备（Q9000 / Odin1·Odin1 Lite）均可交给 XAI 云平台（推荐）或 MindCloud Studio 导出 .pcd + .bin。" :priority="true" />

## 采集设备与后处理软件怎么选

建图由 **「采集设备」** 与 **「后处理软件」** 两部分组成，彼此解耦——两类设备采集的工程均可导入任一款软件处理出图：

<div class="map-choice-table">

| 环节 | 选项 | 说明与适用场景 | 实物 / 界面示意 |
| --- | --- | --- | --- |
| **采集设备（二选一）** | **Q9000 扫描仪** | 推荐用于办公楼、工厂、园区等大场地与高精度建图，产出 `.lx` 工程 | <img src="/images/ons2/Q9000.webp" alt="Q9000 扫描仪" class="map-choice-img" /> |
| **采集设备（二选一）** | **Odin1 / Odin1 Lite** | 直接使用机器人上的 Odin 传感器采集数据；*（注：单独用 Odin 设备在网页端直接建图的功能正在开发中，后续更新代码后会补充说明）* | <div class="map-choice-pair"><figure><img src="/images/ons2/O1.webp" alt="Odin1" /><figcaption>Odin1</figcaption></figure><figure><img src="/images/ons2/O1l.webp" alt="Odin1 Lite" /><figcaption>Odin1 Lite</figcaption></figure></div> |
| **后处理软件（二选一）** | **MindCloudX AI（XAI）云平台（更推荐）** | 网页端（<https://mindcloudx.ai/>），云端解算无需本地独显，每天登录送 300 积分，直接下载 `.pcd` + `.bin`（同项目还可再出 3DGS / Mesh 供仿真使用） | <img src="/images/ons2/XAI.webp" alt="MindCloudX AI 网页界面" class="map-choice-img map-choice-img--ui" /> |
| **后处理软件（二选一）** | **MindCloud Studio（本地离线备选）** | 桌面软件，适合无外网或数据不出本地的保密现场（建议配独立显卡） | <img src="/images/ons2/Studio.webp" alt="MindCloud Studio 桌面软件界面" class="map-choice-img map-choice-img--ui" /> |

</div>

<div class="map-github-callout">
  <strong>需要对照每一步网页界面截图？请查阅 GitHub 完整图文版：<a href="https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.zh-CN.md" target="_blank" rel="noopener">地图构建与处理指南（含 XAI 与 MindCloud Studio 逐屏截图）</a>。</strong>
</div>

## 第 1 步：采集原始建图数据（Q9000 或 Odin1 / Odin1 Lite）

### 方式 1A · 使用 Q9000 扫描仪采集（大场地推荐）

1. 开机 **Q9000**，用手机 **MindCloud Go** App 连接设备并开始扫描。
2. 手持或搭载 Q9000 匀速走完机器人后续会经过的全部区域：**在起终点回到同一位置（形成闭环）的基础上，将所有走过的轨迹正着走一遍、反着再走一遍，以充分捕获正反双向道路的环境特征**；转弯放慢、避免剧烈晃动。
3. 结束扫描后，用 Type-C 数据线连接 Q9000 背面接口与电脑，识别出 U 盘后**先将本次扫描的整个工程文件夹（含 `.lx` 与 `image/` 目录）完整复制到电脑本地磁盘**，再做上传或处理。

::: warning 务必先拷到本地磁盘再上传
大场地扫描工程体积较大，直接从 Q9000 U 盘上传容易因设备掉电或断开连接导致中断。先整包复制到电脑桌面/本地硬盘是最稳妥的做法。
:::

### 方式 1B · 使用 Odin1 / Odin1 Lite 采集数据

> **待补充**：团队正在加入更方便的网页端操作模式（支持直接通过 Odin 设备进行采图与建图），待相关功能代码合入后将在此处补充完整操作说明。

## 第 2 步：用 XAI 平台云端出图（更推荐）

浏览器访问留形科技 **MindCloudX AI（XAI）平台**：<https://mindcloudx.ai/>

1. **登录 / 注册**：点击右上角 **登录/注册**（每天登录赠送 300 积分，足够常规场地单次地图训练；如需更多积分可联系留形支持）。
2. **上传本地工程**：点击首页 **立即训练** 进入项目页 → 点击右上角 **+ 上传数据集** → 选择第 1 步已拷到本地磁盘的工程文件夹开始上传，等待右下角上传进度完成。
3. **创建点云训练**：进入上传完成的同名项目 → 切到左上角 **点云** 标签页 → 点击 **+ 创建训练** → 弹出参数**保持默认即可**（默认已开启 **动态物体滤除**）→ 点击 **开始训练** 等待云端解算。
   - 若同时需要把该场地导入 **MT-Real2Sim** 仿真器，在同一项目下切到 **3DGS** 与 **Mesh** 页面分别创建训练，按 Z-up 米制坐标导出即可。
4. **下载 `.pcd` 与 `.bin`**：训练完成后在项目卡片点 **下载**，勾选并下载 **`pcd(.pcd)`** 与 **`map(.bin)`** 两个文件，保持同名即可直接交给 ONS2 使用。

## 备选软件：MindCloud Studio 本地导出（无网环境）

现场无法联网或要求数据不出本地时，可使用桌面端 **MindCloud Studio**（安装包与授权联系留形科技技术支持）：

1. 打开软件，点击 **文件 → 新建工程 → 单点云工程**，导入本地工程目录中的 `.lx`（Q9000）或 `.olx`（Odin）工程文件。
2. 勾选 **回环检测** 与 **运动物体滤除**（追求快速出图可不勾平差优化），等待解算完成。
3. 导出两份文件：
   - **`.pcd`**：左侧工程树右键点云 → **保存** → 类型选 `PCD cloud (*.pcd)`。
   - **`.bin`**：顶部菜单 **行业功能 → 导航地图**，生成完成后在工程目录 `export_map/` 子文件夹内获取。

## 第 3 步：上传至 ONS2 控制台与重定位要点

拿到 `<地图名>.pcd` 与 `<地图名>.bin` 后：

1. 浏览器打开 `http://<机载电脑IP>:18090` 进入 **巡检页**，上传 `.pcd` 与 `.bin`（ONS2 v0.3.0 自动生成导航底图，无需手动命令行转换）。
2. 选中对应场地，从默认的无图模式切换至有图场地后点击 **启动导航**：
   - **推荐起跑位姿**：尽量停在原建图轨迹 **1 米内、朝向偏差 ±10° 以内**，且视野内有清晰墙角/家具/货架等结构特征（避免贴着纯白墙启动）；
   - **后台持续匹配**：若前几秒尚未锁定位姿，缓慢小幅前进或原地轻转机身，重定位会自动收敛。

> 如果你在旧版流程中需要手动运行 `pcd_to_pgm.py` 切 2D 栅格或用 GIMP 手动修图，可直接参考 [GitHub 地图构建与处理指南第 4 节](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.zh-CN.md)。

## 延伸阅读（GitHub 完整文档）

本站聚焦最常用的主干路径；以下进阶文档托管在公开 GitHub 仓库中，可直接点击查阅：

- **地图构建完整图文教程（XAI / MindCloud Studio / `pcd_to_pgm.py` / GIMP）**：[Odin-Nav-Stack2 · map-tutorial.zh-CN.md](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.zh-CN.md)
- **Q9000 + MindCloudX AI 场景一键转 Real2Sim 仿真**：[MT-Real2Sim-Tutorial · q9000-scanning-guide.zh-CN.md](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/q9000-scanning-guide.zh-CN.md)
- **自定义机器人底盘接入**：[新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation)（GitHub 参考：[03_integrate_your_robot.zh-CN.md](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.zh-CN.md)）
- **上传地图并启动日常操控**：[ONS2 控制台使用教程](/zh/tutorials/ons2-web-console)

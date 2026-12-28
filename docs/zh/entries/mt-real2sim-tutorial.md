---
entry: mt-real2sim-tutorial
title: MT-Real2Sim-Tutorial
summary: 基于 Isaac Sim 6.2（3DGS）与 ROS 2 Jazzy 的 Real2Sim 仿真平台（v0.2.1）：一键安装与网页端一键操控，一套核心覆盖 ONS2 移动导航与 Fast-RUA 桌面操作。
upstream_repo: https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial
upstream_branch: master
upstream_commit: d9aec8e
upstream_commit_date: "2026-12-23"
license: Apache-2.0 + CC BY-NC-SA 4.0
status: verified
last_synced: "2026-12-23"
tags:
  - 仿真
  - v0.2.1
  - Isaac Sim 6.2
  - 3DGS
  - ROS2
  - Fast-RUA
---

# MT-Real2Sim-Tutorial

<EntryMeta />

<SourceFiles
  :paths="[
    'README.md',
    'install.sh',
    'scripts/setup.sh',
    'webui/server.py',
    'r2s2r/run_sim.py',
    'ros2_ws/src/sim_bridge_ros2/sim_bridge_ros2/bridge_node.py',
    'tools/convert_q9000_scene.py',
    'r2s2r/rua/arm_sim.py',
    'r2s2r/rua/runner.py',
    'docker/compose.isaac62.yml',
    'docker/compose.arm62.yml'
  ]"
/>

<Figure
  src="/images/real2sim-go2-multiview.webp"
  alt="MT-Real2Sim 中的 Go2 导航效果：左侧为照片级 Real2Sim 三维场景，右侧为三维点云与导航路径、RGB 和深度图"
  caption="Go2 在 1:1 扫描实景中的 Real2Sim 导航效果：左侧为照片级三维仿真画面，右侧同步显示三维点云与导航路径、RGB 和深度感知流。"
  :priority="true"
/>

## 这是什么 / 解决什么问题

一句话：MT-Real2Sim `v0.2.1` 是基于 Isaac Sim 6.2（RT2 实时光追 + NuRec 3DGS 三维高斯泼溅）与 ROS 2 Jazzy（Robot Operating System 2，机器人操作系统 2）的 Real2Sim 具身智能仿真器——**一行命令一键安装，网页端一键启停**，在同一套 1:1 实景扫描核心上同时跑通 **ONS2（Odin-Nav-Stack2）移动导航** 与 **Fast-RUA（视觉语言工具调用桌面操作框架）机械臂操作**。

它解决四个核心痛点：

- **真机试错贵、门槛高**：不用先买实体机器人，单机即可高频回归测试导航、感知与操作算法。
- **传统仿真画面假、物理偏**：用 NuRec 3DGS 负责照片级渲染，叠加不可见真实 `mesh.usd` 负责物理碰撞与激光命中，视觉与物理双保真。
- **仿真与实机接口不一致**：导航侧 `sim_bridge_ros2` 暴露和真机 Odin1 完全一致的 `/odin1/*` 话题与 TF（Transform，坐标变换树），上真机只需换成物理驱动，算法零修改。
- **环境配置和日常操作太碎**：提供浏览器图形化一键安装向导与中英文双语一体化 Web 控制台，免去手动拼 Docker 与多终端命令。

## 上游来源

| 项 | 内容 |
| --- | --- |
| 仓库 | [ManifoldTechLtd/MT-Real2Sim-Tutorial](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial) |
| 版本 | `v0.2.1` |
| 分支 | `master` |
| 参考 commit | `d9aec8e`（2026-12-23，公开可见） |
| 许可证 | 代码 `Apache-2.0`；扫描场景与 RM 相关资产 `CC BY-NC-SA 4.0`（双轨隔离） |
| 项目主页 | [MT-Real2Sim Project Page](https://manifoldtechltd.github.io/MT-Real2Sim-Tutorial/project_page/?lang=zh) |

本条目按 2026-12-23 公开 `master` 分支 `d9aec8e`（`v0.2.1`）整理；历史 `v2` 分支（Isaac Sim 5.1 + ROS 1 Noetic）仍保留在上游供参考。

## 算法与流程分解

整套仿真器以“一键实景建场 → 双路线仿真运行 → 网页端统一操控”串成闭环。

<div class="steps">

1. **实景扫描一键建场**：用留形科技 Q9000 采集真实空间并经 MindCloudX AI 导出 `3dgs.ply`、`mesh.ply`、`cloud.pcd`，在网页端批量转换（或运行 `tools/convert_q9000_scene.py`），自动生成带 3DGS 视觉与不可见碰撞层的 `<name>_gaussroot.usdz`、2D PGM（Portable Gray Map，灰度占据栅格地图）和场景配置。
2. **路线一 · 移动导航（ONS2）**：Isaac Sim 6.2 加载场景与机器人（Unitree Go2、RoboMaster 哨兵车、`kinematic_car`、`Spot`），通过 `SensorSuite` 输出 RTX LiDAR、RGB-D（彩色与深度图像）和 IMU（Inertial Measurement Unit，惯性测量单元），经 `TCP :9090`（msgpack）接入 ROS 2 Jazzy 容器。
3. **与真机一致的 ROS 2 桥接**：`sim_bridge_ros2` 按 `frame_layout: odin` 发布 `/odin1/cloud_slam`（彩色点云）、`/odin1/depth`、`/odin1/image/compressed`、`/odin1/odometry`、`/odin1/imu`、`/clock` 与 TF，并接收 `/cmd_vel`。可直接驱动 ONS2 多航点巡检，也能在 `teleop` 模式零 ONS2 依赖接入自研 SLAM、规划或强化学习（Reinforcement Learning，RL）算法。
4. **路线二 · 桌面操作（Fast-RUA）**：同一 Isaac Sim 6.2 底座上运行 Franka 机械臂与扫描实景桌面 `real_table`，`r2s2r/rua/arm_sim.py`（`:18400`）提供单/双 Odin1 视角（`single_odin` / `odin_plus_wrist`）和可选深度模式（`mesh_depth` / `lidar_depth`）。
5. **自然语言闭环与录制**：组合 SAM3（Segment Anything Model 3，`:18300`）分割、本地视觉语言模型（Vision-Language Model，VLM，`:18080`，`Fast-RUA-4B-SFT`）与持久 Python Harness（`find`/`measure`/`goto`/`arc`/`gripper`/`look`），逐轮完成抓放、分拣与多步任务，并由 `OdinRecorder` 落盘帧级观测、回放与基准汇总。
6. **网页端一键操控与零修改上真机**：`webui/server.py`（`:8766`）把建场、启停、出生点 `(X, Y, Yaw)`、地图点选航点、三路实时视频、`.mcap`/`.mp4` 录制与冻结恢复收进同一个浏览器界面；导航栈验证完上真机只需把 `sim_bridge_ros2` 换成 Odin1 驱动。

</div>

<Figure
  src="/images/real2sim-bridge.svg"
  alt="MT-Real2Sim v0.2.1 架构图：实景资产流水线、Isaac Sim 6.2 移动导航与桌面操作双路线以及统一 Web 控制台"
  caption="MT-Real2Sim v0.2.1 全栈架构：一套 Isaac Sim 6.2 Real2Sim 核心同时驱动 ONS2 移动导航与 Fast-RUA 桌面操作。"
  :n="1"
/>

## 复现环境

移动导航需要支持 Isaac Sim 6.2 的 NVIDIA RTX 显卡和 Docker；同时运行 Fast-RUA 桌面操作还需为 SAM3 与本地 VLM 预留足够显存和宿主机 Python 环境。

| 项 | 要求 |
| --- | --- |
| 系统 | Ubuntu 22.04 / 24.04（可选 GUI 视口需要 X11 桌面） |
| GPU 与驱动 | 支持 Isaac Sim 6.2 的 NVIDIA RTX 显卡（全栈已在 RTX 5080 验证），驱动 ≥ 570.169 |
| 容器环境 | Docker Engine + Docker Compose v2 + `nvidia-container-toolkit`（首次拉取基础镜像需先 `docker login nvcr.io`） |
| 仿真与 ROS 镜像 | `r2s2r-isaac:6.2.0` + `isaac_nav_ros2:jazzy`（优先从 GHCR（GitHub Container Registry）拉取预构建镜像） |
| 宿主机 Python | 网页控制台仅需系统 `python3` + `pyyaml`；Fast-RUA 另需 `RUA_PYTHON` 与上游 `Fast-RUA` harness（`RUA_HARNESS_SRC`） |

## 怎么跑起来

普通用户直接用 **1 行命令一键安装** + **网页端一键使用**，全程图形化点选即可完成部署与仿真；开发者也可以克隆源码使用命令行调试。

**第一步：一行命令一键安装（自动打开浏览器向导 `:8768`）**

```bash
curl -fsSL https://raw.githubusercontent.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/master/install.sh | bash
```

运行后会自动克隆仓库并在浏览器打开 `http://127.0.0.1:8768`，图形化引导完成硬件体检、国内/国际加速源切换、镜像与资产安装进度跟踪，并生成桌面快捷图标。

**第二步：打开网页端一键使用（`:8766` 双工作区）**

```bash
python3 webui/server.py --port 8766
# 浏览器打开 http://127.0.0.1:8766（导航）或 http://127.0.0.1:8766/#rua（机械臂），也可直接双击桌面图标
```

- **移动导航 Tab**：下拉选场景、机器人（`go2` / `robomaster` / `kinematic_car` / `spot`）、模式（`teleop` 或 `ons2`）和出生点 `(X, Y, Yaw)`，点击 **一键启动**；支持地图直接点选多航点、批量转换自有 Q9000 扫描场景、一键录 `.mcap`/`.mp4`、冻结告警一键重启，以及 Foxglove（`ws://localhost:8765`）实时看点云与深度。
- **机械臂 RUA Tab**：点击 **一键启动 RUA** 自动拉起 Arm Sim `:18400` + SAM3 `:18300` + VLM `:18080`；点选单/双 Odin1、深度模式与 `real_table` 场景，输入自然语言指令（如 `Put the blue cube into the red box`）一键执行，页面内实时查看三路视频、逐轮代码推理轨迹与 episode 回放。

**（可选）开发者源码构建与命令行入口**

```bash
git clone https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial.git && cd MT-Real2Sim-Tutorial
./scripts/setup.sh --check && ./scripts/setup.sh --all
./scripts/setup.sh --init-assets --assets-dir /path/to/downloaded_assets

# 命令行批量转换 Q9000 场景 / 无界面启动导航（传 ROBOT_TYPE=robomaster 等可零代码换车）
python3 tools/convert_q9000_scene.py --input-dir ./map-pack --batch
SIM_CONFIG62=/workspace/r2s2r/configs/go2_inspection_rm_62.yaml \
  docker compose -p isaac62 -f docker/compose.isaac62.yml up -d
```

## 我们改了什么（适配点）

相比早期 `v2`（Isaac Sim 5.1 + ROS 1 Noetic），`v0.2.1` 把底层仿真、桥接、建场、双路线任务和一键装用体验全面升级。

| 改了什么 | 为什么 | 在哪 |
| --- | --- | --- |
| 一键浏览器安装向导（`:8768`）与 GHCR 预构建镜像优先拉取 | 把硬件预检、镜像构建、资产下载、加速源切换和桌面图标收成一行命令，大幅降低新机器上手门槛 | `install.sh`、`scripts/setup.sh`、`scripts/setup_wizard.py` |
| 中英文双语一体化 Web 控制台（`:8766`）与冻结自动取证 | 在一个网页里一键完成导航与机械臂启停、选点、批量建场、录制和 RT2 冻结重启，不用切多终端 | `webui/`、`tools/capture_freeze_monitor.sh` |
| 底座升级至 Isaac Sim 6.2（RT2 + NuRec 3DGS + 不可见碰撞 `mesh.usd`） | 纯网格不逼真、纯 3DGS 无碰撞，配对后同时满足视觉与物理激光交互 | `docker/Dockerfile.isaac62`、`r2s2r/core/scene_builder.py`、`r2s2r/core/isaac_compat.py` |
| Q9000 + MindCloudX AI 一键批量场景转换流水线 | 把 `.nurec`、碰撞网格、2D 占据栅格与 YAML 组装压成一步批处理 | `tools/convert_q9000_scene.py`、`tools/build_scan_scene.py`、`docs/mt-r2s/mindx2isaacsim/` |
| ROS 2 Jazzy `sim_bridge_ros2`、`frame_layout: odin`、彩色点云着色、深度补全与多车型控制增强 | 对齐真机 `/odin1/*` 话题与 `/clock`，叠加 Go2 MoE-CTS + 比例-积分（PI）外环、RoboMaster 加减速平滑、稳定 `view_cam` 与楼梯缓坡代理 | `ros2_ws/src/sim_bridge_ros2/`、`r2s2r/bridge/`、`r2s2r/core/`、`tools/urdf_to_usdz.py` |
| 新增 Fast-RUA 桌面操作 Real2Sim 路线（Arm Sim + SAM3 + VLM + 持久 Harness + `OdinRecorder`） | 让自然语言机械臂操作在扫描桌面 `real_table` 上支持单/双 Odin1 与深度模式对比及帧级评测录制 | `r2s2r/rua/`、`r2s2r/configs/franka_rua_62.yaml`、`docker/compose.arm62.yml` |

## 效果（只写相对值）

在 Isaac Sim 6.2 上，`v0.2.1` 的 ONS2 移动导航与 Fast-RUA 桌面操作双路线均已稳定跑通，视觉保真度、控制稳定性与上手效率相比旧版均有明显提升。

- **视觉与物理双保真**：相比早期纯网格渲染，NuRec 3DGS 叠加不可见碰撞层让相机画面接近实拍，同时保留完整物理碰撞与激光返回；点云着色、深度补全与仿真时钟对齐后可直接喂给下游感知和避障算法。
- **多车型导航闭环与真机一致**：Go2 切换 MoE-CTS 策略加外环 PI 控制并补齐防绊脚碰撞罩与台阶缓坡代理后，在多地形场景中比旧控制器明显更稳；各车型共用 `/odin1/*` 接口，仿真调好的 ONS2 栈上真机无需改算法（详细指标见上游项目主页）。
- **桌面操作与双视角收益**：在扫描桌面 `real_table` 与合成任务上，零样本 `Fast-RUA-4B-SFT` 通过持久 Python Harness 可稳定完成抓放、按色分拣及多步复合任务；双 Odin1（外部加腕部）配合 `mesh_depth` 相比单外部视角在遮挡消解与抓放确认上更可靠（完整自主评测见上游项目主页）。
- **一键装用效率**：浏览器向导加预构建镜像拉取显著缩短了新机冷启动耗时，一体化网页控制台让日常调试、建场、录制和排障比手动多终端高效得多。

## 已知限制

当前 `v0.2.1` 在运行时稳定性、显存门槛、地形策略与资产授权上仍有明确边界。

- **RT2 偶发冻结**：Isaac Sim 6.2 的 RT2 后端长时间运行偶发主循环停摆，需依赖网页控制台冻结告警取证并一键重启容器恢复。
- **ROS 2 大点云传输配置**：ROS 2 容器内必须加载 `fastdds_large_msg.xml`（`FASTRTPS_DEFAULT_PROFILES_FILE`），否则稠密点云易丢帧。
- **盲四足陡台阶限制**：Go2 盲步态在较陡真实扫描台阶上仍有通过限制，需在场景 YAML 里补充不可见斜坡碰撞代理（`collision_proxies`）。
- **Fast-RUA 显存与外部资产**：同跑 Isaac Sim 6.2、SAM3 与本地 VLM 对显存和宿主机 Python 环境要求较高；模型权重、Franka USD 与 `.usdz` 场景需独立下载初始化。
- **双轨授权与分支边界**：源码采用 `Apache-2.0`，扫描场景与 RM 资产采用 `CC BY-NC-SA 4.0`（非商业）；与 `GPL-3.0` 的 ONS2 仅跨 ROS 2/容器边界通信；旧 `v2`（ROS 1）仅作兼容保留。

## 相关条目

- [Odin-Nav-Stack2（ONS2）](./odin-nav-stack2.md)
- 上游项目主页：[MT-Real2Sim v0.2.1 Project Page](https://manifoldtechltd.github.io/MT-Real2Sim-Tutorial/project_page/?lang=zh)
- 上游公开文档：[文档导航中心](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/README.zh-CN.md)、[Web 控制台指南](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/webui-guide.zh-CN.md)、[Q9000 扫图与场景转换](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/q9000-scanning-guide.zh-CN.md)、[仿真器 ↔ ONS2 接口契约](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/ons2/simulation-interface.zh-CN.md)、[Fast-RUA 架构与部署](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/rua/architecture.zh-CN.md)

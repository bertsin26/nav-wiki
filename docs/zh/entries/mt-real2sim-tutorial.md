---
entry: mt-real2sim-tutorial
title: MT-Real2Sim-Tutorial
summary: 把真实场景搬进 Isaac Sim，用和实机一样的 ROS 接口跑导航算法。
upstream_repo: https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial
upstream_branch: v2
upstream_commit: 99b68df
upstream_commit_date: "2026-11-17"
license: Apache-2.0
status: verified
last_synced: "2026-12-11"
tags:
  - 仿真
  - Isaac Sim
  - ROS1
  - Real2Sim
---

# MT-Real2Sim-Tutorial

<EntryMeta />

<SourceFiles
  :paths="[
    'README.md',
    'start.sh',
    'r2s2r/run_sim.py',
    'ros1_ws/src/sim_bridge/scripts/bridge_node.py',
    'ros1_ws/src/sim_bridge/config/bridge_params.yaml',
    'ros1_ws/src/nav_algo/launch/nav_algo.launch',
    'ros1_ws/src/nav_algo/config/nav_params.yaml',
    'docker/docker-compose.yml'
  ]"
/>

## 这是什么 / 解决什么问题

一句话：把真实场景扫描成资产，在 Isaac Sim 5.1 里跑机器人和传感器，再通过一条 TCP 桥把数据喂给 ROS1 Noetic 的导航栈，接口和实机完全一样。

它解决三个问题：

- 导航算法要在真机上反复试错，成本高、也容易撞坏设备。
- 仿真和实机接口不一致时，仿真里跑通的代码上真机还要再改一遍。
- 不同机器人的仿真配置散落各处，换一个平台又要重搭环境。

这个框架让仿真里验证过的导航算法可以零修改搬到实机：实机只需要把 `sim_bridge` 换成 `odin_driver`，`nav_algo` 不动。

## 上游来源

| 项 | 内容 |
| --- | --- |
| 仓库 | [ManifoldTechLtd/MT-Real2Sim-Tutorial](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial) |
| 分支 | `v2` |
| 参考 commit | `99b68df`（2026-11-17，公开可见） |
| 许可证 | Apache-2.0 |

上游 `v2` 在参考 commit 之后还在更新，本条目按 2026-12-11 的公开状态整理；"我们改了什么"一节以 `99b68df` 为准。

## 算法与流程分解

<div class="steps">

1. **场景与机器人**：加载 USDZ 场景，按参数选择机器人（kinematic_car、Spot、Go2、RoboMaster 哨兵车）。
2. **传感器**：SensorSuite 提供 LiDAR、Camera、IMU。
3. **桥接**：TcpBridgeServer 用 msgpack 帧通过 TCP 把位姿、点云、图像发出去，把 `/cmd_vel` 收进来。
4. **ROS 侧**：`sim_bridge` 把数据转成 ROS 话题，并维护 TF。
5. **导航算法**：`nav_algo`（C++）订阅这些话题，发布 `/cmd_vel`。
6. **上真机**：`odin_driver` 替换 `sim_bridge`，`nav_algo` 不改。

</div>

<Figure
  src="/images/real2sim-bridge.svg"
  alt="Isaac Sim 容器通过 TCP 与 ROS1 容器通信的架构图"
  caption="Isaac Sim 与 ROS1 之间的桥接：换掉 sim_bridge 就能上真机。"
  :n="1"
/>

## 复现环境

| 项 | 要求 |
| --- | --- |
| 系统 | Ubuntu 22.04 / 24.04 |
| GPU | NVIDIA RTX 3070 及以上（显存 ≥ 8 GB） |
| 驱动 | NVIDIA ≥ 560 |
| 容器 | docker + docker-compose-v2 + nvidia-container-toolkit |
| 仿真镜像 | `r2s2r-isaac:5.1.0` |
| ROS | Noetic（跑在容器里） |

## 怎么跑起来

```bash
# 默认启动（上游 v2 当前默认是 Go2 + 园区场景，带键盘遥操作）
./start.sh

# 换机器人
./start.sh --robot kinematic_car
./start.sh --robot spot
./start.sh --robot robomaster

# 指定场景目录
./start.sh --scene /path/to/dataset

# 停止
./start.sh --stop
```

首次启动要拉 ROS 镜像（约 2 GB）、编译 ROS 工作空间、让 Isaac Sim 编译 shader（首次 5–10 分钟）。第一次建议放大超时：

```bash
MAX_WAIT=1800 ./start.sh
```

键盘遥操作：`W/S` 前进后退，`Q/E` 转向，`空格` 急停；松开按键约 0.35 秒后自动停。

## 我们改了什么（适配点）

| 改了什么 | 为什么 | 在哪 |
| --- | --- | --- |
| Go2 控制器换成 MoE-CTS 策略 + 机体系速度 PI 外环 | 上游的 Go2 控制器是实验性的，步态不稳 | `r2s2r/core/assets/go2/`（策略来源 wertyuilife2/go2_rl_robotlab，Apache-2.0，带 provenance.json） |
| 新增 `calibration/odin1_go2` 标定 | 让仿真里的雷达外参与实机 Odin1 + Go2 对齐 | `r2s2r/configs/calibration/odin1_go2` |
| 新增 `CLOCK (0x06)` 消息并开启 `/use_sim_time` | 位姿、点云、时间戳统一用仿真时间，避免 TF 和定时器错位 | `r2s2r/bridge/protocol.py`、`bridge.launch` |
| TCP 写缓冲排空 | 防止消息堆积，同时保留半帧 | `r2s2r/bridge/` |
| 键盘遥操作让位 | 已有节点在发 `/cmd_vel` 时，键盘不再抢占 | `nav_demo` 遥操作节点 |
| 渲染与 PhysX 诊断、雷达 profile 工具 | 排查卡死和点云异常 | `tools/capture_hang.sh`、`tools/gen_raster_lidar_json.py` |

没有动的部分：上游的车辆几何、导航包、规划器依赖。

## 效果（只写相对值）

- 28 项回归检查全部通过，覆盖运行时、观测、时钟、位姿、标定和遥操作。
- Isaac Sim 5.1 下，站立、前进、正负偏航四类动作各完成一段指令，没有摔倒。
- 雷达扫描与仿真时间对齐；重复帧、过期帧、无效帧会被丢弃。

## 已知限制

- 10×19 cm 的台阶没通过，这是 Go2 策略本身的限制，详见上游 `r2s2r/core/assets/go2/README.md`。
- 同时触发 profile 的时间跨度必须不超过 1 ms；这不是通用的逐束去畸变实现。
- 改车辆几何不在这次改动的范围内。
- 上游 `v2` 在参考 commit 之后仍有更新，条目可能与最新上游有出入，以仓库为准。

## 相关条目

- [Odin-Nav-Stack2（ONS2）](./odin-nav-stack2.md)
- 上游说明文档：[docs/simulation_updates.md](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/v2/docs/simulation_updates.md)

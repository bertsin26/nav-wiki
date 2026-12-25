---
entry: odin-nav-stack2
title: Odin-Nav-Stack2（ONS2）
summary: 基于 Odin1 的自主巡检导航栈：全局 A*、盲区障碍记忆与 NeuPAN 局部规划。
upstream_repo: https://github.com/ManifoldTechLtd/Odin-Nav-Stack2
upstream_branch: main
upstream_commit: 36c3847
upstream_commit_date: "2026-11-30"
license: GPL-3.0
status: verified
last_synced: "2026-12-11"
tags:
  - 导航
  - v0.2.0
  - VLM
  - ROS1
  - ROS2
  - NeuPAN
  - 巡检
---

# Odin-Nav-Stack2（ONS2）

<EntryMeta />

<SourceFiles
  :paths="[
    'README.md',
    'docs/architecture/ONS2_ARCHITECTURE.md',
    'NeuPAN/neupan/neupan.py',
    'robots/go2/robot.yaml',
    'ros2_ws/scripts/sru_cmd_vel_relay.py',
    'scripts/ons2_sw01.sh',
    'scripts/ons2_go2.sh',
    'scripts/ons2_sim_ros2.sh',
    'docker/docker-compose.yml'
  ]"
/>

## 这是什么 / 解决什么问题

一句话：ONS2 是跑在 Odin1 空间感知模块上的自主巡检导航栈，把"感知 → 全局规划 → 局部避障 → 底盘控制 → 任务编排"串成一条完整链路。

它解决三个问题：

- Odin1 只给定位、建图和传感器数据，不给"怎么走"。
- 单一全局规划在狭窄通道和动态障碍面前不够用，需要局部规划配合。
- 巡检是"多航点 + 长时间"的任务，需要任务编排和远程监控，而不是跑一次就停。

ONS2 的做法是：全局用 A* 找路，用一个滑动地图记住盲区里的障碍，局部用 NeuPAN（或 SRU 端到端策略）避障，再由任务管理器驱动多航点巡检。

## 上游来源

| 项 | 内容 |
| --- | --- |
| 仓库 | [ManifoldTechLtd/Odin-Nav-Stack2](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2) |
| 分支 | `main` |
| 参考 commit | `36c3847`（2026-11-30） |
| 许可证 | GPL-3.0 |
| 官网 | [Odin-Nav-Stack2-Webpage](https://manifoldtechltd.github.io/Odin-Nav-Stack2-Webpage/) |

上游仓库自带中英两份 README（`README.md`、`README.zh-CN.md`）和一套公开文档，本条目的事实都来自那里。

## 算法与流程分解

<div class="steps">

1. **Odin1（闭源）**：提供 SLAM、重定位，以及图像、深度、IMU、里程计和稠密点云。
2. **点云滤波（可选）**：体素持久性 + 近场盲区滤波，去掉只出现一帧的瞬态噪点。
3. **点云转 2D 激光**：`pointcloud_to_laserscan` 按机器人的高度范围把点云压成 2D 扫描。
4. **滑动地图 `sliding_map`**：在自车坐标系里累积扫描，补上传感器视场外的盲区；被可见光束穿过的格子立即清掉，盲区格子按时间衰减。
5. **全局规划 `map_planner`**：A* 找路，代价里对贴墙加软惩罚，给局部规划一条更干净的参考线。
6. **局部规划**：NeuPAN（惩罚式 MPC，每拍交替跑 DUNE 和 NRMP），或者 SRU 端到端策略（输出机体系 Twist）。
7. **底盘桥接**：按 `robots/<robot>/robot.yaml` 把 `/cmd_vel` 交给底盘。
8. **任务编排与监控**：`mission_manager` 负责多航点、暂停、恢复、取消、返航、终点对齐和航点停留；Web 控制台在 `:18090`。

</div>

<Figure
  src="/images/ons2-pipeline.svg"
  alt="ONS2 从 Odin1 到底盘桥接的流程图"
  caption="ONS2 的数据流：感知、规划、控制、任务编排四层。"
  :n="1"
/>

## 复现环境

| 项 | 要求 |
| --- | --- |
| ROS1 | Noetic（Ubuntu 20.04），入口在 `ros_ws/` |
| ROS2 | Jazzy（Ubuntu 24.04），入口在 `ros2_ws/` |
| 感知 | Odin1 模块 + 对应的 USB 规则 |
| 机器人 profile | `robots/<robot>/robot.yaml`，自带 sw01、go2、dobot_lumo 和模板 |
| Python | ROS2 侧直接用 Ubuntu 24.04 的系统 Python 3.12，不需要 conda |
| 算力 | 面向 Jetson 级别的嵌入式平台 |

ROS2 已在 SW01 上验证；ROS1 侧支持 Go2 和 dobot_lumo。接入自己的机器人见上游 `docs/usage/03_integrate_your_robot.md`。

## 怎么跑起来

```bash
# ROS2（SW01）
scripts/ons2_sw01.sh

# ROS1（Go2 / dobot_lumo）
scripts/ons2_go2.sh
scripts/ons2_dobot_lumo.sh

# 在 Isaac Sim 的 ROS2 容器里跑仿真
scripts/ons2_sim_ros2.sh --map <sim-map>.yaml
```

如需通过图形化向导一键将 ONS2 以 Docker 方式部署到机载电脑，请前往 [ONS2一键安装程序](../downloads/odin-installer.md)。

安装、编译和首次启动的完整步骤在上游 `docs/usage/01_quick_start.md`；速度、车身尺寸、安全间距、卡死脱困等参数在 `docs/usage/02_parameter_tuning.md`；Web 控制台用法在 `docs/web_console.md`。

## 我们改了什么（适配点）

| 改了什么 | 为什么 | 在哪 |
| --- | --- | --- |
| DUNE 的神经网络编码器换成解析闭式 | 每个控制拍都跑一次 MLP 太贵；解析形式不仅更快，还比网络本身更准 | NeuPAN 规划核心 |
| 求解器从 ECOS 换成 SCS | ECOS 是部署回路里的瓶颈，SCS 才有可微 QP 层支持 | NeuPAN 部署回路 |
| 导数准备只做一次并复用 + SCS 热启动 | 滚动时域下相邻两次问题非常接近 | NeuPAN 部署回路 |
| 走廊自适应障碍影响距离 `adaptive_d_max` | 固定影响半径在空旷处太小、在窄通道太大 | 规划器配置 |
| 窄通道反复倒车的问题 | 根因是影响距离超过可用侧向间隙，修好自适应距离后消失 | 规划器配置 |
| 原地旋转前的净空门控 | 原地转向时先检查几何包络圆，窄处先后退而不是蹭墙角 | 规划器配置 |
| 全局规划加贴墙软惩罚 | 减少蹭墙角，给局部规划更干净的参考线 | `map_planner` |
| CPU 亲和性、电源模式、实机与仿真策略一致 | 稳住延迟下限，避免调好的参数在仿真和实机之间悄悄分叉 | 系统层 |
| 仿真支持做成"加法、默认关闭" | 实机入口、profile、地图和调参完全不变 | `use_sim_time` 参数、`scripts/ons2_sim_ros2.sh`、`robots/go2_sim/robot.yaml` |
| 阻塞目标自适应到达 | 目标点被占时自动挪到最近可达位置并计为到达 | 任务与规划层 |

仿真侧的关键点是：`sim_bridge_ros2` 发布 `/odin1/*` 和 `/clock`、订阅 `/cmd_vel`，TF 链与实机一致，所以**实机不需要任何改动**。

## 效果（只写相对值）

- 单次规划计算从"跑不进控制周期"降到稳定跑在控制周期内，嵌入式平台上也能用；上游 `docs/neuPAN_optimisation.md` 给了具体数值。
- 窄通道里的通行速度明显提升，求解也更便宜，且没有新增碰撞。
- 门口和窄通道里的来回抖动明显减少。
- 实机与仿真共用同一套话题、动作和地图格式，实机侧零改动。

## 已知限制

- Odin1 的 SLAM 与重定位是闭源的，不在这个仓库里。
- DUNE 换成解析形式后不能像训练好的网络那样自调参，实机参数要按平台手工调。
- 调参顺序有讲究：先调行为再调求解器，一次只改一个门控，并且保留出厂默认值做基线。
- SRU 输出的是机体系 Twist，底盘必须提供 `/cmd_vel` 桥接。
- 仿真 profile 和脚本是独立文件，实机启动脚本不引用它们；仿真默认关闭。
- ROS2 侧目前只在 SW01 上验证过。

## 相关条目

- [ONS2 从 0 部署使用教程](../tutorials/ons2-deploy-guide.md)
- [ONS2 Web 端控制台使用教程](../tutorials/ons2-web-console.md)
- [ONS2一键安装程序](../downloads/odin-installer.md)
- [MT-Real2Sim-Tutorial](./mt-real2sim-tutorial.md)
- 上游公开文档：[快速开始](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/01_quick_start.md)、[参数调优](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/02_parameter_tuning.md)、[接入自己的机器人](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.md)、[仿真](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/simulation/04_simulation.md)、[Web 控制台](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/web_console.md)、[NeuPAN 优化说明](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/neuPAN_optimisation.md)

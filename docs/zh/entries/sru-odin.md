---
entry: sru-odin
title: SRU-Odin
summary: SRU × Odin：单 Odin1 替代 ZED-X 深度与 DLIO 里程计，把 ETH RSL SRU 端到端无地图强化学习导航部署到 Unitree Go2。
upstream_repo: https://github.com/ManifoldTechLtd/SRU-Odin
upstream_branch: main
upstream_commit: 05b99ab
upstream_commit_date: "2026-12-17"
license: MIT
status: verified
last_synced: "2026-12-29"
tags:
  - 端到端导航
  - 无地图导航
  - 强化学习
  - 循环记忆
  - ROS1
  - ROS2
---

# SRU-Odin

<EntryMeta />

<SourceFiles
  :paths="[
    'README.md',
    'Prompt/PORTING_GUIDE.md',
    'Deployment/config/sru_nav.yaml',
    'Deployment/launch/sru_nav_go2.launch',
    'Deployment/scripts/setup_conda_env.sh',
    'Deployment/scripts/launch_sru_nav.sh',
    'Deployment/scripts/verify_port.sh',
    'Train/Dockerfile',
    'Train/docker-compose.yml',
    'Train/scripts/train_go2_scratch.sh',
    'Train/scripts/export_onnx.py'
  ]"
/>

## 这是什么 / 解决什么问题

一句话：**SRU × Odin** 把 ETH RSL 的 SRU（*Spatially-Enhanced Recurrent Memory for Long-Range Mapless Navigation via End-to-End Reinforcement Learning*）端到端无地图强化学习导航策略移植到真实四足机器人，参考平台是 Unitree Go2，感知端只使用一个 **Odin1** 空间记忆传感器。

它解决的是上游 SRU 实机部署链路过重的问题：

- 上游依赖 **ZED-X** 双目相机产生深度图，同时依赖 **DLIO** 激光惯性里程计提供高精度状态估计。
- 深度感知、外部位姿估计和机器人部署栈分散在多个子系统里，标定、同步和算力成本都高。
- 端到端策略虽然不需要占据栅格、SLAM 地图或全局规划器，但训练、导出、ROS 部署之间的接口容易失真。

SRU × Odin 的做法是：用单个 Odin1 同时提供深度与高频里程计，再用 ONNX Runtime 在机器人上运行 VAE 深度编码器和 LSTM-SRU 策略，直接输出机体系 `/cmd_vel`。

## 上游来源

| 项 | 内容 |
| --- | --- |
| 仓库 | [ManifoldTechLtd/SRU-Odin](https://github.com/ManifoldTechLtd/SRU-Odin) |
| 分支 | `main` |
| 参考 commit | `05b99ab`（2026-12-17） |
| 许可证 | MIT；上游 SRU 算法与训练代码保留原作者团队版权和原始协议头 |
| 论文 | [Spatially-Enhanced Recurrent Memory for Long-Range Mapless Navigation via End-to-End Reinforcement Learning](https://doi.org/10.1177/02783649251401926) |
| 项目主页 | [SRU Project Website](https://michaelfyang.github.io/sru-project-website/) |
| ROS 2 适配 | [jiushipanta/SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2)（ROS 2 Humble） |

仓库由 `Prompt/`、`Deployment/`、`Train/` 三部分组成：提示词迁移流程、实机验证过的 ROS 1 部署参考，以及容器化 Isaac Sim 训练环境。

## 算法与流程分解

<div class="steps">

1. **单传感器输入**：Odin1 发布 `/odin1/depth_img_competetion`（`sensor_msgs/Image`，米制稠密深度，约 10 Hz）和 `/odin1/odometry_highfreq`（`nav_msgs/Odometry`，高频里程计）。
2. **深度预处理**：深度图裁剪到 `[0.25, 10.0] m`，统一到训练分辨率 `(40, 64)`，因此网络输入与上游 ZED-X 管线保持一致。
3. **VAE 深度编码**：`vae_encoder.onnx` 把 `(B, 1, 40, 64)` 深度图编码为 `64×5×8` 的 2560 维 latent。
4. **循环记忆策略**：图像 latent 与里程计、目标向量、上一动作等 proprioceptive 输入拼成 `(B, 2576)` 观测，送入 `nav_policy.onnx` 的 LSTM-SRU actor（`rnn_hidden_size=512`，`num_layers=1`）；隐藏状态 `(h, c)` 跨帧保留。
5. **速度输出**：actor 输出 `tanh` 动作 `(B, 3)`，乘以保守的 `policy_scale=[0.6, 0.3, 0.6]` 得到 `[vx, vy, ωz]`，以 `geometry_msgs/Twist` 发布到 `/cmd_vel`。
6. **机器人适配**：Unitree Go2 通过 `/cmd_vel` 到 SDK 的桥接执行运动；任何能消费机体系 `/cmd_vel` 的机器人都可以按同一接口接入。

</div>

整条链路没有占据栅格、SLAM 地图或全局规划器；“记住障碍物曾经在哪里”的能力来自 VAE + LSTM-SRU 的循环记忆。

## 复现环境

| 项 | 要求 |
| --- | --- |
| 机器人 | Unitree Go2（参考平台），或其他可消费 `/cmd_vel` 的四足/移动机器人 |
| 传感器 | Odin1，需开启深度与里程计输出；安装偏移通过静态 TF 配置 |
| 部署系统 | Ubuntu 20.04 + ROS 1 Noetic（原生或 `osrf/ros:noetic-desktop` 容器） |
| Python | conda 环境 `sru_go2`，Python 3.8（受 Noetic ABI 约束，不建议更换） |
| 推理 | ONNX Runtime；部署端不需要 PyTorch |
| 训练 | NVIDIA GPU + Docker；Isaac Sim 4.5.0、IsaacLab v2.1.1、`sru-navigation-sim` 与 SRU 版 `rsl_rl` |
| 共享内存 | Isaac Sim 容器 `shm_size` 至少 4 GB；仓库默认 16 GB |

相关 ROS 2 Humble 部署适配见 [SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2)。

## 怎么跑起来

**1. 训练（可选）**

```bash
cd Train
cp .env.example .env
docker compose build
docker compose up -d

# 默认：headless、24 envs、1000 iterations
./scripts/train_go2_scratch.sh

# 按显存扩展并行环境数
NUM_ENVS=64 MAX_ITER=2000 ./scripts/train_go2_scratch.sh
```

显存参考：8 GB 显卡约 8–12 envs，12 GB 显卡约 24 envs，24 GB RTX 4090 可用 64–128 envs。训练完成后导出：

```bash
python scripts/export_onnx.py \
  --checkpoint outputs/logs/<experiment>/model_best.pt \
  --output-dir mount/
```

训练侧导出的是合并 actor `policy.onnx`；部署包把它拆成 `vae_encoder.onnx` 与 `nav_policy.onnx`，便于分别校验输入输出形状。

**2. 实机部署（ROS 1 参考包）**

```bash
cd Deployment
bash scripts/setup_conda_env.sh
conda activate sru_go2
cd "$CATKIN_WS"
catkin_make -DPYTHON_EXECUTABLE="$(which python)"
cd "$CATKIN_WS/src/sru_nav_go2_ros1"
bash scripts/verify_port.sh
```

典型三终端启动顺序：先启动 Odin1 驱动，再启动 `/cmd_vel` 到底层 SDK 的执行桥，最后运行 `bash scripts/launch_sru_nav.sh require_joystick:=false`。目标必须通过 `/goal_pose` 在里程计坐标系下发送；`frame_id` 不匹配时节点会拒绝目标，避免把机体系坐标误当里程计坐标。

**3. Prompt 驱动再生成**

`Prompt/PORTING_GUIDE.md` 把约 1500 行 ROS 移植代码拆成 6 个阶段：侦察、IO 规格、catkin 骨架、节点逻辑、部署脚本、文档与验收。每一步都有可 grep 的验证点，失败就回滚重试；生成结果应与实机验证过的 `Deployment/` 参考做 diff，尤其核对 `policy_scale`、控制频率、话题名和 ONNX 张量形状。

## 我们改了什么（适配点）

| 改了什么 | 为什么 | 在哪 |
| --- | --- | --- |
| 单个 Odin1 同时替代 ZED-X 深度与 DLIO 里程计 | 去掉两套上游子系统，降低同步、标定和部署复杂度 | `/odin1/depth_img_competetion`、`/odin1/odometry_highfreq` |
| 深度管线保持训练张量一致 | 任意深度来源都重采样到 `(40, 64)` 并裁剪 `[0.25, 10.0] m`，网络看到相同分布 | `Deployment/config/sru_nav.yaml` |
| 部署侧 ONNX Runtime 双模型 | 机器人端不装 PyTorch，VAE 与循环 actor 可独立校验 | `Deployment/models/`、`vae_encoder.onnx`、`nav_policy.onnx` |
| B2W 到 Unitree Go2 的运动学适配 | 上游轮腿机器人换成四足平台，通过 `/cmd_vel` 桥接输出 | `/cmd_vel` actuator bridge |
| 保守动作缩放 | 部署默认 `[0.6, 0.3, 0.6]`，低于训练标称 `[1.5, 1.0, 1.0]`；训练使用 `Uniform(0.6, 1.2)` 随机化提高鲁棒性 | `policy_scale` |
| Prompt + 实机参考双轨交付 | LLM 可分阶段再生成部署包，同时有硬件验证参考用于 diff 和验收 | `Prompt/PORTING_GUIDE.md`、`Deployment/` |
| 容器化训练与显存缩放 | 固定 Isaac Sim 4.5.0 + IsaacLab v2.1.1 环境，按显卡容量调整并行环境数 | `Train/Dockerfile`、`Train/docker-compose.yml`、`Train/scripts/train_go2_scratch.sh` |

## 效果（只写相对值）

- 单个 Odin1 覆盖了上游 ZED-X + DLIO 两个子系统的输入职责，实机部署链路明显缩短。
- 循环记忆策略在不建占据栅格、不依赖 SLAM 地图、不跑全局规划的情况下输出连续速度指令。
- ONNX Runtime 部署去掉了机器人端 PyTorch 依赖，模型输入输出在节点启动时显式校验，形状错误会立即失败而不是静默输出垃圾速度。
- `Deployment/` 是经过真实硬件验证的参考实现；Prompt 生成版本仍需按验收脚本和关键参数 diff 后再上机。

## 已知限制

- 仓库参考部署包面向 ROS 1 Noetic；ROS 2 Humble 需要参考社区的 [SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2) 适配。
- `vae_encoder.onnx` 与 `nav_policy.onnx` 需要用户放入 `Deployment/models/`；仓库本身不把训练好的模型权重当作完整开箱 artifact。
- Python 3.8 conda 环境受 ROS Noetic ABI 约束；`catkin_make` 必须显式绑定当前 conda Python。
- Unitree 遥控器可能持续广播零速度锁住机器人；台架或仿真验证时需要谨慎使用 `require_joystick:=false`。
- Isaac Sim 对容器共享内存敏感，`shm_size` 低于 4 GB 可能以静默段错误方式崩溃；仓库默认 16 GB 不应随意下调。
- Prompt 生成代码的质量取决于所用 LLM，不能直接跳过 `Deployment/` 对照、静态验收和实机低速验证。

## 相关条目

- [Odin-Nav-Stack2（v0.2）](./odin-nav-stack2.md)
- [MT-Real2Sim-Tutorial](./mt-real2sim-tutorial.md)
- 上游项目主页与论文：[SRU Project Website](https://michaelfyang.github.io/sru-project-website/)、[DOI: 10.1177/02783649251401926](https://doi.org/10.1177/02783649251401926)

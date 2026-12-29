---
entry: sru-odin
title: SRU-Odin
summary: "SRU × Odin: one Odin1 replaces ZED-X depth and DLIO odometry to deploy ETH RSL's end-to-end mapless RL navigation policy on a Unitree Go2."
upstream_repo: https://github.com/ManifoldTechLtd/SRU-Odin
upstream_branch: main
upstream_commit: 05b99ab
upstream_commit_date: "2026-12-17"
license: MIT
status: verified
last_synced: "2026-12-29"
tags:
  - end-to-end navigation
  - mapless navigation
  - reinforcement learning
  - recurrent memory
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

## What it is / what problem it solves

In one sentence: **SRU × Odin** ports ETH RSL's SRU (*Spatially-Enhanced Recurrent Memory for Long-Range Mapless Navigation via End-to-End Reinforcement Learning*) end-to-end mapless RL navigation policy to a real quadruped, using a Unitree Go2 as the reference robot and a single **Odin1** spatial-memory sensor.

It removes much of the upstream real-robot deployment burden:

- Upstream uses a **ZED-X** stereo camera for depth and a **DLIO** LIO stack for high-precision odometry.
- Depth perception, external state estimation, and robot integration are spread across several subsystems, increasing calibration, synchronization, and compute cost.
- The end-to-end policy does not need an occupancy grid, SLAM map, or global planner, but interfaces can still drift between training, export, and ROS deployment.

SRU × Odin answers by using one Odin1 for both depth and high-frequency odometry, then running the VAE depth encoder and LSTM-SRU policy with ONNX Runtime on the robot to publish body-frame `/cmd_vel` directly.

## Upstream source

| Item | Value |
| --- | --- |
| Repository | [ManifoldTechLtd/SRU-Odin](https://github.com/ManifoldTechLtd/SRU-Odin) |
| Branch | `main` |
| Reference commit | `05b99ab` (2026-12-17) |
| Licence | MIT; upstream SRU algorithm/training code retains the original authors' copyright and license headers |
| Paper | [Spatially-Enhanced Recurrent Memory for Long-Range Mapless Navigation via End-to-End Reinforcement Learning](https://doi.org/10.1177/02783649251401926) |
| Project page | [SRU Project Website](https://michaelfyang.github.io/sru-project-website/) |
| ROS 2 adaptation | [jiushipanta/SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2) (ROS 2 Humble) |

The repository has three top-level parts: `Prompt/` for prompt-driven porting, `Deployment/` for the hardware-validated ROS 1 reference package, and `Train/` for the containerized Isaac Sim training environment.

## How it works, step by step

<div class="steps">

1. **Single-sensor input**: Odin1 publishes `/odin1/depth_img_competetion` (`sensor_msgs/Image`, dense metric depth, about 10 Hz) and `/odin1/odometry_highfreq` (`nav_msgs/Odometry`, high-frequency odometry).
2. **Depth preprocessing**: depth is clipped to `[0.25, 10.0] m` and normalized to the training resolution `(40, 64)`, so the network sees the same tensor distribution as the upstream ZED-X pipeline.
3. **VAE depth encoding**: `vae_encoder.onnx` encodes `(B, 1, 40, 64)` depth into a `64×5×8` latent with 2560 features.
4. **Recurrent memory policy**: the image latent is concatenated with odometry, goal vector, previous action, and other proprioceptive inputs into a `(B, 2576)` observation for the LSTM-SRU actor in `nav_policy.onnx` (`rnn_hidden_size=512`, `num_layers=1`); hidden state `(h, c)` persists across frames.
5. **Velocity output**: the actor emits `tanh` actions `(B, 3)`, scaled by conservative `policy_scale=[0.6, 0.3, 0.6]` into `[vx, vy, ωz]`, then published as a body-frame `geometry_msgs/Twist` on `/cmd_vel`.
6. **Robot adaptation**: Unitree Go2 executes the command through a `/cmd_vel`-to-SDK bridge; any robot that consumes body-frame `/cmd_vel` can integrate through the same interface.

</div>

There is no occupancy grid, SLAM map, or global planner in the loop; the ability to remember where obstacles were comes from the VAE + LSTM-SRU recurrent memory.

## Environment to reproduce

| Item | Requirement |
| --- | --- |
| Robot | Unitree Go2 reference platform, or another quadruped/mobile robot consuming `/cmd_vel` |
| Sensor | Odin1 with depth and odometry enabled; mounting offsets are configured through static TF |
| Deployment OS | Ubuntu 20.04 + ROS 1 Noetic (native or `osrf/ros:noetic-desktop` container) |
| Python | conda environment `sru_go2`, Python 3.8 (pinned by the Noetic ABI; do not casually change it) |
| Inference | ONNX Runtime; PyTorch is not required on the robot |
| Training | NVIDIA GPU + Docker; Isaac Sim 4.5.0, IsaacLab v2.1.1, `sru-navigation-sim`, and the SRU `rsl_rl` fork |
| Shared memory | Isaac Sim container needs `shm_size` of at least 4 GB; the repository default is 16 GB |

For the related ROS 2 Humble deployment adaptation, see [SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2).

## How to run

**1. Training (optional)**

```bash
cd Train
cp .env.example .env
docker compose build
docker compose up -d

# Default: headless, 24 envs, 1000 iterations
./scripts/train_go2_scratch.sh

# Scale parallel environments to GPU memory
NUM_ENVS=64 MAX_ITER=2000 ./scripts/train_go2_scratch.sh
```

VRAM guidance: use roughly 8–12 envs on an 8 GB card, 24 envs on a 12 GB card, and 64–128 envs on a 24 GB RTX 4090. Export after training:

```bash
python scripts/export_onnx.py \
  --checkpoint outputs/logs/<experiment>/model_best.pt \
  --output-dir mount/
```

The training-side exporter writes one combined actor `policy.onnx`; deployment splits inference into `vae_encoder.onnx` and `nav_policy.onnx` so their I/O contracts can be validated independently.

**2. Real-robot deployment (ROS 1 reference package)**

```bash
cd Deployment
bash scripts/setup_conda_env.sh
conda activate sru_go2
cd "$CATKIN_WS"
catkin_make -DPYTHON_EXECUTABLE="$(which python)"
cd "$CATKIN_WS/src/sru_nav_go2_ros1"
bash scripts/verify_port.sh
```

The typical three-terminal sequence is: start the Odin1 driver, start the `/cmd_vel` actuator bridge, then run `bash scripts/launch_sru_nav.sh require_joystick:=false`. Goals must be sent on `/goal_pose` in the odometry frame; mismatched `frame_id` values are rejected so body-frame coordinates are not mistaken for odom-frame goals.

**3. Prompt-driven regeneration**

`Prompt/PORTING_GUIDE.md` breaks the roughly 1500-line ROS port into six phases: reconnaissance, IO specification, catkin skeleton, node logic, deployment scripts, and docs & verification. Every phase ends with grep-able acceptance checks and is rolled back before moving on if it diverges. Diff generated output against the hardware-validated `Deployment/` reference, especially `policy_scale`, control frequency, topic names, and ONNX tensor shapes.

## What we changed (our adaptations)

| What changed | Why | Where |
| --- | --- | --- |
| One Odin1 replaces both ZED-X depth and DLIO odometry | Removes two upstream subsystems and reduces synchronization, calibration, and deployment complexity | `/odin1/depth_img_competetion`, `/odin1/odometry_highfreq` |
| Depth pipeline keeps the training tensor unchanged | Any depth source is resized to `(40, 64)` and clipped to `[0.25, 10.0] m`, preserving the input distribution | `Deployment/config/sru_nav.yaml` |
| Two-model ONNX Runtime deployment | No PyTorch on the robot; the VAE and recurrent actor can be validated independently | `Deployment/models/`, `vae_encoder.onnx`, `nav_policy.onnx` |
| B2W-to-Unitree Go2 kinematics adaptation | Moves from the upstream wheeled-legged platform to a quadruped through a `/cmd_vel` bridge | `/cmd_vel` actuator bridge |
| Conservative action scaling | Deployment defaults to `[0.6, 0.3, 0.6]`, below the training nominal `[1.5, 1.0, 1.0]`; `Uniform(0.6, 1.2)` randomization improves robustness | `policy_scale` |
| Prompt plus hardware-validated reference | LLMs can regenerate the package in phases while a tested reference remains available for diffing and acceptance | `Prompt/PORTING_GUIDE.md`, `Deployment/` |
| Containerized training with VRAM scaling | Pins Isaac Sim 4.5.0 + IsaacLab v2.1.1 and scales parallel environments to the GPU | `Train/Dockerfile`, `Train/docker-compose.yml`, `Train/scripts/train_go2_scratch.sh` |

## Results (relative only)

- One Odin1 covers the input roles of both upstream ZED-X and DLIO subsystems, making the real-robot pipeline substantially shorter.
- The recurrent-memory policy emits continuous velocity commands without building an occupancy grid, depending on a SLAM map, or running a global planner.
- ONNX Runtime removes the robot-side PyTorch dependency, while tensor shapes are asserted at startup so mismatches fail immediately instead of silently producing bad commands.
- `Deployment/` is validated on real hardware; prompt-generated variants still need acceptance checks and key-parameter diffing before use on a robot.

## Known limitations

- The reference deployment package targets ROS 1 Noetic; ROS 2 Humble users should refer to the community [SRU_Odin_ros2](https://github.com/jiushipanta/SRU_Odin_ros2) adaptation.
- `vae_encoder.onnx` and `nav_policy.onnx` must be supplied in `Deployment/models/`; the repository is not a complete plug-and-play weight artifact by itself.
- The Python 3.8 conda environment is constrained by the ROS Noetic ABI; `catkin_make` must explicitly bind to the active conda Python.
- The Unitree remote can continuously broadcast zero velocity and hold the robot still; use `require_joystick:=false` carefully for bench or simulation testing.
- Isaac Sim is sensitive to container shared memory: below 4 GB it can crash as a silent segfault, and the repository's 16 GB default should not be lowered casually.
- Prompt-generated code quality depends on the LLM and cannot skip comparison with `Deployment/`, static acceptance checks, and low-speed real-robot validation.

## Related entries

- [Odin-Nav-Stack2 (v0.2)](./odin-nav-stack2.md)
- [MT-Real2Sim-Tutorial](./mt-real2sim-tutorial.md)
- Upstream project page and paper: [SRU Project Website](https://michaelfyang.github.io/sru-project-website/), [DOI: 10.1177/02783649251401926](https://doi.org/10.1177/02783649251401926)

---
entry: mt-real2sim-tutorial
title: MT-Real2Sim-Tutorial
summary: Run navigation algorithms in Isaac Sim through the same ROS interface as the real robot.
upstream_repo: https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial
upstream_branch: v2
upstream_commit: 99b68df
upstream_commit_date: "2026-11-17"
license: Apache-2.0
status: verified
last_synced: "2026-12-11"
tags:
  - simulation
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

## What it is / what problem it solves

In one sentence: scanned real-world scenes go into Isaac Sim 5.1, a robot and its sensors run there, and a TCP bridge feeds the ROS1 Noetic navigation stack with exactly the same interface as the real robot.

It solves three problems:

- Tuning navigation algorithms on real hardware is slow and risks damaging the robot.
- When simulation and reality do not share an interface, code that works in simulation needs another round of changes on the robot.
- Simulation setup for different robots tends to live in scattered places, so every new platform means rebuilding the environment.

With this framework, an algorithm validated in simulation deploys unchanged: on the robot you only swap `sim_bridge` for `odin_driver`, and `nav_algo` stays as it is.

## Upstream source

| Item | Value |
| --- | --- |
| Repository | [ManifoldTechLtd/MT-Real2Sim-Tutorial](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial) |
| Branch | `v2` |
| Reference commit | `99b68df` (2026-11-17, publicly visible) |
| Licence | Apache-2.0 |

The upstream `v2` branch has moved on since the reference commit. This entry reflects the public state as of 2026-12-11; the "what we changed" section is based on `99b68df`.

## How it works, step by step

<div class="steps">

1. **Scene and robot**: load a USDZ scene and pick a robot by flag (kinematic_car, Spot, Go2, RoboMaster sentry car).
2. **Sensors**: the SensorSuite provides LiDAR, camera and IMU.
3. **Bridge**: the TcpBridgeServer sends pose, point cloud and image as msgpack frames over TCP, and receives `/cmd_vel`.
4. **ROS side**: `sim_bridge` turns that data into ROS topics and maintains TF.
5. **Navigation**: `nav_algo` (C++) subscribes to those topics and publishes `/cmd_vel`.
6. **On the robot**: `odin_driver` replaces `sim_bridge`; `nav_algo` is untouched.

</div>

<Figure
  src="/images/real2sim-bridge.svg"
  alt="Architecture diagram of the Isaac Sim container talking to the ROS1 container over TCP"
  caption="The bridge between Isaac Sim and ROS1: swap sim_bridge and you are on the real robot."
  :n="1"
/>

## Environment to reproduce

| Item | Requirement |
| --- | --- |
| OS | Ubuntu 22.04 / 24.04 |
| GPU | NVIDIA RTX 3070 or better (≥ 8 GB VRAM) |
| Driver | NVIDIA ≥ 560 |
| Containers | docker + docker-compose-v2 + nvidia-container-toolkit |
| Simulator image | `r2s2r-isaac:5.1.0` |
| ROS | Noetic, running inside a container |

## How to run

```bash
# Default launch (upstream v2 currently defaults to Go2 in the park scene, with keyboard teleop)
./start.sh

# Other robots
./start.sh --robot kinematic_car
./start.sh --robot spot
./start.sh --robot robomaster

# Custom scene directory
./start.sh --scene /path/to/dataset

# Stop
./start.sh --stop
```

The first launch pulls the ROS image (about 2 GB), builds the ROS workspace, and lets Isaac Sim compile shaders (5–10 minutes the first time). Use a generous timeout the first time:

```bash
MAX_WAIT=1800 ./start.sh
```

Keyboard teleop: `W/S` forward and back, `Q/E` turn, `Space` emergency stop; releasing a key stops the robot after about 0.35 s.

## What we changed (our adaptations)

| What changed | Why | Where |
| --- | --- | --- |
| Go2 controller replaced by a MoE-CTS policy plus a body-frame velocity PI outer loop | The upstream Go2 controller was experimental and its gait was unstable | `r2s2r/core/assets/go2/` (policy from wertyuilife2/go2_rl_robotlab, Apache-2.0, with provenance.json) |
| New `calibration/odin1_go2` profile | Align the simulated lidar extrinsics with the real Odin1 + Go2 | `r2s2r/configs/calibration/odin1_go2` |
| New `CLOCK (0x06)` message and `/use_sim_time` enabled | Pose, point cloud and timestamps all follow simulation time, so TF and timers stop drifting apart | `r2s2r/bridge/protocol.py`, `bridge.launch` |
| TCP write buffer drained | Prevents message build-up while preserving partial frames | `r2s2r/bridge/` |
| Keyboard teleop yields | When another node already publishes `/cmd_vel`, the keyboard no longer fights for it | `nav_demo` teleop node |
| Render and PhysX diagnostics, lidar profile tools | Investigate hangs and point cloud anomalies | `tools/capture_hang.sh`, `tools/gen_raster_lidar_json.py` |

Left untouched: upstream vehicle geometry, navigation packages and planner dependencies.

## Results (relative only)

- All 28 regression checks pass, covering runtime, observation, clock, pose, calibration and teleop.
- In Isaac Sim 5.1, standing, forward motion and yaw in both directions each completed a command segment without a fall.
- Lidar scans are aligned with simulation time; repeated, stale and invalid observations are rejected.

## Known limitations

- A 10 × 19 cm step is not passed. That is a limit of the Go2 policy itself, see upstream `r2s2r/core/assets/go2/README.md`.
- The simultaneous-fire profile must span at most 1 ms; this is not a general per-ray deskew implementation.
- Changing vehicle geometry is out of scope for this change.
- Upstream `v2` keeps moving, so this entry may differ from the latest upstream; the repository wins.

## Related entries

- [Odin-Nav-Stack2 (ONS2)](./odin-nav-stack2.md)
- Upstream notes: [docs/simulation_updates.md](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/v2/docs/simulation_updates.md)

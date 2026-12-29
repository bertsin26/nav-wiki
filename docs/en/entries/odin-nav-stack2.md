---
entry: odin-nav-stack2
title: Odin-Nav-Stack2 (v0.2)
summary: "Autonomous patrol navigation stack on Odin1: global A*, blind-spot obstacle memory and NeuPAN local planning."
upstream_repo: https://github.com/ManifoldTechLtd/Odin-Nav-Stack2
upstream_branch: main
upstream_commit: 36c3847
upstream_commit_date: "2026-11-30"
license: GPL-3.0
status: verified
last_synced: "2026-12-11"
tags:
  - navigation
  - v0.2.0
  - VLM
  - ROS1
  - ROS2
  - NeuPAN
  - patrol
---

# Odin-Nav-Stack2 (v0.2)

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

## What it is / what problem it solves

In one sentence: ONS2 is an autonomous patrol navigation stack that runs on the Odin1 spatial sensing module and chains perception, global planning, local avoidance, chassis control and mission management into one pipeline.

It solves three problems:

- Odin1 provides localisation, mapping and sensor streams, but not "how to drive".
- Global planning alone is not enough in narrow corridors or around moving obstacles; it needs a local planner alongside it.
- Patrol is a multi-waypoint, long-running job, so it needs mission management and remote monitoring rather than a single run.

ONS2 answers with: global A* for the route, a sliding map that remembers obstacles in blind spots, NeuPAN (or the SRU end-to-end policy) for local avoidance, and a mission manager driving multi-waypoint patrol.

## Upstream source

| Item | Value |
| --- | --- |
| Repository | [ManifoldTechLtd/Odin-Nav-Stack2](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2) |
| Branch | `main` |
| Reference commit | `36c3847` (2026-11-30) |
| Licence | GPL-3.0 |
| Website | [Odin-Nav-Stack2-Webpage](https://manifoldtechltd.github.io/Odin-Nav-Stack2-Webpage/) |

The upstream repository ships both `README.md` and `README.zh-CN.md` plus a set of public docs; every fact in this entry comes from there.

## How it works, step by step

<div class="steps">

1. **Odin1 (closed source)**: provides SLAM, relocalization, and RGB, depth, IMU, odometry and dense point cloud streams.
2. **Cloud filtering (optional)**: voxel persistence plus near-field blind-spot filtering removes transient noise that only appears in a single frame.
3. **Point cloud to 2D scan**: `pointcloud_to_laserscan` flattens the cloud into a 2D scan using the robot's height range.
4. **Sliding map `sliding_map`**: accumulates scans in an ego-centric grid to cover the sensor's blind spots; cells crossed by visible free rays are cleared at once, blind-spot cells decay over time.
5. **Global planning `map_planner`**: A* finds the route, with a soft penalty for hugging walls so the local planner gets a cleaner reference path.
6. **Local planning**: NeuPAN, a penalty-based MPC that alternates DUNE and NRMP every tick, or the SRU end-to-end policy that outputs a body-frame Twist.
7. **Chassis bridge**: hands `/cmd_vel` to the chassis according to `robots/<robot>/robot.yaml`.
8. **Mission and monitoring**: `mission_manager` handles multi-waypoint missions, pause, resume, cancel, return home, final alignment and per-waypoint dwell; the web console listens on `:18090`.

</div>

<Figure
  src="/images/ons2-pipeline.svg"
  alt="Flow diagram of ONS2 from Odin1 to the chassis bridge"
  caption="ONS2 data flow: perception, planning, control and mission management."
  :n="1"
/>

## Environment to reproduce

| Item | Requirement |
| --- | --- |
| ROS1 | Noetic (Ubuntu 20.04), entry point in `ros_ws/` |
| ROS2 | Jazzy (Ubuntu 24.04), entry point in `ros2_ws/` |
| Perception | Odin1 module with its USB rule |
| Robot profile | `robots/<robot>/robot.yaml`; sw01, go2, dobot_lumo and a template ship with it |
| Python | The ROS2 side runs on the system Python 3.12 that ships with Ubuntu 24.04, no conda needed |
| Compute | Aimed at Jetson-class embedded platforms |

ROS2 has been validated on SW01; the ROS1 side supports Go2 and dobot_lumo. To bring your own robot, see upstream `docs/usage/03_integrate_your_robot.md`.

## How to run

```bash
# ROS2 (SW01)
scripts/ons2_sw01.sh

# ROS1 (Go2 / dobot_lumo)
scripts/ons2_go2.sh
scripts/ons2_dobot_lumo.sh

# Simulation, inside the simulator's ROS2 container
scripts/ons2_sim_ros2.sh --map <sim-map>.yaml
```

To deploy ONS2 onto an onboard computer via Docker using our graphical wizard, see [Installer & Image Downloads](../downloads/odin-installer.md).

Install, build and first launch are covered in upstream `docs/usage/01_quick_start.md`; speed, footprint, safety clearance and stuck escape in `docs/usage/02_parameter_tuning.md`; the web console in `docs/web_console.md`.

## What we changed (our adaptations)

| What changed | Why | Where |
| --- | --- | --- |
| DUNE's neural encoder replaced by an analytic closed form | An MLP forward pass every tick is too expensive; the analytic form is faster and more accurate than the network itself | NeuPAN planner core |
| Solver migrated from ECOS to SCS | ECOS was the bottleneck in the deployed loop, and only SCS is supported by the differentiable QP layer | NeuPAN deployment loop |
| Derivative preparation done once and reused, plus SCS warm start | Consecutive problems are very similar under a receding horizon | NeuPAN deployment loop |
| Corridor-adaptive obstacle distance `adaptive_d_max` | A fixed influence radius is too small in open space and too large in narrow corridors | Planner config |
| Repeated reversing in narrow corridors | The root cause was the influence distance exceeding the available side clearance; fixing the adaptive distance removed the trigger | Planner config |
| Rotation clearance gate | Before rotating in place, check the geometric footprint circle and back off in tight spaces instead of turning into a corner | Planner config |
| Soft wall-clearance cost in global planning | Less corner scraping and a cleaner reference path for the local planner | `map_planner` |
| CPU affinity, power mode, real and sim strategy parity | Keeps the latency floor stable and stops tuning from silently diverging between simulation and robot | System level |
| Simulation support made additive and off by default | Real-robot entry points, profiles, maps and tuning stay exactly as they were | `use_sim_time` argument, `scripts/ons2_sim_ros2.sh`, `robots/go2_sim/robot.yaml` |
| Blocked-goal adaptive arrival | An occupied waypoint relocates to the nearest reachable spot and counts as arrived | Mission and planning layers |

The key point on the simulation side: `sim_bridge_ros2` publishes `/odin1/*` and `/clock`, subscribes to `/cmd_vel`, and keeps the same TF chain, so **the real robot needs no changes**.

## Results (relative only)

- A single planning computation went from missing the control period to fitting comfortably inside it, which is what makes the stack usable on embedded hardware; upstream `docs/neuPAN_optimisation.md` gives the raw numbers.
- Progress through corridors is noticeably faster and the solve is cheaper, with no added collisions.
- Oscillation in doorways and narrow corridors dropped measurably.
- Real robot and simulation share topics, actions and map format, so the robot side needs no changes.

## Known limitations

- Odin1's SLAM and relocalization are closed source and live outside this repository.
- With the analytic DUNE the planner can no longer self-tune the way a trained network could, so real-robot parameters are tuned by hand per platform.
- Tuning order matters: fix behaviour before touching the solver, change one gate at a time, and keep the shipped defaults as the baseline.
- SRU outputs a body-frame Twist, so the chassis must provide a `/cmd_vel` bridge.
- The simulation profile and script are separate files that no real-robot launcher references; simulation is off by default.
- The ROS2 side has only been validated on SW01 so far.

## Related entries

- [Detailed Installation Guide](../tutorials/ons2-deploy-guide.md)
- [Navigation Usage Guide](../tutorials/ons2-web-console.md)
- [Installer & Image Downloads](../downloads/odin-installer.md)
- [MT-Real2Sim-Tutorial](./mt-real2sim-tutorial.md)
- Upstream public docs: [quick start](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/01_quick_start.md), [parameter tuning](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/02_parameter_tuning.md), [integrate your own robot](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.md), [simulation](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/simulation/04_simulation.md), [web console](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/web_console.md), [NeuPAN optimisation notes](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/neuPAN_optimisation.md)

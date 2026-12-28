---
entry: mt-real2sim-tutorial
title: MT-Real2Sim-Tutorial
summary: "Isaac Sim 6.2 (3DGS) and ROS 2 Jazzy Real2Sim simulator (v0.2.1): 1-click browser setup and Web Console covering ONS2 mobile navigation and Fast-RUA tabletop manipulation."
upstream_repo: https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial
upstream_branch: master
upstream_commit: d9aec8e
upstream_commit_date: "2026-12-23"
license: Apache-2.0 + CC BY-NC-SA 4.0
status: verified
last_synced: "2026-12-23"
tags:
  - simulation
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
  alt="Go2 navigation in MT-Real2Sim: photorealistic Real2Sim 3D view alongside the 3D point cloud and navigation path, RGB, and depth streams"
  caption="Go2 navigation in a 1:1 scanned real-world scene: the left panel shows the photorealistic Real2Sim view, while the right panels stream the 3D point cloud with the navigation path, RGB, and depth."
  :priority="true"
/>

## What it is / what problem it solves

In one sentence: MT-Real2Sim `v0.2.1` is an **Isaac Sim 6.2** (RT2 Ray Tracing + NuRec 3D Gaussian Splatting, 3DGS) and **ROS 2 Jazzy** (Robot Operating System 2) Real2Sim simulator — **one command to install via a browser wizard, one click in the Web Console to launch**, running both **ONS2 (Odin-Nav-Stack2) mobile navigation** and **Fast-RUA (vision-language tool-calling tabletop manipulation)** on one 1:1 scanned-scene core.

It solves four core pain points:

- **Real hardware is slow and costly to iterate on**: validate navigation, perception, and manipulation algorithms repeatedly on one workstation without risking physical robots.
- **Traditional synthetic scenes look fake or lack fidelity**: NuRec 3DGS provides photorealistic visuals while an invisible real `mesh.usd` layer handles physics contact and LiDAR hits — dual visual and physical fidelity.
- **Sim-to-real interface drift**: `sim_bridge_ros2` exposes the exact `/odin1/*` topics and TF (Transform) layout of a physical Odin1, so deploying to hardware only swaps the bridge for the Odin1 driver with zero algorithm changes.
- **Setup and operation friction**: a guided browser setup wizard and unified bilingual Web Console replace scattered Docker and multi-terminal scripts.

## Upstream source

| Item | Value |
| --- | --- |
| Repository | [ManifoldTechLtd/MT-Real2Sim-Tutorial](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial) |
| Version | `v0.2.1` |
| Branch | `master` |
| Reference commit | `d9aec8e` (2026-12-23, publicly visible) |
| Licence | Code `Apache-2.0`; scanned scenes & RM assets `CC BY-NC-SA 4.0` (two-track boundary) |
| Project page | [MT-Real2Sim Project Page](https://manifoldtechltd.github.io/MT-Real2Sim-Tutorial/project_page/) |

This entry reflects the public `master` branch at `d9aec8e` (`v0.2.1`, 2026-12-23); the legacy `v2` branch (Isaac Sim 5.1 + ROS 1 Noetic) remains upstream for reference.

## How it works, step by step

The platform connects one-click real-world scene conversion, dual embodied-AI tracks, and unified browser control around a shared Isaac Sim 6.2 core.

<div class="steps">

1. **One-click real-world scene conversion**: scan a venue with ManifoldTech Q9000 and export `3dgs.ply`, `mesh.ply`, and `cloud.pcd` via MindCloudX AI. Batch conversion in the Web Console (or `tools/convert_q9000_scene.py`) generates `<name>_gaussroot.usdz` (3DGS visuals + invisible collision mesh), a 2D PGM (Portable Gray Map) occupancy map, and a ready-to-run scene YAML.
2. **Track 1 — Mobile navigation (ONS2)**: Isaac Sim 6.2 loads the scene and selected robot (Unitree Go2, RoboMaster sentry car, `kinematic_car`, or `Spot`), streams RTX LiDAR, RGB-D (color + depth), and IMU (Inertial Measurement Unit) from `SensorSuite`, and bridges over `TCP :9090` (msgpack) to the ROS 2 Jazzy container.
3. **Real-robot-identical ROS 2 bridge**: under `frame_layout: odin`, `sim_bridge_ros2` publishes `/odin1/cloud_slam` (RGB-colored point cloud), `/odin1/depth`, `/odin1/image/compressed`, `/odin1/odometry`, `/odin1/imu`, `/clock`, and TF while accepting `/cmd_vel`. Run ONS2 multi-waypoint missions directly, or use `teleop` mode to plug in custom SLAM, planning, or Reinforcement Learning (RL) stacks with zero ONS2 dependency.
4. **Track 2 — Tabletop manipulation (Fast-RUA)**: on the same Isaac Sim 6.2 base, `r2s2r/rua/arm_sim.py` (`:18400`) runs a Franka arm in the scanned `real_table` scene and synthetic tasks with selectable single/dual Odin1 cameras (`single_odin` / `odin_plus_wrist`) and depth modes (`mesh_depth` / `lidar_depth`).
5. **Natural-language closed loop & recording**: SAM3 (Segment Anything Model 3, `:18300`), a local Vision-Language Model (VLM, `:18080`, `Fast-RUA-4B-SFT`), and a persistent Python Harness (`find`/`measure`/`goto`/`arc`/`gripper`/`look`) execute multi-turn pick, sort, and stacking tasks while `OdinRecorder` logs frame-level episodes, replay data, and benchmark stats.
6. **One-click Web Console & Sim-to-Real handoff**: `webui/server.py` (`:8766`) unifies scene conversion, launching, spawn `(X, Y, Yaw)`, map waypoint picking, 3-channel live video, `.mcap`/`.mp4` recording, and freeze recovery in one browser UI; on hardware, the physical Odin1 driver replaces `sim_bridge_ros2` with no changes to the navigation stack.

</div>

<Figure
  src="/images/real2sim-bridge.svg"
  alt="MT-Real2Sim v0.2.1 architecture: Real2Sim asset pipeline, Isaac Sim 6.2 mobile navigation and tabletop manipulation tracks, and unified Web Console"
  caption="MT-Real2Sim v0.2.1 full-stack architecture: one Isaac Sim 6.2 Real2Sim core serving both ONS2 mobile navigation and Fast-RUA tabletop manipulation."
  :n="1"
/>

## Environment to reproduce

Mobile navigation requires an NVIDIA RTX GPU supporting Isaac Sim 6.2 and Docker; running Fast-RUA tabletop manipulation additionally needs enough VRAM and a host Python environment for SAM3 and the local VLM.

| Item | Requirement |
| --- | --- |
| OS | Ubuntu 22.04 / 24.04 (X11 desktop needed for optional GUI viewport) |
| GPU & driver | NVIDIA RTX GPU supporting Isaac Sim 6.2 (full stack validated on RTX 5080), driver ≥ 570.169 |
| Containers | Docker Engine + Docker Compose v2 + `nvidia-container-toolkit` (`docker login nvcr.io` needed before pulling the base image) |
| Simulator & ROS images | `r2s2r-isaac:6.2.0` + `isaac_nav_ros2:jazzy` (pulls pre-built GHCR (GitHub Container Registry) image first) |
| Host Python | System `python3` + `pyyaml` for the Web Console; Fast-RUA also needs `RUA_PYTHON` and upstream `Fast-RUA` harness (`RUA_HARNESS_SRC`) |

## How to run

End users can go from a fresh machine to running simulations with **1-command browser installation** plus **1-click Web Console control**; developers can still clone and use the CLI directly.

**Step 1: 1-command installation (opens the browser Setup Wizard on `:8768`)**

```bash
curl -fsSL https://raw.githubusercontent.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/master/install.sh | bash
```

This clones the repo if needed and opens `http://127.0.0.1:8768` in your browser for guided hardware checks, China/Global mirror selection, live image/asset setup progress, and desktop shortcut creation.

**Step 2: 1-click browser control (`:8766` dual workspace)**

```bash
python3 webui/server.py --port 8766
# Open http://127.0.0.1:8766 (navigation) or http://127.0.0.1:8766/#rua (arm), or double-click the desktop icon
```

- **Navigation tab**: pick a scene, robot (`go2` / `robomaster` / `kinematic_car` / `spot`), mode (`teleop` or `ons2`), and spawn `(X, Y, Yaw)`, then click **Launch**; click multi-waypoint routes on the map, batch-convert Q9000 scans, record `.mcap`/`.mp4`, recover from freezes in one click, and inspect point clouds/depth in Foxglove (`ws://localhost:8765`).
- **RUA Arm tab**: click **Start RUA** to launch Arm Sim `:18400` + SAM3 `:18300` + VLM `:18080`; toggle single/dual Odin1, depth mode, and `real_table`, type a natural-language task (e.g. `Put the blue cube into the red box`), and inspect 3-channel live video, turn-by-turn code traces, and episode replays.

**(Optional) Developer source install & CLI entry points**

```bash
git clone https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial.git && cd MT-Real2Sim-Tutorial
./scripts/setup.sh --check && ./scripts/setup.sh --all
./scripts/setup.sh --init-assets --assets-dir /path/to/downloaded_assets

# CLI batch Q9000 conversion / headless navigation launch (set ROBOT_TYPE=robomaster etc. to switch robots)
python3 tools/convert_q9000_scene.py --input-dir ./map-pack --batch
SIM_CONFIG62=/workspace/r2s2r/configs/go2_inspection_rm_62.yaml \
  docker compose -p isaac62 -f docker/compose.isaac62.yml up -d
```

## What we changed (our adaptations)

Compared to the earlier `v2` release (Isaac Sim 5.1 + ROS 1 Noetic), `v0.2.1` upgrades the simulation core, ROS 2 bridge, scene pipeline, dual embodied-AI tracks, and one-click user experience end to end.

| What changed | Why | Where |
| --- | --- | --- |
| 1-click browser setup wizard (`:8768`) and GHCR pull-first workflow | Turns hardware checks, mirror selection, image/asset setup, and desktop shortcut creation into a single command | `install.sh`, `scripts/setup.sh`, `scripts/setup_wizard.py` |
| Bilingual unified Web Console (`:8766`) and automated freeze diagnostics | Centralizes launching, waypoints, batch conversion, recording, and RT2 freeze recovery for both tracks in one browser UI | `webui/`, `tools/capture_freeze_monitor.sh` |
| Engine upgraded to Isaac Sim 6.2 (RT2 + NuRec 3DGS + invisible `mesh.usd`) | Plain meshes look synthetic and raw 3DGS lacks physics; pairing both delivers photorealistic visuals and real contact/LiDAR | `docker/Dockerfile.isaac62`, `r2s2r/core/scene_builder.py`, `r2s2r/core/isaac_compat.py` |
| One-click Q9000 + MindCloudX AI batch scene conversion pipeline | Collapses `.nurec`, collision mesh, 2D occupancy map, and YAML generation into one batch step | `tools/convert_q9000_scene.py`, `tools/build_scan_scene.py`, `docs/mt-r2s/mindx2isaacsim/` |
| ROS 2 Jazzy `sim_bridge_ros2`, `frame_layout: odin`, colored clouds, depth completion, and multi-robot control tuning | Matches physical `/odin1/*` topics and `/clock`, adding Go2 MoE-CTS + Proportional-Integral (PI) outer loop, RoboMaster smoothing, stable `view_cam`, and stair ramp proxies | `ros2_ws/src/sim_bridge_ros2/`, `r2s2r/bridge/`, `r2s2r/core/`, `tools/urdf_to_usdz.py` |
| Added Fast-RUA tabletop manipulation Real2Sim track (Arm Sim + SAM3 + VLM + persistent Harness + `OdinRecorder`) | Enables natural-language manipulation on the scanned `real_table` bench with single/dual Odin1 and depth comparisons plus frame-level recording | `r2s2r/rua/`, `r2s2r/configs/franka_rua_62.yaml`, `docker/compose.arm62.yml` |

## Results (relative only)

On Isaac Sim 6.2, both the ONS2 mobile-navigation track and the Fast-RUA tabletop-manipulation track in `v0.2.1` run end to end with clear improvements in realism, stability, and usability over earlier versions.

- **Dual visual and physical fidelity**: pairing NuRec 3DGS with invisible collision meshes renders near-photographic RGB while keeping full physics contact and RTX LiDAR returns; colorized clouds, completed depth, and synchronized simulation clocks feed downstream perception cleanly.
- **Multi-robot navigation & zero-code transfer**: Go2 with MoE-CTS plus the PI velocity outer loop, anti-snag shells, and stair ramp proxies walks noticeably more reliably across mixed terrain than the earlier controller; shared `/odin1/*` topics let simulation-tested ONS2 stacks transfer to hardware unchanged (see the upstream project page for raw metrics).
- **Manipulation & dual-camera advantage**: zero-shot `Fast-RUA-4B-SFT` completes pick-and-place, color sorting, and multi-step compound tasks on `real_table` and synthetic benches via the persistent Python Harness; dual Odin1 (`odin_plus_wrist`) with `mesh_depth` resolves occlusions and grasp checks more reliably than a single external camera (see the upstream project page for full episode statistics).
- **Faster onboarding and iteration**: the 1-click browser wizard and pull-first images cut fresh-machine setup friction sharply, and the unified Web Console streamlines daily testing, conversion, recording, and recovery over multi-terminal workflows.

## Known limitations

`v0.2.1` still carries concrete runtime, memory, locomotion, and licensing constraints.

- **Occasional RT2 freezes**: Isaac Sim 6.2 RT2 can stall its main loop during long runs; use the Web Console freeze alert to capture diagnostics and restart in one click.
- **FastDDS profile needed for dense clouds**: ROS 2 containers must export `FASTRTPS_DEFAULT_PROFILES_FILE` pointing to `fastdds_large_msg.xml`, or large point clouds may drop frames.
- **Blind quadruped stair limit**: the blind Go2 policy struggles on steep raw scanned stairs unless invisible ramp proxies (`collision_proxies`) are configured in the scene YAML.
- **Fast-RUA VRAM & external assets**: running Isaac Sim 6.2, SAM3, and a local VLM together requires substantial VRAM and a host Python environment; checkpoints, Franka USDs, and `.usdz` scenes are initialized outside Git.
- **Two-track licence & branch boundary**: original code is `Apache-2.0`, scanned scenes and RM assets are `CC BY-NC-SA 4.0` (non-commercial), external `GPL-3.0` ONS2 stays isolated across ROS 2/container boundaries, and legacy `v2` (ROS 1) is kept for compatibility only.

## Related entries

- [Odin-Nav-Stack2 (ONS2)](./odin-nav-stack2.md)
- Upstream project page: [MT-Real2Sim v0.2.1 Project Page](https://manifoldtechltd.github.io/MT-Real2Sim-Tutorial/project_page/)
- Upstream public docs: [Documentation hub](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/README.md), [Web Console guide](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/webui-guide.md), [Q9000 scanning & conversion](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/q9000-scanning-guide.md), [Simulator ↔ ONS2 interface contract](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/ons2/simulation-interface.md), [Fast-RUA architecture & deployment](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/rua/architecture.md)

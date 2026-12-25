---
title: ONS2 Deployment & Setup Guide
---

# ONS2 Deployment & Setup Guide

This guide walks engineers and field operators through the complete workflow from a fresh onboard computer to autonomous 3D navigation: **one-click Docker deployment, visual robot parameter tuning, map upload, and signed OTA updates with rollback**—all from a browser with no manual ROS 2 setup or source compilation.

<Figure
  :n="1"
  src="/images/ons2/deploy-workflow-en.svg"
  alt="ONS2 four-stage deployment and operations workflow diagram"
  caption="ONS2 4-stage lifecycle: one-click Docker setup, visual tuning, Web Console mapping & patrol, and signed OTA updates backed by persistent /opt/odin/data/ storage."
/>

## Hardware and Network Preparation

Verify the following prerequisites before starting installation:

| Component | Requirements & Recommendations | Key Notes |
| --- | --- | --- |
| **Onboard computer** | RK3588 / RK3576 (`arm64`) or Intel NUC / x86_64 (`amd64`), >= 4 GB RAM, >= 25 GB free disk | Ensure SSH is enabled with `root` or `sudo` privileges |
| **Host & network** | Windows / macOS / Linux laptop on the same LAN or direct Ethernet connection | If the onboard computer has no internet access, the installer routes base dependencies through a host proxy automatically |
| **Odin1 sensor** | Powered on and plugged into a **blue USB 3.0 port** on the onboard computer | USB 2.0 negotiation causes point-cloud drops and triggers preflight/postcheck warnings |
| **Robot chassis** | Supports both **SW01 quadruped** and **generic `/cmd_vel` chassis** | Generic mode publishes standard ROS 2 `geometry_msgs/msg/Twist` on `/cmd_vel` (default `ROS_DOMAIN_ID=98`) |

## Deploy with the ONS2 One-Click Installer

<div class="steps">

1. **Download the installer and image package**: Grab the single-file binary matching your host OS from [ONS2 One-Click Installer](../downloads/odin-installer.md). For offline deployments, also prepare the image archive matching the onboard architecture (for example `odin-stack-0.3.0-arm64.tar.zst` or `odin-stack-0.3.0-amd64.tar.zst`).
2. **Connect and run preflight diagnostics**: Launch the installer to open the local browser wizard. In Step 1, scan the LAN or enter the onboard IP and SSH credentials. Step 2 automatically identifies CPU architecture and checks RAM, disk space, Odin1 USB 3.0 speed, ports, and Docker status with concrete remediation hints.
3. **Select chassis type and image source**:
   - In Step 2, pick **SW01** or **Generic `/cmd_vel` chassis** (generic mode skips the SW01 bridge and port redirect and publishes velocity directly to `/cmd_vel`).
   - Pick **Offline package** (low-memory streaming transfer for `.tar.zst` archives) or **Online pull** (enter a signed `manifest.json` URL and auto-match architecture).
4. **Install and complete hardware verification**: Click Start Installation. The wizard installs Docker, Odin1 udev rules, the persistent `odin-agent` service (`:18099`), starts the container stack, and completes Step 4 USB 3.0 and port verification.

</div>

<Figure
  :n="2"
  src="/images/ons2/installer-connect.webp"
  alt="ONS2 One-Click Installer preflight diagnostics and architecture check"
  caption="Installer Step 2 (UI shown in Chinese): automatically detects target architecture (e.g., RK3588 arm64), highlights matching image packages, and lists preflight checks including auto-fixable items."
/>

::: warning Do not power off during installation
While the installer is installing host dependencies and writing container images, **do not power off or reboot the onboard computer, disconnect the network cable, or close the browser tab**. Wait until Step 4 confirms that deployment and hardware checks have passed.
:::

<Figure
  :n="3"
  src="/images/ons2/installer-progress.webp"
  alt="ONS2 One-Click Installer Step 3 live progress and power-off warning banner"
  caption="Installer Step 3: displays a persistent yellow 'Do not power off' banner while streaming the image, tracking all 6 deployment stages and live logs."
/>

Once verification succeeds, click the button at the bottom of the wizard or open `http://<robot-ip>:18090` (top bar displays `v0.3.0`). Services are enabled on boot and recover automatically after power cycling.

## Visual Robot & Odin1 Tuning

Robot geometry, lateral kinematics, and Odin1 bracket offsets/pitch differ across platforms. Configure your physical parameters before the first autonomous mission:

<Figure
  :n="4"
  src="/images/ons2/robot-tuner-en.webp"
  alt="ONS2 Visual Robot Parameter Tuner workbench"
  caption="Embedded Visual Robot Tuner (/robot-tuner): synchronized Top and Side canvases render the body outline, red collision envelope, teal self-clear box, and draggable orange Odin1 FOV cone in real time."
/>

<div class="steps">

1. **Open the tuner**: In the Web Console, open **More → Robot tuner**, or click **Visual tuner** in Start options (standalone URL: `http://<robot-ip>:18090/robot-tuner`). When opened inside the console, it automatically follows the main console's language and light/dark theme.
2. **Configure chassis output and lateral motion**: Pick `Generic /cmd_vel` or `SW01`; choose **Holonomic** for quadrupeds/mecanum bases or **Diff-drive** for differential-wheeled bases (automatically locks `max_vy = 0`).
3. **Enter body dimensions (meters)**: Measure **Length**, **Width**, and **Body Z** (body center height above ground). Both Top and Side blueprints update the body silhouette, red dual-cylinder safety bounds, and teal self-clear box immediately.
4. **Calibrate Odin1 mount and pitch**: **Drag the orange `Odin1` marker** directly on either canvas, or fine-tune `Fwd X`, `Lat Y`, `Vert Z`, and `Pitch °` (`down+`) via sliders. This serves as the **single source of truth**, deriving static TF (`odin1_base_link → base_link`) and pose compensation automatically to eliminate dual-config drift.
5. **Pick driving tiers and apply**: Select **Speed** (`Slow` / `Standard` / `Fast`) and **Margin** (`Tight 2cm` / `Std 5cm` / `Wide 10cm`), or expand **Advanced** to override individual limits, topics, or `ROS_DOMAIN_ID`. Click **Save** to write `/opt/odin/data/config/robot_profile.yaml`, or **Save & Restart Nav** to apply immediately.

</div>

::: tip Reusing profiles across a fleet
After tuning one robot, click **Export** in the top-right header to download the YAML profile, then click **Import** on other robots with the same mechanical layout to replicate settings in one step.
:::

## Upload Maps and Start 3D Navigation

ONS2 supports both **Map-based 3D Navigation** and **Mapless 3D SLAM Navigation**:

| Mode | Best For | Required Files | Highlights |
| --- | --- | --- | --- |
| **Map-based 3D (Recommended)** | Fixed campuses, server rooms, electrical rooms, routine patrol | Point cloud `.pcd` + Odin1 reloc `.bin` | Auto-builds 3D topology graph & web point-cloud cache; global relocalization & looped patrol |
| **Mapless 3D (SLAM)** | Quick demos, unfamiliar sites, zero pre-mapping | None | Live 3D terrain mapping and obstacle avoidance from startup origin |

### Option 1: Map-based 3D Navigation

1. In the Web Console **Patrol** tab, open site/map management and upload your exported **`.pcd`** point cloud.
2. The onboard service automatically builds and activates all navigation assets—no CLI steps required:
   - 3D SE(2) traversable topology graph (`topo_graphs/<site>.npz` for `topo_global`);
   - 2D occupancy grid and geometric MHM semantic overlay;
   - Browser 3D color point-cloud cache (`.pcloud`).
3. Upload the matching Odin1 relocalization file **`.bin`** (exported from Odin1 SLAM; cannot be synthesized from `.pcd`) in the same panel.
4. If ceilings or overhead clutter affect slicing, open **More → Tools** and launch the built-in `map_generator` tool to adjust Z-slice bounds and resolution interactively.
5. Select the site and click Start Navigation. Once ready, place waypoints on the 3D canvas and start autonomous patrol.

<Figure
  :n="5"
  src="/images/ons2/console-inspection-en.webp"
  alt="ONS2 Web Console 3D patrol viewport and route panel"
  caption="Web Console Patrol tab: the 3D viewport overlays the color point cloud, global topology path, local B-Spline trajectory, and numbered waypoints while the right panel controls routes and live progress."
/>

### Option 2: Mapless 3D Navigation (SLAM)

- Select **3D Mapless Navigation (SLAM)** directly in the site picker or Start options and start navigation;
- The stack treats the startup pose as origin and performs live 3D terrain mapping and obstacle avoidance on the fly.

## Future Updates and Rollback (OTA)

When a new ONS2 image release (e.g., `0.3.x`) arrives, **no source pull or manual rebuild is needed**. All maps, waypoints, routes, and `robot_profile.yaml` reside on the host under `/opt/odin/data` and survive upgrades. Always stop active navigation on `:18090` before switching images (the agent safely rejects switches while navigation is running).

<Figure
  :n="6"
  src="/images/ons2/ota-console.webp"
  alt="Odin Device Ops and OTA Console"
  caption="Device Ops & OTA Console (:18099, UI in Chinese): displays container status, runtime diagnostics, signed online manifest upgrades, offline .tar.zst + SHA256 upgrades, one-click rollback, and job logs."
/>

<div class="steps">

1. **Online signed OTA upgrade (with internet access)**: Open `http://<robot-ip>:18099` and click **Check for updates** to verify the latest version and Ed25519 signature (you can pre-download images while navigation runs). After stopping navigation, click **Upgrade to latest**: `odin-agent` backs up `/opt/odin/data/config/`, switches the container, and waits for `:18090` / `:18091` health checks.
2. **Offline browser OTA upgrade (air-gapped / LAN only)**: Upload the new `.tar.zst` archive with its `SHA256` digest on `:18099`; the agent verifies integrity before running `docker load` and switching containers.
3. **In-place upgrade via installer**: Re-run the five-platform graphical installer with the new archive or manifest; existing Docker setup and `/opt/odin/data` remain intact.
4. **Automatic and manual rollback**: If health checks fail after switching, `odin-agent` restores the config backup and reverts to the previous image automatically. You can also trigger **Rollback to previous version** manually on `:18099` at any time.

</div>

## Troubleshooting

| Symptom | Cause & Recommended Fix |
| --- | --- |
| **Cannot reach `:18090` or `:18099`** | Confirm host and onboard computer share a subnet and respond to ping; verify ports `18090`, `18091`, and `18099` are allowed in `ufw` or `firewalld` |
| **Odin1 detected at USB 2.0 speed** | Replace the cable with a 5 Gbps cable and plug directly into a **blue USB 3.0 port**, then re-plug |
| **Generic chassis does not move after start** | Verify matching `ROS_DOMAIN_ID` (default `98`) and velocity topic (default `/cmd_vel`, `geometry_msgs/msg/Twist`); confirm **Diff-drive** is selected for differential-wheel bases |
| **Cross-talk between multiple robots on one LAN** | Assign each robot a unique `ROS_DOMAIN_ID` and set `ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST` to isolate DDS traffic locally |

For day-to-day console operations, voice interaction, teleop, and diagnostics, continue to the [ONS2 Web Console Guide](./ons2-web-console.md).

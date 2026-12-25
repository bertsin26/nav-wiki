---
title: ONS2 Deployment & Setup Guide
---

# ONS2 Deployment & Setup Guide

This guide walks engineers and field operators through the complete workflow from a fresh onboard computer to autonomous 3D navigation: **one-click Docker deployment, visual robot parameter tuning, map upload, and OTA updates/rollback**—with no manual ROS 2 setup or source compilation.

## Hardware and Network Preparation

Before starting, make sure the following prerequisites are ready:

- **Onboard computer**: RK3588 / RK3576 (`arm64`) or Intel NUC / x86_64 (`amd64`), recommended at least 4 GB RAM and 25 GB free disk space, with SSH enabled.
- **Host computer and network**: A Windows, macOS, or Linux host on the same LAN or directly connected via Ethernet. If the onboard computer has no internet access, the installer automatically routes dependency downloads through the host proxy.
- **Odin1 sensor**: Verify power and plug the data cable into a **blue USB 3.0 port** on the onboard computer (USB 2.0 negotiation causes point-cloud drops and fails preflight checks).
- **Chassis interface**: Supports both **SW01 quadruped** and **generic `/cmd_vel` chassis** subscribing to standard ROS 2 `geometry_msgs/msg/Twist` on `/cmd_vel` (default `ROS_DOMAIN_ID=98`).

## Deploy with the ONS2 One-Click Installer

<div class="steps">

1. **Download the installer and image package**: Download the single-file binary matching your host OS from [ONS2 One-Click Installer](../downloads/odin-installer.md). For offline deployments, also prepare the offline image matching the onboard computer architecture (for example `odin-stack-0.3.0-arm64.tar.zst` or `odin-stack-0.3.0-amd64.tar.zst`).
2. **Launch the wizard and connect**: Run the installer to open the local browser wizard. In Step 1, scan the LAN or enter the onboard computer IP, SSH username, and password. The wizard automatically runs preflight checks (architecture, memory, disk, kernel, firewall, conflicting processes) and reports actionable fixes.
3. **Select chassis type and image source**:
   - In Step 2, select **SW01** or **Generic `/cmd_vel` chassis** (generic mode automatically skips the SW01 bridge and port redirect while publishing velocity commands directly to `/cmd_vel`).
   - Choose **Offline package** (drop or specify a local `.tar.zst` path for low-memory streaming transfer) or **Online pull** (enter a signed `manifest.json` URL and click auto-match).
4. **Install and run post-deploy verification**: Click Start Installation. The wizard installs Docker, udev rules, the persistent `odin-agent` service (`:18099`), firewall rules, and starts the stack container, then runs Step 4 hardware verification.

</div>

::: warning Do not power off during installation
While the installer is installing host dependencies and writing container images, **do not power off or reboot the onboard computer, disconnect the network cable, or close the browser tab**. Wait until Step 4 reports that deployment and hardware checks have passed.
:::

Once finished, click the button at the bottom of the wizard or open `http://<robot-ip>:18090` in your browser (the top bar displays `v0.3.0`). Services are configured to start automatically after reboot.

## Visual Robot & Odin1 Tuning

Robot dimensions, drivetrain kinematics, and Odin1 bracket position/pitch differ across platforms. Configure your robot geometry before the first autonomous run:

1. **Open the tuner**: In the Web Console, open **More → Robot tuner** or click **Visual tuner** in Start options (direct URL: `http://<robot-ip>:18090/robot-tuner`).
2. **Set chassis output and lateral motion**:
   - **Output**: Choose `Generic /cmd_vel` or `SW01`.
   - **Lateral**: Choose **Holonomic** for quadrupeds/mecanum platforms, or **Diff-drive** for non-holonomic wheeled bases (automatically locks `max_vy = 0`).
3. **Enter body dimensions (meters)**: Measure **Length**, **Width**, and **Body Z** (body center height above ground). The synchronized Top and Side blueprints immediately update the body silhouette, red dual-cylinder collision zone, and cyan self-clear box.
4. **Calibrate Odin1 mount pose and pitch**:
   - **Drag the orange `Odin1` marker directly** on either view, or enter exact `Fwd X (fwd+)`, `Lat Y (left+)`, `Vert Z (up+)`, and `Pitch (down+)` relative to the body center.
   - This single profile is the **single source of truth** that drives both static TF (`odin1_base_link → base_link`) and `body_pose_adapter` pose compensation consistently.
5. **Select speed & safety margin and save**: Pick **Speed** (Slow / Standard / Fast) and **Margin** (Tight 2cm / Std 5cm / Wide 10cm). Expand **▸ Advanced** and enable manual override only when you need fine-grained control over collision radius, self-clear bounds, `cmd_vel` topic, or `ROS_DOMAIN_ID`. Resolve any red safety alerts (such as a self-clear box intersecting the floor or collision radius narrower than half the body width) before saving.
6. **Apply and reuse across robots**:
   - Click **Save** to persist `/opt/odin/data/config/robot_profile.yaml` for the next navigation start, or **Save & Restart Nav** to apply immediately.
   - Use **Export** and **Import** in the top bar to copy a validated YAML profile across identical robots.

## Upload Maps and Start 3D Navigation

ONS2 supports both **Map-based 3D Navigation** and **Mapless 3D SLAM Navigation**:

### Option 1: Map-based 3D Navigation (Recommended for Fixed Patrol Sites)

1. Open the **Inspection** tab in the Web Console and upload your site point-cloud file (`.pcd`).
2. The onboard builder automatically generates and activates all required artifacts without CLI steps:
   - 3D SE(2) traversable topology graph (`topo_graphs/<site>.npz` for `topo_global`);
   - 2D raster map and geometric MHM semantic map;
   - Browser-ready 3D colored point-cloud cache (`.pcloud`).
3. Upload the matching Odin1 relocalization map (`.bin`) in the same panel (exported from Odin1 SLAM; `.bin` cannot be generated from `.pcd`).
4. For multi-floor or cluttered ceilings, open **More → Tools** and run the built-in `map_generator` tool to interactively tune `z_low` / `z_high` slice bounds and resolution.
5. Select the site and start navigation. Once relocalization succeeds, add waypoints on the map and run autonomous patrol.

### Option 2: Mapless 3D Navigation (SLAM)

- No `.pcd` or `.bin` files required: select **3D Mapless Navigation (SLAM)** in the site picker or Start options and start navigation.
- The stack uses the startup pose as origin and performs live 3D terrain mapping and obstacle avoidance—ideal for quick demos or unfamiliar sites.

## Future Updates and Rollback (OTA)

When a new ONS2 image release (e.g. `0.3.x`) is available, **no source pull or manual rebuild is needed**. All maps, waypoints, routes, and `robot_profile.yaml` live under `/opt/odin/data` and survive upgrades. Always stop active navigation on `:18090` before applying an update (the agent blocks switching while navigation is running):

1. **Online signed OTA upgrade (onboard computer has network access)**:
   - Open `http://<robot-ip>:18099` for the maintenance and OTA console;
   - Click **Check for updates** to inspect version and changelog (you may pre-download the image in the background while navigation is still running);
   - Stop navigation and click **Apply upgrade**. `odin-agent` verifies the Ed25519 manifest signature, backs up `/opt/odin/data/config/`, switches the container image, and waits for `:18090` / `:18091` health checks.
2. **Offline browser OTA upgrade (air-gapped / LAN only)**:
   - Open `http://<robot-ip>:18099`, select the new `.tar.zst` archive, and paste its SHA256 digest;
   - `odin-agent` verifies SHA256 before running `docker load` and switching containers.
3. **In-place upgrade via the graphical installer**:
   - Re-run the five-platform installer and point it to the new offline archive or online manifest; existing Docker setup and `/opt/odin/data` are preserved.
4. **Automatic and manual rollback**:
   - If the new container fails health checks, `odin-agent` automatically restores the backed-up config and rolls back to `previous_image`;
   - You can also trigger **Rollback to previous version** manually on `:18099` at any time.

## Troubleshooting

- **Cannot reach `:18090` or `:18099`**: Confirm both devices are on the same subnet and reachable via ping; verify `18090`, `18091`, and `18099` are allowed in `ufw` or `firewalld`.
- **Odin1 detected at USB 2.0 speed**: Switch to a 5 Gbps cable and plug directly into a blue USB 3.0 port on the onboard computer, then re-plug.
- **Generic chassis does not move after navigation starts**: Confirm your chassis driver shares the same `ROS_DOMAIN_ID` (default `98`) and subscribes to the configured velocity topic (default `/cmd_vel`, `geometry_msgs/msg/Twist`). For differential-drive robots, confirm **Diff-drive** is selected in Robot Tuner.
- **Full Web Console walkthrough**: Continue to the [ONS2 Web Console Guide](./ons2-web-console.md).

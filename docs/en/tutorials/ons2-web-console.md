---
title: ONS2 Web Console Guide
---

# ONS2 Web Console Guide

After deployment, the onboard computer serves the ONS2 Web Console on port `:18090`. From any laptop, tablet, or phone browser you can manage maps, define patrol routes, issue natural-language commands, teleoperate the robot, tune geometry parameters, and inspect live diagnostics.

## Access and Interface Overview

- **URL**: Open `http://<robot-ip>:18090` in your browser (append `?token=<token>` if an access token is configured).
- **Top status bar**:
  - **Version badge**: Displays the running navigation stack version (e.g. `v0.3.0`);
  - **System status popover**: Shows active mode, ROS 2 connectivity, relocalization status, and node health;
  - **Alarms and E-Stop**: The red E-Stop button immediately locks velocity output and interrupts active missions; verify area safety before clearing;
  - **Fullscreen and language**: Toggle fullscreen mode or switch between Chinese and English under the More tab.
- **Main viewport and side panel**: The left canvas renders the map / 3D point cloud, live robot pose, global topology path, and 3D local trajectory; the right panel organizes workflows into four main tabs: **Inspection**, **Command**, **Teleop**, and **More**.

## Inspection Tab: Sites, Maps, Waypoints, and Patrol

The Inspection tab is the primary workspace for day-to-day autonomous operations:

1. **Select or create a site**:
   - The site selector lists uploaded physical sites plus the built-in **3D Mapless Navigation (SLAM)** entry;
   - Uploading a `.pcd` file automatically builds the 3D topology graph, 2D map, geometric MHM semantic map, and browser 3D point-cloud cache, then activates the site;
   - Upload the corresponding Odin1 `.bin` relocalization map to enable map-based localization.
2. **Start and stop navigation**: Choose a site and click Start Navigation to track startup stages (Odin driver ready → relocalization → navigation nodes). Stop navigation before switching sites or running OTA updates.
3. **Waypoint management**:
   - **Click on map**: Pick target coordinates directly on the map/3D view and set a name, alias, or notes;
   - **Save current pose**: Teleoperate the robot to the target spot and click **+ Current pose** to capture exact position and heading;
   - **Visual inspection points (optional)**: Enable VLM photo inspection on arrival and enter the check prompt.
4. **Route assembly and execution**:
   - Select waypoints in order to create a patrol route, with optional **Auto loop patrol**;
   - While running, use **Pause / Resume / Skip waypoint / E-Stop** and monitor current waypoint index, remaining distance, and progress.

## Command Tab: Natural Language and Voice

When **Start Odin Brain (`:18091`)** is enabled, you can control the robot using natural language in the **Command** tab:

- **Text commands**: Type instructions referencing saved places (for example, inspecting specific rooms in sequence); Odin Brain resolves places and dispatches patrol missions automatically;
- **Voice agent and wake word**: Enable the onboard microphone voice agent for hands-free commands, with live mic level, transcripts, and reply history;
- **Announcements and intercom**: Expand announcements to broadcast preset safety messages or custom speech and adjust speaker volume.

::: tip Tip
If the console reports that Brain is offline, open **More → Start options**, confirm **Start Odin Brain** is checked, and restart navigation. AI / VLM endpoints can be configured under **More → Settings**.
:::

## Teleop Tab: Manual Control and Live View

Use Teleop for initial bring-up, recording pose waypoints, or manual intervention:

- **Directional control**: Drive forward, backward, laterally (for holonomic bases), and rotate using on-screen controls or keyboard shortcuts;
- **Speed limits**: Lower max linear and angular velocity caps during first-time testing on a new chassis;
- **Camera and 3D overlay**: Enable the on-demand camera stream (with undistortion) and overlay live 3D point clouds, obstacle voxels, and B-Spline local trajectories on the main canvas.

## More Menu: Tuner, Tools, Recording, and Diagnostics

Open the **More** tab to access advanced configuration and maintenance tools:

- **Robot tuner (`/robot-tuner`)**: Synchronized Top/Side visual workbench to configure chassis type (`SW01` / generic `/cmd_vel`), lateral motion capability, body dimensions, drag-to-place Odin1 mount & pitch, speed/safety tiers, YAML import/export, and one-click save & restart.
- **Tools**: Manage built-in and uploaded `.tool.zip` extensions. The built-in **`map_generator`** tool lets you interactively adjust Z-slice bounds (`z_low` / `z_high`) and grid resolution for an existing `.pcd` site and rebuild maps without re-uploading.
- **Recording**: Start and stop ROS 2 bag recordings using topic presets or custom topic selections for offline debugging.
- **Logs**: Filter and inspect live onboard node logs directly in the browser without SSH.
- **Diagnostics**: Check sensor links, localization quality, TF drift monitor, stall alarms, and per-node health.
- **Start options**: Override topology graph path, frame (`map`/`odom`), skip-reloc option, explicit `.bin` file, Brain toggle, plus a quick **Visual tuner** button.
- **Settings**: Configure AI / VLM provider settings, voice wake behavior, and switch console language (Chinese / English).

## Field Safety Guidelines

- **First test on a new robot or mount**: Verify body dimensions, Odin1 mount pose/pitch, and safety margin in **More → Robot tuner**, start on the **Slow** speed tier, and keep a hardware remote controller ready for immediate takeover.
- **E-Stop and recovery**: Trigger E-Stop immediately if the robot approaches an unexpected obstacle; confirm the area is clear before releasing E-Stop.
- **Stop navigation before upgrades or geometry changes**: Stop navigation before applying OTA updates on `:18099`, and use **Save & Restart Nav** after updating robot geometry so new static TF and collision bounds take effect cleanly.

## Related Pages

- [ONS2 Deployment & Setup Guide](./ons2-deploy-guide.md)
- [ONS2 One-Click Installer](../downloads/odin-installer.md)
- [Odin-Nav-Stack2 (ONS2) algorithm entry](../entries/odin-nav-stack2.md)

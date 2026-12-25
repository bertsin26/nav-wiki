---
title: ONS2 Web Console Guide
---

# ONS2 Web Console Guide

After deployment, the onboard computer serves the ONS2 Web Console on port `:18090`. Open it from any laptop, tablet, or phone browser to manage maps, run autonomous patrol routes, issue natural-language commands, teleoperate the robot, tune geometry parameters, and inspect live diagnostics.

## Access and Interface Overview

Open `http://<robot-ip>:18090` in your browser (append `?token=<token>` if an access token is enabled). The layout consists of the **top status bar**, the **left 3D viewport + bottom Dock**, and the **right four-tab workspace**:

<Figure
  :n="1"
  src="/images/ons2/console-inspection-en.webp"
  alt="ONS2 Web Console dark mode overview"
  caption="ONS2 Web Console overview (v0.3.0): top bar with version badge, status pill, global Light/Dark toggle, and E-Stop; fullscreen 3D point-cloud and trajectory viewport on the left; Patrol / Teleop / Commands / More workspace on the right."
/>

- **Top status bar**:
  - **Version badge**: Displays the running navigation stack version (e.g., `v0.3.0`);
  - **System status pill**: Shows live operational state (`Inspecting`, `Robot ready`, etc.); click to inspect ROS 2 connectivity, localization quality, and core node health;
  - **Global Light / Dark toggle**: Switches the entire console—including the embedded Robot Tuner—between dark and light themes for indoor dim rooms or bright outdoor field light;
  - **Alarm audio / Fullscreen / Emergency Stop**: The red **Emergency stop** button immediately locks velocity output and interrupts active missions; verify area safety before releasing.
- **3D viewport and bottom Dock**: Orbit, zoom, and pan across the 3D color point cloud, live robot pose, global topology path, and local B-Spline trajectory, with quick Dock buttons for **Follow / Top view / Go to / Layers / Panel**.

## Inspection Tab: Sites, Maps, Waypoints, and Patrol

The **Patrol** tab is the main workspace for day-to-day autonomous operations:

<div class="steps">

1. **Select a site or upload maps**: Choose an existing physical site or the built-in **3D Mapless Navigation (SLAM)** entry. Uploading a `.pcd` file automatically builds the 3D topology graph, 2D grid, MHM overlay, and browser 3D point-cloud cache; upload the matching `.bin` file to enable global relocalization.
2. **Start and stop navigation**: Pick a site and click Start Navigation to follow startup stages in real time. Always stop navigation before switching sites or running OTA updates on `:18099`.
3. **Manage waypoints (with optional VLM checks)**:
   - **Click on canvas**: Pick coordinates directly in the 3D view and add a name and notes;
   - **Save current pose**: Drive the robot to the target spot via Teleop and click **+ Current pose** to record exact position and heading;
   - **Visual inspection points (optional)**: Enable VLM photo capture on arrival with a custom check prompt (such as verifying panel indicator LEDs).
4. **Assemble and run patrol routes**: Order waypoints into a route and optionally enable **Loop after finishing**. During execution, use **Pause / Resume / Skip / Stop inspection** while tracking live waypoint progress at the bottom.

</div>

## Command Tab: Natural Language and Voice

When **Start Odin Brain (`:18091`)** is enabled, use the **Commands** tab for natural-language mission planning and voice interaction:

<Figure
  :n="2"
  src="/images/ons2/console-command-en.webp"
  alt="ONS2 Web Console Commands tab with natural-language dialog and voice panel"
  caption="Commands tab: natural-language task chat history with Odin Brain on top, paired with expandable preset safety broadcasts, microphone intercom, and onboard wake-word monitoring below."
/>

- **Text instructions**: Type natural-language goals referencing saved places (for example, inspecting multiple rooms in sequence with a VLM photo check); Odin Brain resolves places and dispatches patrol missions automatically;
- **Voice agent and wake word**: Enable the onboard microphone listener for hands-free commands with live noise floor, audio level bar, transcripts, and robot replies;
- **Announcements and intercom**: Expand the bottom panel to play preset safety announcements, synthesize custom speech, or adjust speaker gain.

::: tip Tip
If the console indicates that Brain is offline, open **More → Start options**, confirm **Start Odin Brain** is enabled, and restart navigation. AI / VLM endpoints and keys can be configured under **More → Settings**.
:::

## Teleop Tab: Manual Control and Live View

Use **Teleop** for initial bring-up, recording exact waypoint poses, or immediate manual takeover:

<Figure
  :n="3"
  src="/images/ons2/console-teleop-en.webp"
  alt="ONS2 Web Console Teleop tab with directional pad and velocity caps"
  caption="Teleop tab: manual takeover switch, directional and yaw pad (with WASD / QE keyboard shortcuts), on-demand undistorted camera toggle, and expandable velocity limit sliders."
/>

- **Directional and keyboard control**: Toggle manual takeover to drive forward, backward, laterally (on holonomic bases), and rotate using on-screen buttons or `W/A/S/D` + `Q/E` keys;
- **Velocity limits**: Expand the speed section to lower maximum linear and angular caps—start conservative when bringing up a new chassis;
- **Camera and 3D overlay**: Enable the undistorted camera feed alongside the 3D point cloud, obstacle voxels, and local trajectory to visually verify obstacle avoidance.

## More Menu: Tuner, Tools, Recording, and Diagnostics

Open the **More** tab to access all advanced configuration and maintenance utilities. The screenshot below also demonstrates the **global Light Theme** toggled from the top bar:

<Figure
  :n="4"
  src="/images/ons2/console-more-light-en.webp"
  alt="ONS2 Web Console in Light Theme showing the More menu"
  caption="More tab in Light Theme: high contrast for bright outdoor lighting, providing direct access to Tools, Recording, Logs, Diagnostics, Start options, Robot tuner, Settings, volume, and language switch."
/>

| Menu Item | Purpose |
| --- | --- |
| **Robot tuner** | Opens the embedded dual-view workbench (`/robot-tuner`) to configure chassis interface, lateral capability, dimensions, draggable Odin1 pose/pitch, and speed/margin tiers |
| **Tools** | Manages built-in and `.tool.zip` extensions; the built-in `map_generator` lets you adjust Z-slice bounds and resolution for uploaded `.pcd` maps interactively |
| **Recording** | Starts and stops ROS 2 bag recordings from topic presets or custom selections for offline debugging |
| **Logs** | Streams and filters live onboard node logs directly in the browser without SSH |
| **Diagnostics** | Central view of sensor links, relocalization health, TF drift monitor, stall alarms, and per-node status |
| **Start options** | Overrides topology graph path, frame (`map`/`odom`), skip-reloc option, explicit `.bin` file, Brain toggle, and quick link to Visual tuner |
| **Settings** | Configures AI / VLM provider settings, voice wake options, and switches UI language between Chinese and English |

Clicking **Robot tuner** opens the visual tuning workbench in a wide modal that **automatically inherits the console's language and light/dark theme**, with a high-contrast red `× Close` button in the upper right (`Esc` also closes):

<Figure
  :n="5"
  src="/images/ons2/robot-tuner-en.webp"
  alt="Embedded Robot Tuner modal inside ONS2 Web Console"
  caption="Embedded Robot Tuner modal: automatically tracks console language and theme, supports direct drag calibration of Odin1 position and pitch, and applies changes via Save or Save & Restart Nav."
/>

## Field Safety Guidelines

::: warning On-site safety checklist
- **First test on a new chassis or sensor mount**: Verify dimensions, Odin1 offsets/pitch, and safety margins in **More → Robot tuner**, begin in the **Slow** speed tier, and keep a hardware RC transmitter ready for takeover.
- **Trigger E-Stop immediately on unexpected proximity**: Press the red **Emergency stop** button in the top bar or switch to RC takeover; verify the area is clear before releasing E-Stop.
- **Stop navigation before upgrades or geometry changes**: Always stop navigation before applying OTA updates on `:18099`, and use **Save & Restart Nav** after modifying geometry so updated static TF and collision bounds take effect cleanly.
:::

## Related Pages

- [ONS2 Deployment & Setup Guide](./ons2-deploy-guide.md)
- [ONS2 One-Click Installer](../downloads/odin-installer.md)
- [Odin-Nav-Stack2 (ONS2) technical entry](../entries/odin-nav-stack2.md)

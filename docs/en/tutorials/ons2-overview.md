---
title: ONS2 Quick Overview
description: 3-minute overview of what ONS2 (v0.3.0) can do, supported sensors/boards/chassis, hardware checklist, and the step-by-step onboarding roadmap.
---

# ONS2 Quick Overview

> **Odin-Nav-Stack2 (ONS2)** is a ready-to-run autonomous 3D navigation brain built for wheeled or quadruped robots carrying **Odin1 / Odin1 Lite** — **zero ROS 2 source compilation**, with browser-based installation, tuning, 3D patrol, voice commands, remote teleop, and signed OTA updates (current product release **v0.3.0**). Stay tuned to ManifoldTech release announcements and keep updated to the latest version for more features and support.

<Figure src="/images/ons2/console-inspection-en.webp" alt="ONS2 Console 3D point cloud and live autonomous patrol view" caption="Operate directly from any browser: live 3D point-cloud localization, waypoint loop patrol, obstacle avoidance, and one-click E-Stop." :priority="true" />

## What ONS2 Can Do

Once mounted on a robot, ONS2 provides 7 out-of-the-box capabilities without writing navigation code:

<FeatureDeck
  :items="[
    { num: '01', tag: 'Localization', title: '3D Mapping & Relocalization', summary: 'Localizes accurately in a pre-built 3D point-cloud map, or runs map-free 3D navigation.', useCase: 'Long-term indoor/campus patrol or quick on-site trials' },
    { num: '02', tag: 'Patrol', title: 'Multi-Point Loop Patrol', summary: 'Click waypoints directly on the 3D point cloud in the browser for continuous loop patrol.', useCase: 'Scheduled server-room inspection, corridor loops, multi-stop tasks' },
    { num: '03', tag: 'Avoidance', title: 'Real-Time Obstacle Avoidance', summary: 'Automatically detours around pedestrians, boxes, and narrow doors with short-term blind-spot memory.', useCase: 'Busy office walkways and tight passages' },
    { num: '04', tag: 'Voice', title: 'Natural Language & Voice Commands', summary: 'Type or speak a target location in the console to plan and execute a 3D route.', useCase: 'Live demos and low-friction operator control' },
    { num: '05', tag: 'Skills', title: 'Plugin Skill Marketplace', summary: 'Modular skill ecosystem featuring VLM visual inspection, conversational chat, and license-plate detection — mix, match, and orchestrate on demand.', useCase: 'Anomaly inspection, interactive Q&A, campus vehicle checks, and custom workflows' },
    { num: '06', tag: 'Teleop', title: 'Browser Monitoring & Teleop', summary: 'Open :18090 from a laptop/tablet for 3D view, camera feed, virtual joystick takeover, and E-Stop.', useCase: 'Field commissioning, narrow-door nudging, remote supervision' },
    { num: '07', tag: 'OTA', title: 'LAN One-Click OTA Updates', summary: 'Signed online/offline upgrades and one-click rollback via :18099 while keeping maps and profiles.', useCase: 'Safe fleet upgrades without re-flashing boards' }
  ]"
  :page-size="3"
/>

## Supported Sensors, Boards & Chassis

| Layer | Supported hardware | Key integration notes |
| --- | --- | --- |
| **Sensor** | **Odin1** (USB 3.0)<br>**Odin1 Lite** (Gigabit Ethernet) | Both require **DC 12V / 2A** power. Plug Odin1 into a motherboard blue USB 3.0 port (5000 Mbps); connect Odin1 Lite via the 3-way aviation Ethernet cable (leave the 2-pin time-sync DuPont cable unconnected by default). |
| **Onboard Computer** | **RK3576 / RK3588 Boards**<br>**Jetson Orin NX Carrier**<br>**x86 NUC Mini PC** | **Odin1**: `Ubuntu 24.04`, at least **2 GB RAM**, and at least **15 GB** free storage.<br>**Odin1 Lite**: `Ubuntu 24.04`, **4 GB RAM or more**, and at least **15 GB** free storage; Lite runs relocalization on the onboard computer, so larger maps require more memory. |
| **Robot Chassis** | **Unitree series (Go2, AS2, AS2W)**, **Xuanji series (SW01)**, **AgileX series (Scout Mini)**, **Dobot Lubot Mini**<br>**Generic `/cmd_vel` custom bases** (wheeled / tracked / quadruped) | Switch chassis and strafe limits directly in `/robot-tuner`; see the [New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation) for custom bases. **Need another robot model? Let us know via [GitHub Issues](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/issues).** |

## Before You Start: Hardware Checklist

Verify you have these items ready before starting installation:

- **Onboard compute**: 1 onboard computer with Ubuntu 24.04 installed (or ready to flash) + its regulated DC power supply.
- **Sensor & cables**: 1 Odin1 (locking USB 3.0 data cable + aviation-to-DC 12V / 2A power cable) or Odin1 Lite (3-way aviation cable + DC 12V / 2A power cable).
- **Chassis & LAN**: Your robot chassis + a shared local network (router or direct Ethernet) with SSH port `22` reachable on the onboard computer.
- **Operator PC**: Any Windows / macOS / Linux computer to run the one-click installer and access the browser console.

## Reading Roadmap

### Beginner Quick Start

New to ONS2? Follow these 3 steps first:

1. **[Installer & Image Downloads](/en/downloads/odin-installer)** → Download the installer wizard for your operator computer; if the onboard computer is offline, also download the offline navigation package.
2. **[Quick Install & Start](/en/tutorials/ons2-quick-start)** → Launch the wizard and follow the one-click graphical install video.
3. **[Navigation Usage Guide](/en/tutorials/ons2-web-console)** → Open the `:18090` Web Console and learn patrol waypoints, voice commands, teleop takeover, and Emergency Stop.

### Advanced Deployment & Custom Adaptation

For wiring, preflight checks, offline details, troubleshooting, or custom chassis integration, use these references as needed:

- **[Detailed Installation Guide](/en/tutorials/ons2-deploy-guide)**: wiring, preflight checks, offline installation, visual tuning, mapped navigation, OTA, and troubleshooting.
- **[Board OS Flashing Guide](/en/tutorials/board-system-flashing)**: use this first when the onboard computer does not yet have Ubuntu 24.04.
- **[New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation)**: integrate third-party or custom bases through `/cmd_vel`.
- **[Map Capture & Export Guide](/en/tutorials/ons2-map-guide)**: capture and export `.pcd` + `.bin` maps for fixed-site Mapped 3D Patrol.

::: tip First-run safety check
When testing a newly integrated chassis for the first time, lift the wheels off the ground (or test in an open flat area at low speed) to verify forward/backward/turn directions in Teleop, and confirm the top-right red **Emergency Stop** button stops the robot immediately before starting autonomous patrol.
:::

## Recommended Use Cases & Notes

Knowing the operating conditions up front helps set clear expectations on site:

- **Best suited for**: Indoor offices, corridors, factories, warehouses, exhibition halls, and outdoor campuses with normal visual/geometric structure.
- **Mapless vs. Mapped Patrol**: Fresh installs default to **Mapless 3D Mode** for immediate obstacle-avoidance checks; once you upload a map, switch to **Mapped 3D Patrol** for repeatable multi-waypoint routes on fixed sites.
- **Notes & Precautions**:
  - Featureless long white corridors, floor-to-ceiling glass walls, and mirror surfaces degrade point clouds and relocalization accuracy;
  - Extreme direct glare, heavy rain, dense smoke, or heavy dust can degrade sensor perception and navigation performance;
  - Major physical layout changes on a site require re-scanning and updating the map.

## No Robot Hardware Yet? Try It in Simulation

If you do not have physical hardware on hand yet, launch **[MT-Real2Sim-Tutorial](/en/entries/mt-real2sim-tutorial)** (our Isaac Sim 6.2 + 3DGS photorealistic simulator) on a GPU workstation via its one-click Web Console to experience the full ONS2 navigation workflow in reconstructed 3D scenes.

> Looking for low-level algorithm modules, source architecture, and v0.2 engineering notes? See the algorithm entry: [Odin-Nav-Stack2 (v0.2)](/en/entries/odin-nav-stack2).

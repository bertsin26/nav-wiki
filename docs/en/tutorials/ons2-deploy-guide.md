---
title: Detailed Installation Guide
description: Deploy ONS2 v0.3.0 in 4 steps — one-click install, visual tuning, 3D mapping, and signed OTA updates.
---

# Detailed Installation Guide

> Zero ROS 2 compilation. Follow 4 steps (**Install → Tune → Map & Navigate → OTA**) on ONS2 `v0.3.0`.

> If the onboard computer has no system yet, follow the [Board OS Flashing Guide](/en/tutorials/board-system-flashing) to bring it to Ubuntu 24.04 first, then return to this page.

## Overview

<DeployFlow />

## Step 1: Prerequisites

| Check | Requirement | Note |
| --- | --- | --- |
| Onboard PC | **Odin1**: `Ubuntu 24.04` · at least **2 GB RAM** · at least **15 GB storage**<br>**Odin1 Lite**: `Ubuntu 24.04` · **4 GB RAM or more** · at least **15 GB storage** | Odin1 Lite runs relocalization on the onboard computer, so memory use grows with relocalization map size; supports any `arm64` (aarch64) or `amd64` (x86_64) Linux onboard computer |
| Sensor Link & Power | Odin1: blue `USB 3.0` (`5000 Mbps`) · Odin1 Lite: Gigabit LAN | Both sensors require `DC 12V / 2A`; leave O1L DuPont sync unconnected |
| Chassis | Officially supported: Unitree series (Go2, AS2, AS2W), Xuanji series (SW01), AgileX series (Scout Mini), Dobot Lubot Mini; plus generic `/cmd_vel` custom bases | For other bases, follow the [New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation) |
| Network & Ports | Same LAN + SSH `22` | Console `:18090` · OTA `:18099` |

::: warning Odin1 Lite loop closure and relocalization depend on the host architecture
Loop closure and relocalization for **Odin1 Lite (O1L)** run on the host (onboard computer), so compatibility depends on the onboard-computer architecture. Currently supported are **Odin NX**, **Orin AGX**, **Jetson Thor**, **Rockchip RK3588**, and **some x86 processors**. The O1 Lite relocalization algorithm download script will be updated at the fixed cloud version management link: [Download O1 Lite algorithm script](https://version.manifoldtech.cn/download/odinalgodownloadscript?lang=en).
:::

### Odin1 Lite Firmware Upgrade & Quick Health Check

After plugging O1L into the onboard computer, open the Dashboard in your browser at `http://<device IP>:8080` (default `192.168.1.251`) to verify and upgrade the firmware, and quickly confirm that point-cloud and odometry outputs are working.
### Hardware Wiring (Odin1 / Odin1 Lite)

Pick your sensor section below and switch tabs for your onboard computer (both Odin1 and Odin1 Lite require **DC 12V / 2A** power):

#### Connecting Odin1 (USB 3.0 Data + DC 12V / 2A Power)

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 Board — Odin1 Wiring',
      summary: 'Plug the USB 3.0 data cable into any of the 3 top USB 3.0 ports, and power Odin1 via the DC 12V / 2A aviation power cable.',
      image: '/images/ons2/wiring/odin1-rk3576-en.svg',
      alt: 'RK3576 board Odin1 wiring diagram'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 Board — Odin1 Wiring',
      summary: 'Always use the lower USB 3.0 slot of the right dual-stacked USB-A port (never the upper USB 2.0), and power Odin1 via DC 12V / 2A.',
      image: '/images/ons2/wiring/odin1-rk3588-en.svg',
      alt: 'RK3588 board Odin1 wiring diagram'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX Carrier — Odin1 Wiring',
      summary: 'Connect Odin1 to the left Type-C port via a 5Gbps USB 3.0 hub, power the carrier via the right XT30 port, and power Odin1 via DC 12V / 2A.',
      image: '/images/ons2/wiring/odin1-orin-nx-en.svg',
      alt: 'Jetson Orin NX carrier Odin1 wiring diagram'
    },
    {
      tag: 'NUC',
      title: 'NUC Mini PC — Odin1 Wiring',
      summary: 'Connect Odin1 directly to a rear USB 3.0 port (front panel adds 3×USB + Type-C), and power Odin1 via DC 12V / 2A.',
      image: '/images/ons2/wiring/odin1-nuc-en.svg',
      alt: 'NUC mini PC Odin1 wiring diagram'
    }
  ]"
/>

#### Connecting Odin1 Lite (Ethernet Data + DC 12V / 2A Power)

<StepCarousel
  :steps="[
    {
      tag: 'RK3576',
      title: 'RK3576 Board — Odin1 Lite Wiring',
      summary: 'Plug the Ethernet branch of the 3-way aviation cable into ETH1, supply DC 12V / 2A to the power branch, and leave the 2-pin time-sync DuPont cable unconnected by default.',
      image: '/images/ons2/wiring/odin1lite-rk3576-en.svg?v=2',
      alt: 'RK3576 board Odin1 Lite wiring diagram'
    },
    {
      tag: 'RK3588',
      title: 'RK3588 Board — Odin1 Lite Wiring',
      summary: 'Plug the Ethernet branch of the 3-way aviation cable into ETH2, supply DC 12V / 2A to the power branch, and leave the time-sync DuPont cable unconnected by default.',
      image: '/images/ons2/wiring/odin1lite-rk3588-en.svg?v=2',
      alt: 'RK3588 board Odin1 Lite wiring diagram'
    },
    {
      tag: 'Orin NX',
      title: 'Jetson Orin NX Carrier — Odin1 Lite Wiring',
      summary: 'Connect the Ethernet branch of the 3-way aviation cable to the lower-right Ethernet cable, supply DC 12V / 2A to the power branch, and leave the time-sync DuPont cable unconnected.',
      image: '/images/ons2/wiring/odin1lite-orin-nx-en.svg?v=2',
      alt: 'Jetson Orin NX carrier Odin1 Lite wiring diagram'
    },
    {
      tag: 'NUC',
      title: 'NUC Mini PC — Odin1 Lite Wiring',
      summary: 'Plug the Ethernet branch of the 3-way aviation cable directly into the rear LAN port, supply DC 12V / 2A to the power branch, and leave the time-sync DuPont cable unconnected.',
      image: '/images/ons2/wiring/odin1lite-nuc-en.svg?v=2',
      alt: 'NUC mini PC Odin1 Lite wiring diagram'
    }
  ]"
/>

::: tip Odin1 Lite Ethernet Network Setup
- **Via router / switch (DHCP available)**: Connect both the onboard computer and Odin1 Lite to the same LAN and leave `device_ip` blank so the driver auto-discovers the sensor via broadcast.
- **Direct Ethernet to the onboard computer (no router)**: Assign a static IP on the same subnet to that NIC (or run a local DHCP server such as `udhcpd` on that interface to lease an IP to the sensor), then verify reachability with `ping <sensor-ip>` before launching the driver.
- **Multi-robot isolation**: When multiple ROS 2 robots share a LAN, keep Odin1 Lite on a dedicated Ethernet interface and set a unique `ROS_DOMAIN_ID` per robot.
:::

## Step 2: One-Click Graphical Setup

Download the single-file wizard from [Installer & Image Downloads](/en/downloads/odin-installer) (or directly via the [Manifold Tech Download Center](https://version.manifoldtech.cn/download/od?lang=en)), launch it as shown below, and follow the browser flow:

### Launching the Installer

- **Windows**: Double-click the downloaded `.exe` and your browser will open the wizard automatically (if SmartScreen appears, click **More info → Run anyway**).
- **macOS / Linux**: Open a terminal in the download folder, make the binary executable, and run it:

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

<WikiVideo
  src="/videos/ons2/ons2-installer-walkthrough-en.mp4"
  poster="/videos/ons2/ons2-installer-walkthrough-en-poster.webp"
  title="Step 2 walkthrough: one-click graphical install"
  caption="Discover the device on LAN, run preflight checks, complete the 6-stage install, and verify hardware acceptance."
  duration="1:13"
/>

<StepCarousel
  :steps="[
    {
      tag: 'Preflight',
      title: 'Connect via SSH & Confirm ARM64 / x64',
      summary: 'Scan LAN, review green preflight checks and the blue architecture banner.',
      image: '/images/ons2/installer-connect.webp',
      alt: 'Installer preflight screen'
    },
    {
      tag: 'Install Source & Chassis (Offline Image Supported)',
      title: 'Pull Online or Stream an Offline Image',
      summary: 'If the onboard computer has no internet access, choose offline install and drop in the downloaded .tar.zst image.',
      image: '/images/ons2/installer-offline-source.webp',
      alt: 'Offline image option in Install Source and Chassis'
    },
    {
      tag: 'Install Progress',
      title: '6-Stage Install with Power-Loss Guard',
      summary: 'Keep power and Ethernet connected until verification confirms :18090 and :18099 PASS.',
      image: '/images/ons2/installer-progress.webp',
      alt: 'Installer progress screen'
    }
  ]"
/>

::: tip Onboard computer offline?
First download the matching `.tar.zst` offline image onto your operator PC from the [Installer & Image Downloads](/en/downloads/odin-installer) page, then choose offline installation in the wizard.
:::

::: warning Do Not Power Off During Installation
Step 3 displays a persistent power-off warning while container layers are written. Keep power and network stable until Step 4 completes.
:::

## Step 3: Visual Tuning

Open `http://<robot-ip>:18090/robot-tuner` (or **More → Robot Tuner**). Every robot is configured directly with **Odin1 mount pose as the single source of truth**.

<WikiVideo
  src="/videos/ons2/ons2-robot-tuner-walkthrough-en.mp4"
  poster="/videos/ons2/ons2-robot-tuner-walkthrough-en-poster.webp"
  title="Step 3 walkthrough: visual robot tuning"
  caption="Switch chassis and motion constraints, adjust body dimensions and Odin1 mount pose, then save and restart navigation."
  duration="1:35"
/>

<HotspotImage
  src="/images/ons2/robot-tuner-en.webp"
  alt="ONS2 Visual Robot Tuner"
  caption="Top/side canvases stay synced with the right-hand parameter panel."
  :hotspots="[
    { id: 1, x: 37, y: 27, title: 'Top View + Drag Odin1', body: 'Blue hull, red collision envelope, teal self-clear box — drag the orange sensor directly.' },
    { id: 2, x: 37, y: 71, title: 'Side View + Pitch Ray', body: 'Verify clearance and downward pitch (+ = tilted down) so self-clear clears the floor.' },
    { id: 3, x: 84, y: 18, title: 'Chassis & Strafe', body: 'Pick SW01 or /cmd_vel; disabling strafe locks max_vy = 0 automatically.' },
    { id: 4, x: 84, y: 58, title: 'Size & Mount Offsets', body: 'Enter tape-measured body dimensions and Odin1 offset from robot center.' },
    { id: 5, x: 91, y: 95, title: 'Save & Restart', body: 'Persists robot_profile.yaml under /opt/odin/data/config across OTA updates.' }
  ]"
/>

::: tip Supported and custom chassis
Officially supported: **Unitree Go2 / AS2 / AS2W, Xuanji SW01, AgileX Scout Mini, and Dobot Lubot Mini**. For any other third-party or custom base, go directly to 👉 **[New Chassis Adaptation Guide (with Python / C++ bridge templates, flow diagrams, and First-Use Check)](/en/tutorials/ons2-chassis-adaptation)**.
:::

## Step 4: Starting 3D Navigation & Uploading Maps

Return to `http://<robot-ip>:18090` — **right after installation, ONS2 defaults to Mapless 3D Mode** so you can verify navigation and obstacle avoidance immediately without building a map first. Once you capture and export a `.pcd` + `.bin` map, upload it here and switch to **Mapped 3D Patrol**:

| Mode | Best For | Action |
| --- | --- | --- |
| **Mapless 3D (Fresh Install Default)** | First-run check / unmapped sites | Keep default **Mapless 3D** → click **Start Navigation** |
| **Mapped 3D Patrol (Switch After Mapping)** | Fixed sites & repeatable patrol routes | Upload `.pcd` + `.bin` → select site → **Start Navigation** |

### How to Create Your First 3D Map (`.pcd` + `.bin`)

- **Two capture devices**: Capture raw mapping data with either a **Q9000 scanner** (recommended for large sites) or **Odin1 / Odin1 Lite** *(a web-based standalone Odin mapping mode is currently in development)*.
- **Two post-processing tools**: Projects from either device can be processed with **[MindCloudX AI (XAI)](https://mindcloudx.ai/)** (**recommended**, browser-based with no local GPU and 300 free daily credits, direct `.pcd` + `.bin` download) or **MindCloud Studio** (local offline alternative).
- **Full guide & relocalization tip**: When starting Mapped mode, park within **~1 m and ±10°** of the original scan path in a feature-rich area. See **[Map Capture & Export Guide](/en/tutorials/ons2-map-guide)** (and the [full illustrated GitHub guide](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.md)).

<Figure src="/images/ons2/console-inspection-en.webp" alt="ONS2 3D Console" caption="See the Navigation Usage Guide for full controls." />

> Next: using a custom chassis? Follow the [New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation) first; otherwise head straight to the [Navigation Usage Guide](/en/tutorials/ons2-web-console), then the [Map Capture & Export Guide](/en/tutorials/ons2-map-guide) when ready for mapped patrol.

## Step 5: OTA Updates & Rollback

Open `http://<robot-ip>:18099` for signed online OTA, offline `.tar.zst` uploads, and one-click rollback while keeping `/opt/odin/data` intact:

<WikiVideo
  src="/videos/ons2/ons2-ota-update-walkthrough-en.mp4"
  poster="/videos/ons2/ons2-ota-update-walkthrough-en-poster.webp"
  title="Step 5 walkthrough: signed OTA upgrade"
  caption="Run runtime diagnostics, check and verify the signed release, follow the job log, and switch to 0.3.1."
  duration="0:53"
/>

<Figure src="/images/ons2/ota-console.webp" alt="ONS2 Onboard OTA Console (:18099)" caption="Runtime diagnostics, Ed25519 signature verification, offline .tar.zst upload, and automatic rollback." />

## Troubleshooting Lookup

<SmartTable
  category-key="cat"
  placeholder="Search symptoms (e.g. USB, power, diff-drive, OTA)…"
  :columns="[
    { key: 'cat', label: 'Area' },
    { key: 'symptom', label: 'Symptom' },
    { key: 'fix', label: 'Fix' }
  ]"
  :rows="[
    { cat: 'Install', symptom: 'LAN scan finds no host', fix: 'Verify same subnet and SSH port 22, or type the robot IP manually.' },
    { cat: 'Install', symptom: 'Architecture mismatch', fix: 'Follow the blue banner: pick arm64 for arm64 (aarch64) hosts, amd64 for amd64 (x86_64) hosts.' },
    { cat: 'Install', symptom: 'Kernel Docker support failed (missing overlay / cgroup)', fix: 'Try sudo modprobe overlay first. If the module is missing and zcat /proc/config.gz | grep OVERLAY_FS shows is not set, the vendor kernel omitted Docker support. Do NOT run apt install linux-generic on ARM/Rockchip boards (x86 only) — flash a Docker+BPF-enabled Ubuntu 24.04 image, or rebuild boot.img from the board SDK with CONFIG_OVERLAY_FS=y, CONFIG_VETH=y, CONFIG_MEMCG=y, CONFIG_CGROUP_PIDS=y, CONFIG_IP_NF_FILTER=y, CONFIG_BPF_SYSCALL=y, CONFIG_CGROUP_BPF=y and flash only boot (./upgrade_tool di -b boot.img && ./upgrade_tool rd). If the vendor does not provide a Docker+BPF image, open https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.md and follow the AI-assisted kernel rebuild guide.' },
    { cat: 'Install', symptom: 'Starting odin-stack reports bpf_prog_query(BPF_CGROUP_DEVICE) failed', fix: 'Ubuntu 24.04 uses cgroup v2 by default, so runc needs CONFIG_BPF_SYSCALL=y and CONFIG_CGROUP_BPF=y. Run zcat /proc/config.gz | grep -E \'BPF_SYSCALL|CGROUP_BPF\' on the board; if either is missing, flash a Docker+BPF-enabled image or enable them with the board SDK and flash only boot.img; if no vendor image exists, open https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.md and let an AI assistant rebuild and verify the kernel.' },
    { cat: 'Install', symptom: 'Step 2/6 fails basic package installation (rc=100 / gnupg version conflict)', fix: 'Some factory board images use apt-mark hold to pin gnupg, curl, iptables, and other base packages. On the board, run sudo apt-mark unhold gnupg gnupg-utils gpg gpg-agent gpgsm gpgv dirmngr keyboxd curl ca-certificates iptables zstd while keeping factory GPU/NPU package holds, then rerun the installer.' },
    { cat: 'Install', symptom: 'Power lost mid-install', fix: 'Reboot and re-run the wizard; steps are idempotent.' },
    { cat: 'Hardware', symptom: 'Odin1 reports USB 2.0', fix: 'Use a native blue USB 3.0 port without hubs (target: 5000 Mbps).' },
    { cat: 'Tuning', symptom: 'Differential chassis jitters', fix: 'Disable strafe in /robot-tuner to automatically lock max_vy = 0.' },
    { cat: 'Tuning', symptom: 'Phantom floor obstacles', fix: 'Check Odin1 pitch sign (+ = tilted down) and self-clear clearance.' },
    { cat: 'OTA', symptom: 'Upgrade/rollback refused', fix: 'Stop active navigation in :18090 first, then retry on :18099.' },
    { cat: 'Hardware', symptom: 'Odin1 Lite not discovered over Ethernet', fix: 'Verify DC 12V / 2A power and NIC link LED, set a matching-subnet static IP (or local DHCP) on the direct NIC, and confirm ping succeeds.' },
    { cat: 'Nav', symptom: 'Relocalization fails in Mapped mode', fix: 'Move the robot within ~1 m / ±10° of the original mapping path in a feature-rich area and gently rotate; verify .pcd and .bin match.' },
    { cat: 'Chassis', symptom: 'Path planned but custom chassis does not move', fix: 'Confirm /cmd_vel is selected in /robot-tuner, check your base subscribes to geometry_msgs/Twist (X-forward, Y-left, Z-up), and release E-Stop.' },
    { cat: 'Console', symptom: 'Cannot reach :18090', fix: 'Run Runtime Diagnostics on :18099 or inspect docker ps.' }
  ]"
/>

---
title: ONS2 Deployment & Setup Guide
description: Deploy ONS2 v0.3.0 in 4 steps — one-click install, visual tuning, 3D mapping, and signed OTA updates.
---

# ONS2 Deployment & Setup Guide

> Zero ROS 2 compilation. Follow 4 steps (**Install → Tune → Map & Navigate → OTA**) on ONS2 `v0.3.0`.

> If the onboard computer has no system yet, follow the [Board OS Flashing Guide](/en/tutorials/board-system-flashing) to bring it to Ubuntu 24.04 first, then return to this page.

## Overview

<Figure src="/images/ons2/deploy-workflow-en.svg" alt="ONS2 4-step deployment workflow" caption="End-to-end delivery loop: install, tune, 3D navigation, and :18099 signed OTA." :priority="true" />

## Step 1: Prerequisites

| Check | Requirement | Note |
| --- | --- | --- |
| Onboard PC | `Ubuntu 24.04` · at least 2 GB RAM · at least 15 GB storage | Supports any `arm64` (aarch64) or `amd64` (x86_64) Linux onboard computer |
| Sensor Link & Power | Odin1: blue `USB 3.0` (`5000 Mbps`) · Odin1 Lite: Gigabit LAN | Both sensors require `DC 12V / 2A`; leave O1L DuPont sync unconnected |
| Chassis | SW01 (UDP `3601->3600`) or `/cmd_vel` | Switchable during install or in Robot Tuner |
| Network & Ports | Same LAN + SSH `22` | Console `:18090` · OTA `:18099` |

### Hardware Wiring (Odin1 / Odin1 Lite)

Select your onboard computer tab below, then follow **Option A (Odin1)** or **Option B (Odin1 Lite)** on the right:

<StepCarousel
  :steps="[
    {
      tag: 'KICKPI K7 (RK3576)',
      title: 'KICKPI K7 (RK3576) — Odin1 / Odin1 Lite Wiring',
      summary: 'Plug Odin1 into any of the 3 top blue USB 3.0 ports, or connect Odin1 Lite to ETH1 (ETH2 remains free for chassis/router). Both sensors require DC 12V / 2A.',
      image: '/images/ons2/wiring/wiring-rk3576-k7-en.svg',
      alt: 'KICKPI K7 (RK3576) Odin1 and Odin1 Lite wiring diagram'
    },
    {
      tag: 'KICKPI K8C (RK3588)',
      title: 'KICKPI K8C (RK3588) — Odin1 / Odin1 Lite Wiring',
      summary: 'Plug Odin1 into the lower blue USB 3.0 slot of the right dual-stacked USB-A port (never the upper USB 2.0), or connect Odin1 Lite to a top Gigabit LAN port. Both sensors require DC 12V / 2A.',
      image: '/images/ons2/wiring/wiring-rk3588-k8c-en.svg',
      alt: 'KICKPI K8C (RK3588) Odin1 and Odin1 Lite wiring diagram'
    },
    {
      tag: 'Damiao Orin NX',
      title: 'Damiao Orin NX Carrier — Odin1 / Odin1 Lite Wiring',
      summary: 'Use the left Type-C port via a 5Gbps USB 3.0 hub for Odin1, or the lower-right multi-pin RJ45 pigtail for Odin1 Lite; right yellow XT30 powers the carrier.',
      image: '/images/ons2/wiring/wiring-orin-nx-en.svg',
      alt: 'Damiao Jetson Orin NX carrier Odin1 and Odin1 Lite wiring diagram'
    },
    {
      tag: 'NUC Mini PC',
      title: 'NUC Mini PC — Odin1 / Odin1 Lite Wiring',
      summary: 'Connect Odin1 directly to blue USB 3.0, or connect Odin1 Lite to the rear Gigabit LAN port (front panel adds 3×USB + Type-C for an extra USB GbE adapter if needed).',
      image: '/images/ons2/wiring/wiring-nuc-en.svg',
      alt: 'NUC mini PC Odin1 and Odin1 Lite wiring diagram'
    }
  ]"
/>

## Step 2: One-Click Graphical Setup

Download the wizard from [ONS2 One-Click Installer](/en/downloads/odin-installer) and follow the browser flow:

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
      summary: 'Scan LAN, review green preflight checks and blue arch banner, then pick chassis & image.',
      image: '/images/ons2/installer-connect.webp',
      alt: 'Installer preflight screen'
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

## Step 4: Maps & Starting 3D Navigation

Return to `http://<robot-ip>:18090` and pick a mode:

| Mode | Best For | Action |
| --- | --- | --- |
| **Mapped 3D Patrol (Recommended)** | Fixed sites & patrol routes | Upload `.pcd` + `.bin` → select site → **Start Navigation** |
| **Mapless 3D** | Unmapped / quick tests | Select **Mapless 3D** → **Start Navigation** |

<Figure src="/images/ons2/console-inspection-en.webp" alt="ONS2 3D Web Console" caption="See the Web Console guide for full controls." />

> Next: [ONS2 Web Console Guide](/en/tutorials/ons2-web-console)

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
    { cat: 'Install', symptom: 'Power lost mid-install', fix: 'Reboot and re-run the wizard; steps are idempotent.' },
    { cat: 'Hardware', symptom: 'Odin1 reports USB 2.0', fix: 'Use a native blue USB 3.0 port without hubs (target: 5000 Mbps).' },
    { cat: 'Tuning', symptom: 'Differential chassis jitters', fix: 'Disable strafe in /robot-tuner to automatically lock max_vy = 0.' },
    { cat: 'Tuning', symptom: 'Phantom floor obstacles', fix: 'Check Odin1 pitch sign (+ = tilted down) and self-clear clearance.' },
    { cat: 'OTA', symptom: 'Upgrade/rollback refused', fix: 'Stop active navigation in :18090 first, then retry on :18099.' },
    { cat: 'Console', symptom: 'Cannot reach :18090', fix: 'Run Runtime Diagnostics on :18099 or inspect docker ps.' }
  ]"
/>
